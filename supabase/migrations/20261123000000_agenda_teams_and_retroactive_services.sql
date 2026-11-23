begin;

-- Campos operacionais e financeiros adicionados de forma aditiva.
alter table public.orders
  add column if not exists payment_method text,
  add column if not exists registered_retroactively boolean not null default false,
  add column if not exists retroactive_registered_at timestamptz,
  add column if not exists created_by uuid references auth.users(id) on delete set null,
  add column if not exists actual_start_at timestamptz,
  add column if not exists actual_end_at timestamptz;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'orders_payment_method_allowed'
      and conrelid = 'public.orders'::regclass
  ) then
    alter table public.orders
      add constraint orders_payment_method_allowed
      check (
        payment_method is null
        or payment_method in (
          'Dinheiro',
          'MB Way',
          'Cartao',
          'Transferencia',
          'Multibanco',
          'Outro'
        )
      );
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'orders_cancelled_payment_pending'
      and conrelid = 'public.orders'::regclass
  ) then
    alter table public.orders
      add constraint orders_cancelled_payment_pending
      check (status <> 'cancelled' or payment_status = 'pending');
  end if;
end $$;

-- Normaliza dados já existentes sem apagar qualquer valor financeiro.
update public.orders
set payment_status = 'pending'
where status = 'cancelled'
  and payment_status is distinct from 'pending';

create table if not exists public.order_worker_assignments (
  order_id uuid not null references public.orders(id) on delete cascade,
  worker_user_id uuid not null references public.worker_profiles(user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (order_id, worker_user_id)
);

create index if not exists order_worker_assignments_worker_idx
  on public.order_worker_assignments(worker_user_id, order_id);
create index if not exists orders_status_schedule_idx
  on public.orders(status, scheduled_date);

-- Migração não destrutiva das atribuições antigas. Inclui os dois campos
-- existentes e evita perder uma atribuição quando assigned_worker_id divergiu
-- temporariamente de worker_user_id.
insert into public.order_worker_assignments(order_id, worker_user_id)
select distinct o.id, legacy.worker_user_id
from public.orders o
cross join lateral (
  select o.assigned_worker_id as worker_user_id
  where o.assigned_worker_id is not null
  union
  select o.worker_user_id
  where o.worker_user_id is not null
) legacy
on conflict do nothing;

alter table public.order_worker_assignments enable row level security;
revoke all on table public.order_worker_assignments from public, anon;
grant select on table public.order_worker_assignments to authenticated, service_role;

drop policy if exists order_worker_assignments_select on public.order_worker_assignments;
create policy order_worker_assignments_select on public.order_worker_assignments
  for select to authenticated
  using (
    (select public.is_admin())
    or worker_user_id = (select auth.uid())
  );

drop policy if exists order_worker_assignments_manage_admin on public.order_worker_assignments;
create policy order_worker_assignments_manage_admin on public.order_worker_assignments
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Mantém o acesso direto dos trabalhadores às limpezas atribuídas, incluindo
-- a segunda pessoa da dupla.
drop policy if exists orders_select_assigned_worker on public.orders;
create policy orders_select_assigned_worker on public.orders
  for select to authenticated
  using (
    worker_user_id = (select auth.uid())
    or exists (
      select 1
      from public.order_worker_assignments assignment
      where assignment.order_id = orders.id
        and assignment.worker_user_id = (select auth.uid())
    )
  );

create or replace function private.worker_can_access_client(p_client_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.worker_profiles wp
    join public.orders o
      on o.worker_user_id = wp.user_id
      or exists (
        select 1
        from public.order_worker_assignments assignment
        where assignment.order_id = o.id
          and assignment.worker_user_id = wp.user_id
      )
    where wp.user_id = (select auth.uid())
      and wp.active is true
      and o.client_id = p_client_id
  );
$$;

revoke all on function private.worker_can_access_client(uuid) from public, anon;
grant execute on function private.worker_can_access_client(uuid) to authenticated;

-- Impede no PostgreSQL marcar como pago ou alterar o método enquanto cancelado.
-- Na transição para cancelado mantém o método já usado e força o estado a
-- "pending"; quando reativada, os campos voltam a ser editáveis normalmente.
create or replace function public.protect_cancelled_order_payment()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.total_amount is not null then
    new.total_amount := round(new.total_amount, 2);
  end if;

  if coalesce(new.registered_retroactively, false) then
    new.status := 'completed';
  end if;

  if new.status = 'cancelled' then
    if tg_op = 'UPDATE'
       and old.status = 'cancelled'
       and (
         new.payment_status = 'paid'
         or new.payment_method is distinct from old.payment_method
       ) then
      raise exception using
        errcode = '42501',
        message = 'Não é possível alterar a forma ou o estado de pagamento de uma limpeza cancelada.';
    end if;

    new.payment_status := 'pending';

    if tg_op = 'UPDATE' then
      new.payment_method := old.payment_method;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists orders_protect_cancelled_payment on public.orders;
create trigger orders_protect_cancelled_payment
before insert or update on public.orders
for each row execute function public.protect_cancelled_order_payment();

-- Limite de duas atribuições por trabalho e sincronização com os campos antigos.
create or replace function public.validate_order_worker_assignment_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (
    select count(*)
    from public.order_worker_assignments
    where order_id = new.order_id
  ) >= 2 then
    raise exception using
      errcode = '22023',
      message = 'Uma limpeza pode ter apenas um ou dois funcionários.';
  end if;
  return new;
end;
$$;

drop trigger if exists order_worker_assignments_limit on public.order_worker_assignments;
create trigger order_worker_assignments_limit
before insert on public.order_worker_assignments
for each row execute function public.validate_order_worker_assignment_limit();

-- Protege também atribuições feitas diretamente na tabela: impede intervalos
-- sobrepostos para o mesmo funcionário. O gestor pode autorizar uma exceção
-- apenas através da função administrativa, que define o GUC transacional.
create or replace function public.protect_order_worker_assignment_conflict()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_order public.orders%rowtype;
  v_service_date date;
  v_start timestamptz;
  v_end timestamptz;
  v_conflict_exists boolean;
begin
  if coalesce(current_setting('rr.allow_assignment_conflict', true), '') = 'true' then
    return new;
  end if;

  select *
  into v_order
  from public.orders
  where id = new.order_id;

  if not found or v_order.status = 'cancelled' then
    return new;
  end if;

  v_service_date :=
    (v_order.scheduled_date at time zone 'Europe/Lisbon')::date;
  v_start := coalesce(
    v_order.actual_start_at,
    (
      (
        v_service_date
        + coalesce(
            v_order.arrival_window_start,
            (v_order.scheduled_date at time zone 'Europe/Lisbon')::time
          )
      ) at time zone 'Europe/Lisbon'
    )
  );
  v_end := coalesce(
    v_order.actual_end_at,
    (
      (
        v_service_date
        + coalesce(
            v_order.arrival_window_end,
            (
              (v_order.scheduled_date at time zone 'Europe/Lisbon')::time
              + coalesce(v_order.duration_minutes, 60) * interval '1 minute'
            )
          )
      ) at time zone 'Europe/Lisbon'
    )
  );

  perform pg_advisory_xact_lock(
    hashtextextended(new.worker_user_id::text || ':' || v_service_date::text, 0)
  );

  select exists (
    select 1
    from public.orders existing
    where existing.id is distinct from new.order_id
      and existing.status <> 'cancelled'
      and (
        coalesce(existing.assigned_worker_id, existing.worker_user_id) =
          new.worker_user_id
        or exists (
          select 1
          from public.order_worker_assignments existing_assignment
          where existing_assignment.order_id = existing.id
            and existing_assignment.worker_user_id = new.worker_user_id
        )
      )
      and v_start < coalesce(
        existing.actual_end_at,
        (
          (
            (existing.scheduled_date at time zone 'Europe/Lisbon')::date
            + coalesce(
                existing.arrival_window_end,
                (
                  (existing.scheduled_date at time zone 'Europe/Lisbon')::time
                  + coalesce(existing.duration_minutes, 60) * interval '1 minute'
                )
              )
          ) at time zone 'Europe/Lisbon'
        )
      )
      and coalesce(
        existing.actual_start_at,
        (
          (
            (existing.scheduled_date at time zone 'Europe/Lisbon')::date
            + coalesce(
                existing.arrival_window_start,
                (existing.scheduled_date at time zone 'Europe/Lisbon')::time
              )
          ) at time zone 'Europe/Lisbon'
        )
      ) < v_end
  )
  into v_conflict_exists;

  if v_conflict_exists then
    raise exception using
      errcode = 'P0001',
      message = 'Existe conflito de horário para este funcionário.';
  end if;

  return new;
end;
$$;

drop trigger if exists order_worker_assignments_conflict on public.order_worker_assignments;
create trigger order_worker_assignments_conflict
before insert on public.order_worker_assignments
for each row execute function public.protect_order_worker_assignment_conflict();

-- Sincroniza alterações diretas nos campos legado sem apagar uma segunda
-- atribuição já existente na tabela de equipas.
create or replace function public.sync_legacy_order_worker_assignment()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_old_primary uuid;
  v_new_primary uuid;
begin
  v_old_primary := case
    when tg_op = 'UPDATE'
      then coalesce(old.assigned_worker_id, old.worker_user_id)
    else null
  end;
  v_new_primary := coalesce(new.assigned_worker_id, new.worker_user_id);

  if tg_op = 'INSERT' and v_new_primary is not null then
    insert into public.order_worker_assignments(order_id, worker_user_id)
    values (new.id, v_new_primary)
    on conflict do nothing;
  elsif tg_op = 'UPDATE' and v_old_primary is distinct from v_new_primary then
    if v_old_primary is not null then
      delete from public.order_worker_assignments
      where order_id = new.id
        and worker_user_id = v_old_primary;
    end if;
    if v_new_primary is not null then
      insert into public.order_worker_assignments(order_id, worker_user_id)
      values (new.id, v_new_primary)
      on conflict do nothing;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists orders_sync_legacy_assignment on public.orders;
create trigger orders_sync_legacy_assignment
after insert or update of assigned_worker_id, worker_user_id on public.orders
for each row execute function public.sync_legacy_order_worker_assignment();

create or replace function public.admin_save_service_order(
  p_order_id uuid,
  p_client_id uuid,
  p_service_type text,
  p_scheduled_date timestamptz,
  p_start_time time without time zone,
  p_end_time time without time zone,
  p_duration_minutes integer,
  p_total_amount numeric,
  p_payment_status text,
  p_payment_method text,
  p_status text,
  p_notes text,
  p_worker_ids uuid[],
  p_retroactive boolean default false,
  p_allow_conflict boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_primary_worker uuid;
  v_service_date date;
  v_actual_start timestamptz;
  v_actual_end timestamptz;
  v_duration integer;
  v_worker_id uuid;
  v_calculated_duration integer;
  v_conflicting_order uuid;
begin
  if (select auth.uid()) is null or not (select public.is_admin()) then
    raise exception using
      errcode = '42501',
      message = 'Admin role required';
  end if;

  if p_order_id is not null
     and not exists (
       select 1 from public.orders
       where id = p_order_id
     ) then
    raise exception using
      errcode = 'P0002',
      message = 'Limpeza não encontrada.';
  end if;

  if p_client_id is null
     or not exists (
       select 1 from public.clients
       where id = p_client_id
     ) then
    raise exception using
      errcode = '22023',
      message = 'Cliente inválido.';
  end if;

  if p_service_type is null
     or length(trim(p_service_type)) not between 1 and 200
     or p_scheduled_date is null
     or p_start_time is null
     or p_end_time is null
     or p_total_amount is null
     or p_total_amount < 0
     or p_status not in (
       'pending',
       'confirmed',
       'en_route',
       'in_progress',
       'completed',
       'cancelled'
     )
     or p_payment_status not in ('pending', 'paid') then
    raise exception using
      errcode = '22023',
      message = 'Verifique os dados da limpeza.';
  end if;

  if p_retroactive and p_status = 'cancelled' then
    raise exception using
      errcode = '22023',
      message = 'Um trabalho retroativo não pode ser registado como cancelado.';
  end if;

  if p_payment_method is not null
     and p_payment_method not in (
       'Dinheiro',
       'MB Way',
       'Cartao',
       'Transferencia',
       'Multibanco',
       'Outro'
     ) then
    raise exception using
      errcode = '22023',
      message = 'Forma de pagamento inválida.';
  end if;

  if p_status = 'cancelled' then
    p_payment_status := 'pending';
  end if;

  p_total_amount := round(p_total_amount, 2);

  v_calculated_duration :=
    extract(epoch from (p_end_time - p_start_time))::integer / 60;
  if v_calculated_duration <= 0 then
    raise exception using
      errcode = '22023',
      message = 'A hora de término deve ser posterior à hora de início.';
  end if;

  v_duration := coalesce(p_duration_minutes, v_calculated_duration);
  if v_duration <= 0 or v_duration > 1440 then
    raise exception using
      errcode = '22023',
      message = 'A duração deve estar entre 1 minuto e 24 horas.';
  end if;

  v_service_date :=
    (p_scheduled_date at time zone 'Europe/Lisbon')::date;

  -- Constrói os timestamps reais no fuso Europe/Lisbon.
  v_actual_start :=
    (v_service_date + p_start_time) at time zone 'Europe/Lisbon';
  v_actual_end :=
    (v_service_date + p_end_time) at time zone 'Europe/Lisbon';

  if v_actual_end <= v_actual_start then
    raise exception using
      errcode = '22023',
      message = 'A hora de término deve ser posterior à hora de início.';
  end if;

  if p_worker_ids is null then
    p_worker_ids := array[]::uuid[];
  end if;

  if cardinality(p_worker_ids) > 2 then
    raise exception using
      errcode = '22023',
      message = 'Uma limpeza pode ter apenas um ou dois funcionários.';
  end if;

  if (
    select count(distinct worker_id)
    from unnest(p_worker_ids) worker_id
  ) <> cardinality(p_worker_ids) then
    raise exception using
      errcode = '22023',
      message = 'Não repita o mesmo funcionário na mesma limpeza.';
  end if;

  for v_worker_id in
    select worker_id
    from unnest(p_worker_ids) worker_id
  loop
    if not exists (
      select 1
      from public.worker_profiles
      where user_id = v_worker_id
        and active is true
    ) then
      raise exception using
        errcode = '22023',
        message = 'Escolha apenas funcionários ativos.';
    end if;

    -- Bloqueio serializado por trabalhador e dia. Evita que duas submissões
    -- simultâneas consigam reservar o mesmo intervalo antes da outra terminar.
    perform pg_advisory_xact_lock(
      hashtextextended(v_worker_id::text || ':' || v_service_date::text, 0)
    );
  end loop;

  -- Retrabalho retroativo não pode criar novamente o mesmo trabalho.
  if p_retroactive
     and exists (
       select 1
       from public.orders existing
       where existing.id is distinct from p_order_id
         and existing.registered_retroactively is true
         and existing.client_id = p_client_id
         and lower(trim(existing.service_type)) = lower(trim(p_service_type))
         and existing.actual_start_at = v_actual_start
         and existing.actual_end_at = v_actual_end
     ) then
    raise exception using
      errcode = 'P0001',
      message = 'Este trabalho retroativo já se encontra registado.';
  end if;

  if not coalesce(p_allow_conflict, false) then
    select o.id
    into v_conflicting_order
    from public.orders o
    where o.id is distinct from p_order_id
      and o.status <> 'cancelled'
      and exists (
        select 1
        from unnest(p_worker_ids) requested_worker
        where exists (
          select 1
          from public.order_worker_assignments assignment
          where assignment.order_id = o.id
            and assignment.worker_user_id = requested_worker
        )
        or coalesce(o.assigned_worker_id, o.worker_user_id) = requested_worker
      )
      and v_actual_start < coalesce(
        o.actual_end_at,
        (
          (
            (o.scheduled_date at time zone 'Europe/Lisbon')::date
            + coalesce(
                o.arrival_window_end,
                (
                  (o.scheduled_date at time zone 'Europe/Lisbon')::time
                  + coalesce(o.duration_minutes, 60) * interval '1 minute'
                )
              )
          ) at time zone 'Europe/Lisbon'
        )
      )
      and coalesce(
        o.actual_start_at,
        (
          (
            (o.scheduled_date at time zone 'Europe/Lisbon')::date
            + coalesce(
                o.arrival_window_start,
                (o.scheduled_date at time zone 'Europe/Lisbon')::time
              )
          ) at time zone 'Europe/Lisbon'
        )
      ) < v_actual_end
    limit 1;

    if v_conflicting_order is not null then
      raise exception using
        errcode = 'P0001',
        message = 'Existe conflito de horário para um dos funcionários selecionados.';
    end if;
  else
    perform set_config('rr.allow_assignment_conflict', 'true', true);
  end if;

  v_primary_worker :=
    case
      when cardinality(p_worker_ids) > 0
      then p_worker_ids[1]
      else null
    end;

  if p_retroactive then
    p_status := 'completed';
  end if;

  if p_order_id is null then
    insert into public.orders (
      client_id,
      service_type,
      scheduled_date,
      arrival_window_start,
      arrival_window_end,
      duration_minutes,
      total_amount,
      payment_status,
      payment_method,
      status,
      notes,
      worker_user_id,
      assigned_worker_id,
      registered_retroactively,
      retroactive_registered_at,
      created_by,
      actual_start_at,
      actual_end_at,
      started_at,
      completed_at
    )
    values (
      p_client_id,
      trim(p_service_type),
      v_actual_start,
      p_start_time,
      p_end_time,
      v_duration,
      p_total_amount,
      p_payment_status,
      p_payment_method,
      p_status,
      nullif(trim(coalesce(p_notes, '')), ''),
      v_primary_worker,
      v_primary_worker,
      p_retroactive,
      case when p_retroactive then now() else null end,
      (select auth.uid()),
      v_actual_start,
      v_actual_end,
      case when p_retroactive then v_actual_start else null end,
      case when p_retroactive then v_actual_end else null end
    )
    returning id into v_id;
  else
    update public.orders
    set client_id = p_client_id,
        service_type = trim(p_service_type),
        scheduled_date = v_actual_start,
        arrival_window_start = p_start_time,
        arrival_window_end = p_end_time,
        duration_minutes = v_duration,
        total_amount = p_total_amount,
        payment_status = p_payment_status,
        payment_method = p_payment_method,
        status = p_status,
        notes = nullif(trim(coalesce(p_notes, '')), ''),
        worker_user_id = v_primary_worker,
        assigned_worker_id = v_primary_worker,
        registered_retroactively = registered_retroactively or p_retroactive,
        retroactive_registered_at =
          case
            when p_retroactive and retroactive_registered_at is null
              then now()
            else retroactive_registered_at
          end,
        created_by = coalesce(created_by, (select auth.uid())),
        actual_start_at = v_actual_start,
        actual_end_at = v_actual_end,
        started_at =
          case when p_retroactive then v_actual_start else started_at end,
        completed_at =
          case when p_retroactive then v_actual_end else completed_at end
    where id = p_order_id
    returning id into v_id;

    if v_id is null then
      raise exception using
        errcode = 'P0002',
        message = 'Limpeza não encontrada.';
    end if;
  end if;

  delete from public.order_worker_assignments
  where order_id = v_id;

  insert into public.order_worker_assignments(order_id, worker_user_id)
  select v_id, worker_id
  from unnest(p_worker_ids) worker_id;

  return jsonb_build_object('id', v_id);
end;
$$;

revoke all on function public.admin_save_service_order(
  uuid,
  uuid,
  text,
  timestamptz,
  time,
  time,
  integer,
  numeric,
  text,
  text,
  text,
  text,
  uuid[],
  boolean,
  boolean
) from public, anon;

grant execute on function public.admin_save_service_order(
  uuid,
  uuid,
  text,
  timestamptz,
  time,
  time,
  integer,
  numeric,
  text,
  text,
  text,
  text,
  uuid[],
  boolean,
  boolean
) to authenticated;

commit;
