begin;

drop policy if exists orders_select_assigned_worker on public.orders;
create policy orders_select_assigned_worker on public.orders
  for select to authenticated
  using (
    (select private.is_active_worker())
    and (
      worker_user_id = (select auth.uid())
      or exists (
        select 1
        from public.order_worker_assignments assignment
        where assignment.order_id = orders.id
          and assignment.worker_user_id = (select auth.uid())
      )
    )
  );

commit;
