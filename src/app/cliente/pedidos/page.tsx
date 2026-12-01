"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import OrdersCalendar from "./OrdersCalendar";
import ClientStatusBadge from "../ClientStatusBadge";

interface Order {
  id: string;
  client_id: string;
  service_type: string;
  scheduled_date: string | null;
  total_amount: number;
  status: string;
  notes?: string | null;
  worker_user_id?: string | null;
  property_id?: string | null;
  recurring_schedule_id?: string | null;
  arrival_window_start?: string | null;
  arrival_window_end?: string | null;
  clients?: {
    name: string;
    phone: string;
    address?: string | null;
    postal_code?: string | null;
    locality?: string | null;
  };
  worker_profiles?: { display_name: string } | null;
  properties?: { label: string; street_address: string; postal_code: string; city: string } | null;
  booking_reviews?: Array<{ rating: number; comment: string | null; has_issue: boolean; issue_status: string }>;
}

function describeSupabaseError(error: unknown) {
  if (error instanceof Error) return JSON.stringify({ message: error.message });
  const value = error as { message?: string; details?: string; code?: string } | null;
  const serialized = JSON.stringify({ message: value?.message, details: value?.details, code: value?.code });
  return serialized !== '{}' ? serialized : String(error);
}

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendente",
  confirmed: "Confirmada",
  en_route: "Equipa a caminho",
  in_progress: "Em Execução",
  completed: "Concluído",
  cancelled: "Cancelado",
};

const formatDate = (dateString: string | null) => {
  if (!dateString) return "Sem data definida";
  return new Date(dateString).toLocaleString("pt-PT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatPreco = (valor: number) =>
  new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
  }).format(valor);

const formatAddress = (client: Order["clients"]) =>
  [client?.address, client?.postal_code, client?.locality].filter(Boolean).join(", ") || "Morada não registada";

export default function PedidosPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("todos");

  const fetchOrders = async () => {
    try {
      const { data: { user }, error: sessionError } = await supabase.auth.getUser();
      if (sessionError || !user) {
        setError("Sessão não encontrada. Inicie sessão novamente.");
        setLoading(false);
        return;
      }

      const { data: clientData, error: clientError } = await supabase
        .from("clients")
        .select("id, name, email, phone, address")
        .eq("auth_user_id", user.id)
        .single();

      if (clientError || !clientData) {
        if (clientError) console.error("Erro ao carregar perfil do cliente:", describeSupabaseError(clientError));
        setError("Perfil de cliente não encontrado.");
        setLoading(false);
        return;
      }

      const { data: ordersData, error: ordersError } = await supabase
        .from("orders")
        .select("*, clients!orders_client_id_fkey(name, phone, address, postal_code, locality), worker_profiles!orders_assigned_worker_id_fkey(display_name), properties!orders_property_id_fkey(label, street_address, postal_code, city), booking_reviews!booking_reviews_booking_id_fkey(rating, comment, has_issue, issue_status)")
        .eq("client_id", clientData.id)
        .order("scheduled_date", { ascending: false });

      if (ordersError) {
        console.error("Erro detalhado ao carregar pedidos:", describeSupabaseError(ordersError));
        setError("Erro ao carregar pedidos.");
        setLoading(false);
        return;
      }

      setOrders((ordersData || []) as Order[]);
    } catch (error: unknown) {
      console.error("Erro inesperado ao carregar pedidos:", describeSupabaseError(error));
      setError("Erro inesperado ao carregar pedidos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(fetchOrders);
  }, []);

  useEffect(() => {
    const channel = supabase
      .channel("client-bookings-updates")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => {
        void fetchOrders();
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  const filteredOrders = orders.filter((o) => {
    if (filterStatus === "todos") return true;
    return o.status === filterStatus;
  });

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[var(--client-page)] pb-8 text-[var(--client-text)]">


      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
        <div className="mb-7 sm:mb-9">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--client-accent-text)]">Portal do cliente</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[var(--client-text)] sm:text-3xl">
            Histórico de Pedidos e Intervenções
          </h1>
          <p className="mt-1 text-sm text-[var(--client-muted)]">
            Consulte o estado das suas limpezas, serviços extra e encomendas.
          </p>
        </div>

        {!loading && !error && <OrdersCalendar orders={orders} />}

        {loading ? (
          <div className="py-20 text-center font-medium text-[var(--client-muted)]">
            A carregar pedidos...
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 p-6 rounded-2xl text-center text-red-800 text-sm font-medium">
            {error}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-3xl border border-[var(--client-border)] bg-[var(--client-surface)] p-12 text-center shadow-sm">
            {filterStatus !== "todos" ? (
              <>
                <p className="text-lg font-medium text-[var(--client-text)]">
                  Nenhum pedido encontrado com este estado.
                </p>
                <button
                  onClick={() => setFilterStatus("todos")}
                  className="mt-4 min-h-10 text-sm font-bold text-[var(--client-accent-text)] hover:underline"
                >
                  Ver todos os pedidos
                </button>
              </>
            ) : (
              <>
                <p className="text-lg font-medium text-[var(--client-text)]">
                  Ainda não tem pedidos registados.
                </p>
                <p className="mt-2 text-sm text-[var(--client-muted)]">
                  Os seus serviços e intervenções aparecerão aqui assim que forem agendados.
                </p>
                <Link
                  href="/cliente/extras"
                  className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-[var(--client-primary)] px-6 py-3 font-bold text-[var(--client-hero-text)] transition hover:opacity-90"
                >
                  Solicitar um serviço
                </Link>
              </>
            )}
          </div>
        ) : (
          <>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase text-[var(--client-muted)]">
                  Filtrar por estado:
                </span>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-[var(--client-border)] bg-[var(--client-surface)] px-4 py-2 text-sm text-[var(--client-text)] shadow-sm outline-none transition focus:border-[var(--client-accent)] focus:ring-4 focus:ring-[var(--client-accent)]/10 sm:w-auto"
                >
                  <option value="todos">Todos os estados</option>
                  <option value="pending">Pendente</option>
                  <option value="in_progress">Em Execução</option>
                  <option value="completed">Concluído</option>
                  <option value="cancelled">Cancelado</option>
                </select>
              </div>
              <Link
                href="/cliente/extras"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[var(--client-primary)] px-5 py-2.5 text-xs font-bold text-[var(--client-hero-text)] shadow-sm transition hover:opacity-90 sm:w-auto"
              >
                + Solicitar serviço
              </Link>
            </div>

            <div className="hidden overflow-hidden rounded-2xl border border-[var(--client-border)] bg-[var(--client-surface)] shadow-sm lg:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--client-border)] bg-[var(--client-soft)] text-xs font-bold uppercase text-[var(--client-muted)]">
                  <tr>
                    <th className="p-4">Referência</th>
                    <th className="p-4">Serviço</th>
                    <th className="p-4">Data e Hora</th>
                    <th className="p-4">Morada</th>
                    <th className="p-4">Valor</th>
                    <th className="p-4">Estado</th>
                    <th className="p-4 text-right">Detalhes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--client-border)]">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="transition hover:bg-[var(--client-soft)]">
                      <td className="p-4 font-bold text-[var(--client-text)]">
                        #{order.id.substring(0, 8).toUpperCase()}
                      </td>
                      <td className="p-4 font-medium text-[var(--client-muted)]">
                        {order.service_type}
                      </td>
                      <td className="p-4 text-[var(--client-muted)]">
                        {formatDate(order.scheduled_date)}
                      </td>
                      <td className="p-4 text-sm text-[var(--client-muted)]">
                        {formatAddress(order.clients)}
                      </td>
                      <td className="p-4 font-extrabold text-[var(--client-text)]">
                        {formatPreco(order.total_amount || 0)}
                      </td>
                      <td className="p-4">
                        <ClientStatusBadge status={order.status} label={STATUS_LABELS[order.status] || order.status} />
                      </td>
                      <td className="p-4 text-right">
                        {order.notes ? (
                          <button
                            className="min-h-10 text-xs font-bold text-[var(--client-accent-text)] hover:underline"
                          >
                            Ver detalhes
                          </button>
                        ) : (
                          <span className="text-xs text-[var(--client-muted)]">Sem detalhes</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="space-y-3 lg:hidden">
              {filteredOrders.map((order) => (
                <article key={order.id} className="rounded-2xl border border-[var(--client-border)] bg-[var(--client-surface)] p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--client-accent)] sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--client-muted)]">Pedido #{order.id.substring(0, 8).toUpperCase()}</p>
                      <h2 className="mt-1 break-words text-base font-bold text-[var(--client-text)]">{order.service_type}</h2>
                    </div>
                    <ClientStatusBadge status={order.status} label={STATUS_LABELS[order.status] || order.status} />
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--client-border)] pt-3 text-sm">
                    <div><p className="text-xs font-medium text-[var(--client-muted)]">Data e hora</p><p className="mt-1 font-semibold text-[var(--client-text)]">{formatDate(order.scheduled_date)}</p></div>
                    <div><p className="text-xs font-medium text-[var(--client-muted)]">Valor</p><p className="mt-1 font-extrabold text-[var(--client-text)]">{formatPreco(order.total_amount || 0)}</p></div>
                    <div className="col-span-2"><p className="text-xs font-medium text-[var(--client-muted)]">Morada</p><p className="mt-1 text-[var(--client-text)]">{formatAddress(order.clients)}</p></div>
                  </div>
                  {order.notes && <p className="mt-3 rounded-2xl bg-[var(--client-soft)] p-3 text-sm leading-5 text-[var(--client-muted)]">{order.notes}</p>}
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
