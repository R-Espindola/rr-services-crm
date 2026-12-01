"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, CreditCard } from "lucide-react";
import {
  ClientPaymentOrder,
  fetchClientPaymentOrders,
  formatClientDateTime,
  formatClientMoney,
  getPaymentStatusLabel,
} from "../portal-data";

const paymentStyle: Record<string, string> = {
  paid: "bg-[var(--client-accent-soft)] text-[var(--client-text)]",
  pending: "bg-[var(--client-soft)] text-[var(--client-text)]",
  failed: "bg-[var(--client-primary)] text-[var(--client-hero-text)]",
  cancelled: "border border-[var(--client-border)] bg-[var(--client-surface)] text-[var(--client-muted)]",
};

export default function ClientPaymentsPage() {
  const [orders, setOrders] = useState<ClientPaymentOrder[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void fetchClientPaymentOrders()
      .then((data) => {
        if (active) setOrders(data);
      })
      .catch(() => {
        if (active) setError("Não foi possível carregar os pagamentos.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const payments = orders?.filter((order) => order.payment_status)
    .slice()
    .sort((a, b) => new Date(b.scheduled_date ?? 0).getTime() - new Date(a.scheduled_date ?? 0).getTime()) ?? [];
  const getTotal = (status: string) => {
    const matchingPayments = payments.filter((order) => order.payment_status === status);
    if (matchingPayments.some((order) => order.total_amount == null || !Number.isFinite(Number(order.total_amount)))) return null;
    return matchingPayments.reduce((sum, order) => sum + Number(order.total_amount), 0);
  };
  const paidTotal = getTotal("paid");
  const pendingTotal = getTotal("pending");

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-9">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--client-muted)]">Resumo financeiro</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[var(--client-text)] sm:text-3xl">Pagamentos</h1>
        <p className="mt-2 text-sm text-[var(--client-muted)]">Estados e valores registados nas suas marcações.</p>
        <p className="mt-2 text-xs font-semibold text-[var(--client-muted)]">Pagamento online — em breve.</p>
      </header>

      {loading ? (
        <p role="status" className="rounded-2xl border border-[var(--client-border)] bg-[var(--client-surface)] p-8 text-center text-sm text-[var(--client-muted)]">A carregar pagamentos...</p>
      ) : error ? (
        <p role="alert" className="rounded-2xl border border-[var(--client-border)] bg-[var(--client-soft)] p-5 text-sm font-semibold text-[var(--client-text)]">{error}</p>
      ) : (
        <>
          <section aria-label="Resumo de pagamentos" className="grid gap-4 sm:grid-cols-2">
            <Summary label="Total registado como pago" value={paidTotal == null ? "—" : formatClientMoney(paidTotal)} />
            <Summary label="Total pendente" value={pendingTotal == null ? "—" : formatClientMoney(pendingTotal)} />
          </section>

          {payments.length === 0 ? (
            <section className="rounded-3xl border border-[var(--client-border)] bg-[var(--client-surface)] p-8 text-center shadow-sm">
              <CreditCard className="mx-auto h-9 w-9 text-[var(--client-accent-text)]" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-extrabold text-[var(--client-text)]">Ainda não existem pagamentos registados</h2>
              <p className="mt-2 text-sm text-[var(--client-muted)]">Os estados de pagamento aparecerão aqui quando estiverem associados às marcações.</p>
            </section>
          ) : (
            <section className="overflow-hidden rounded-3xl border border-[var(--client-border)] bg-[var(--client-surface)] shadow-sm">
              <ul className="divide-y divide-[var(--client-border)]">
                {payments.map((order) => (
                  <li key={order.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <div className="min-w-0">
                      <p className="font-bold text-[var(--client-text)]">{order.service_type}</p>
                      <p className="mt-1 text-xs text-[var(--client-muted)]">{formatClientDateTime(order.scheduled_date)}</p>
                    </div>
                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${paymentStyle[order.payment_status ?? ""] ?? "bg-[var(--client-soft)] text-[var(--client-text)]"}`}>{getPaymentStatusLabel(order.payment_status)}</span>
                      <span className="min-w-24 text-right text-sm font-extrabold tabular-nums text-[var(--client-text)]">{order.total_amount == null || !Number.isFinite(Number(order.total_amount)) ? "—" : formatClientMoney(Number(order.total_amount))}</span>
                      <Link href="/cliente/pedidos" aria-label={`Ver marcação de ${order.service_type}`} className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-[var(--client-border)] text-[var(--client-text)] transition hover:bg-[var(--client-soft)]"><ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </main>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <article className="rounded-2xl border border-[var(--client-border)] bg-[var(--client-surface)] p-5 shadow-sm">
      <p className="text-xs font-semibold text-[var(--client-muted)]">{label}</p>
      <p className="mt-2 text-2xl font-extrabold tabular-nums text-[var(--client-text)]">{value}</p>
    </article>
  );
}
