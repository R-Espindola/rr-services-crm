"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarDays, Clock3, MessageCircle, Sparkles } from "lucide-react";
import {
  ClientPortalOrder,
  fetchNextCleaningOrders,
  formatClientDateTime,
  formatClientMoney,
  getBookingStatusLabel,
  getNextClientBooking,
  getPaymentStatusLabel,
} from "../portal-data";

function getEffectiveMinutes(booking: ClientPortalOrder) {
  if (!booking?.started_at || !booking.completed_at) return null;

  const elapsedMs = new Date(booking.completed_at).getTime() - new Date(booking.started_at).getTime();
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) return null;
  return Math.max(0, Math.round(elapsedMs / 60_000 - (booking.paused_duration_seconds ?? 0) / 60));
}

export default function NextCleaningPage() {
  const [orders, setOrders] = useState<ClientPortalOrder[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void fetchNextCleaningOrders()
      .then((data) => {
        if (active) setOrders(data);
      })
      .catch(() => {
        if (active) setError("Não foi possível carregar os detalhes da próxima limpeza.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <main className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-[var(--client-muted)]" role="status">A carregar a próxima limpeza...</main>;
  }

  if (error || !orders) {
    return <main className="mx-auto max-w-5xl px-4 py-16"><p role="alert" className="rounded-2xl border border-[var(--client-border)] bg-[var(--client-soft)] p-5 text-sm font-semibold text-[var(--client-text)]">{error || "Não foi possível carregar os dados."}</p></main>;
  }

  const booking = getNextClientBooking(orders);
  if (!booking) {
    return (
      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6 sm:py-9">
        <PageHeading />
        <section className="rounded-3xl border border-[var(--client-border)] bg-[var(--client-surface)] p-8 text-center shadow-sm">
          <CalendarDays className="mx-auto h-9 w-9 text-[var(--client-accent-text)]" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-extrabold text-[var(--client-text)]">Não tem uma limpeza futura registada</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[var(--client-muted)]">Quando existir uma marcação, encontrará aqui a data, o estado e os detalhes disponíveis.</p>
          <Link href="/cliente/pedidos" className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--client-primary)] px-5 text-sm font-bold text-[var(--client-hero-text)] transition hover:opacity-90">Ver agendamentos</Link>
        </section>
      </main>
    );
  }

  const effectiveMinutes = getEffectiveMinutes(booking);
  const status = getBookingStatusLabel(booking.status);
  const statusStyles = booking.status === "completed"
    ? "bg-[var(--client-accent-soft)] text-[var(--client-text)]"
    : booking.status === "cancelled"
      ? "border border-[var(--client-border)] bg-[var(--client-surface)] text-[var(--client-muted)]"
      : "bg-[var(--client-accent-soft)] text-[var(--client-text)]";

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-9">
      <PageHeading />

      <article className="overflow-hidden rounded-3xl border border-[var(--client-border)] bg-[var(--client-surface)] shadow-sm">
        <header className="bg-[var(--client-hero-bg)] p-6 text-[var(--client-hero-text)] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyles}`}>{status}</span>
            <span className="font-mono text-xs text-[var(--client-hero-muted)]">Ref. #{booking.id.slice(0, 8).toUpperCase()}</span>
          </div>
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight">{booking.service_type}</h2>
          <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-[var(--client-hero-muted)]">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            {formatClientDateTime(booking.scheduled_date)}
          </p>
          {booking.arrival_window_start && booking.arrival_window_end && (
            <p className="mt-2 text-sm text-[var(--client-hero-muted)]">Janela de chegada: {booking.arrival_window_start.slice(0, 5)}–{booking.arrival_window_end.slice(0, 5)}</p>
          )}
        </header>

        <div className="grid gap-6 p-5 sm:grid-cols-2 sm:p-8">
          <Info label="Valor da marcação" value={booking.total_amount == null ? "—" : formatClientMoney(Number(booking.total_amount))} />
          <Info label="Estado do pagamento" value={getPaymentStatusLabel(booking.payment_status)} />
          <Info label="Duração registada" value={booking.duration_minutes == null ? "—" : `${booking.duration_minutes} min`} />
          <Info label="Tempo efetivo" value={effectiveMinutes == null ? "—" : `${effectiveMinutes} min`} icon={<Clock3 className="h-4 w-4" aria-hidden="true" />} />
        </div>
      </article>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/cliente/extras" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--client-primary)] px-4 text-sm font-bold text-[var(--client-hero-text)] transition hover:opacity-90"><Sparkles className="h-4 w-4" aria-hidden="true" />Pedir extra</Link>
        <Link href="/cliente/pedidos" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[var(--client-border)] bg-[var(--client-surface)] px-4 text-sm font-bold text-[var(--client-text)] transition hover:bg-[var(--client-soft)]">Ver agendamentos</Link>
        <Link href="/cliente/suporte" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--client-border)] bg-[var(--client-surface)] px-4 text-sm font-bold text-[var(--client-text)] transition hover:bg-[var(--client-soft)]"><MessageCircle className="h-4 w-4" aria-hidden="true" />Contactar suporte</Link>
        <button type="button" disabled className="inline-flex min-h-12 cursor-not-allowed flex-col items-center justify-center rounded-xl border border-[var(--client-border)] bg-[var(--client-soft)] px-4 text-sm font-bold text-[var(--client-muted)]">
          Reagendar <span className="text-[10px] font-semibold uppercase tracking-wide">Em breve</span>
        </button>
        <button type="button" disabled className="inline-flex min-h-12 cursor-not-allowed flex-col items-center justify-center rounded-xl border border-[var(--client-border)] bg-[var(--client-soft)] px-4 text-sm font-bold text-[var(--client-muted)]">
          Cancelar <span className="text-[10px] font-semibold uppercase tracking-wide">Em breve</span>
        </button>
      </div>
    </main>
  );
}

function PageHeading() {
  return (
    <header>
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--client-muted)]">A sua marcação</p>
      <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[var(--client-text)] sm:text-3xl">Próxima limpeza</h1>
      <p className="mt-2 text-sm text-[var(--client-muted)]">Consulte os detalhes que estão disponíveis no seu registo.</p>
    </header>
  );
}

function Info({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--client-muted)]">{icon}{label}</p>
      <p className="mt-1 break-words text-sm font-bold text-[var(--client-text)]">{value}</p>
    </div>
  );
}
