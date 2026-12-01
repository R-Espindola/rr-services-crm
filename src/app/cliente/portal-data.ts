import { supabase } from "@/lib/supabase";

export interface ClientPortalOrder {
  id: string;
  service_type: string;
  scheduled_date: string | null;
  arrival_window_start: string | null;
  arrival_window_end: string | null;
  duration_minutes: number | null;
  started_at: string | null;
  completed_at: string | null;
  paused_duration_seconds: number | null;
  total_amount: number | null;
  status: string;
  payment_status: string | null;
}

export interface ClientPaymentOrder {
  id: string;
  service_type: string;
  scheduled_date: string | null;
  total_amount: number | null;
  payment_status: string | null;
}

async function getAuthenticatedClientId() {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error("Sessão não encontrada.");

  const { data: client, error: clientError } = await supabase
    .from("clients")
    .select("id")
    .eq("auth_user_id", user.id)
    .single();

  if (clientError) throw clientError;
  if (!client) throw new Error("Perfil de cliente não encontrado.");

  return client.id;
}

export async function fetchNextCleaningOrders(): Promise<ClientPortalOrder[]> {
  const clientId = await getAuthenticatedClientId();
  const { data, error } = await supabase
    .from("orders")
    .select("id, service_type, scheduled_date, arrival_window_start, arrival_window_end, duration_minutes, started_at, completed_at, paused_duration_seconds, total_amount, status, payment_status")
    .eq("client_id", clientId)
    .order("scheduled_date", { ascending: true });

  if (error) throw error;
  return (data ?? []) as ClientPortalOrder[];
}

export async function fetchClientPaymentOrders(): Promise<ClientPaymentOrder[]> {
  const clientId = await getAuthenticatedClientId();
  const { data, error } = await supabase
    .from("orders")
    .select("id, service_type, scheduled_date, total_amount, payment_status")
    .eq("client_id", clientId)
    .order("scheduled_date", { ascending: true });

  if (error) throw error;
  return (data ?? []) as ClientPaymentOrder[];
}

export function getNextClientBooking(orders: ClientPortalOrder[], now = new Date()) {
  return orders.find((order) => ["en_route", "in_progress"].includes(order.status))
    ?? orders.find((order) =>
      ["pending", "confirmed"].includes(order.status)
      && order.scheduled_date
      && new Date(order.scheduled_date) >= now,
    )
    ?? null;
}

export function formatClientMoney(value: number) {
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

export function formatClientDateTime(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function getBookingStatusLabel(status: string) {
  const labels: Record<string, string> = {
    pending: "Pendente",
    confirmed: "Agendada",
    en_route: "A caminho",
    in_progress: "Em curso",
    completed: "Concluída",
    cancelled: "Cancelada",
    rescheduled: "Reagendada",
  };
  return labels[status] ?? "—";
}

export function getPaymentStatusLabel(status: string | null) {
  const labels: Record<string, string> = {
    paid: "Pago",
    pending: "Pendente",
    failed: "Falhado",
    cancelled: "Cancelado",
  };
  return status ? labels[status] ?? "—" : "—";
}
