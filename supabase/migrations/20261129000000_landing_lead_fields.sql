begin;

alter table public.orders
  add column if not exists requested_plan text,
  add column if not exists requested_frequency text,
  add column if not exists property_typology text,
  add column if not exists preferred_contact text,
  add column if not exists preferred_contact_time text,
  add column if not exists rgpd_consent_given_at timestamptz,
  add column if not exists lead_source text;

comment on column public.orders.requested_plan is
  'Plano ou serviço solicitado através da landing page.';
comment on column public.orders.requested_frequency is
  'Frequência preferida indicada pelo visitante.';
comment on column public.orders.property_typology is
  'Tipologia do imóvel indicada pelo visitante.';
comment on column public.orders.preferred_contact is
  'Forma preferida de contacto indicada pelo visitante.';
comment on column public.orders.preferred_contact_time is
  'Horário preferido de contacto indicado pelo visitante.';
comment on column public.orders.rgpd_consent_given_at is
  'Momento em que o visitante deu o consentimento obrigatório para contacto.';
comment on column public.orders.lead_source is
  'Origem comercial da proposta; landing-page para pedidos da página inicial.';

commit;
