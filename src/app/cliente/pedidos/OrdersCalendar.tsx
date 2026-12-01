"use client";

import { useMemo, useState } from "react";
import BookingActions from "./BookingActions";
import ClientStatusBadge from "../ClientStatusBadge";

export interface CalendarOrder {
  id: string;
  client_id: string;
  service_type: string;
  scheduled_date: string | null;
  arrival_window_start?: string | null;
  arrival_window_end?: string | null;
  total_amount: number;
  status: string;
  notes?: string | null;
  duration_minutes?: number | null;
  worker_user_id?: string | null;
  clients?: {
    name: string;
    phone: string;
    address?: string | null;
    postal_code?: string | null;
    locality?: string | null;
  };
  worker_profiles?: { display_name: string } | null;
}

const statusStyles: Record<string, { label: string; dot: string }> = {
  pending: { label: "Pendente", dot: "bg-amber-500" },
  confirmed: { label: "Confirmada", dot: "bg-blue-500" },
  en_route: { label: "Equipa a caminho", dot: "bg-violet-500" },
  in_progress: { label: "Em execução", dot: "bg-sky-500" },
  completed: { label: "Concluída", dot: "bg-emerald-500" },
  cancelled: { label: "Cancelada", dot: "bg-rose-500" },
};

const dateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const orderDateKey = (value: string) => {
  const parts = new Intl.DateTimeFormat("en", { timeZone: "Europe/Lisbon", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(value));
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "00";
  return `${part("year")}-${part("month")}-${part("day")}`;
};
const formatDate = (date: Date) => new Intl.DateTimeFormat("pt-PT", { dateStyle: "full", timeZone: "Europe/Lisbon" }).format(date);
const formatTime = (value: string) => new Intl.DateTimeFormat("pt-PT", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Lisbon" }).format(new Date(value));
const formatArrivalWindow = (order: CalendarOrder) => order.arrival_window_start && order.arrival_window_end
  ? `${order.arrival_window_start.slice(0, 5)} – ${order.arrival_window_end.slice(0, 5)}`
  : null;
const formatAddress = (order: CalendarOrder) => [order.clients?.address, order.clients?.postal_code, order.clients?.locality].filter(Boolean).join(", ") || "Morada não registada";
const statusFor = (status: string) => statusStyles[status] ?? { label: status, dot: "bg-slate-400" };

function escapeIcs(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function toIcsUtc(date: Date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function calendarLinks(order: CalendarOrder) {
  if (!order.scheduled_date) return null;
  const start = new Date(order.scheduled_date);
  const duration = Number.isFinite(order.duration_minutes) && Number(order.duration_minutes) > 0 ? Number(order.duration_minutes) : 120;
  const end = new Date(start.getTime() + duration * 60_000);
  const address = formatAddress(order);
  const description = `Estado: ${statusFor(order.status).label}${order.notes ? `\nDetalhes: ${order.notes}` : ""}`;
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//R&R Services//Portal do Cliente//PT", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
    `UID:${escapeIcs(order.id)}@rrservices.pt`, `DTSTAMP:${toIcsUtc(new Date())}`, `DTSTART:${toIcsUtc(start)}`, `DTEND:${toIcsUtc(end)}`,
    `SUMMARY:${escapeIcs(`R&R Services - ${order.service_type}`)}`, `DESCRIPTION:${escapeIcs(description)}`, `LOCATION:${escapeIcs(address)}`, "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  return {
    ics: `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`,
    google: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`R&R Services - ${order.service_type}`)}&dates=${toIcsUtc(start)}/${toIcsUtc(end)}&details=${encodeURIComponent(description)}&location=${encodeURIComponent(address)}`,
  };
}

export default function OrdersCalendar({ orders }: { orders: CalendarOrder[] }) {
  const [visibleMonth, setVisibleMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const ordersByDate = useMemo(() => {
    const grouped = new Map<string, CalendarOrder[]>();
    for (const order of orders) {
      if (!order.scheduled_date) continue;
      const key = orderDateKey(order.scheduled_date);
      grouped.set(key, [...(grouped.get(key) ?? []), order]);
    }
    return grouped;
  }, [orders]);

  const days = useMemo(() => {
    const firstDay = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
    const gridStart = new Date(firstDay);
    gridStart.setDate(1 - ((firstDay.getDay() + 6) % 7));
    return Array.from({ length: 42 }, (_, index) => {
      const day = new Date(gridStart);
      day.setDate(gridStart.getDate() + index);
      return day;
    });
  }, [visibleMonth]);

  const selectedOrders = selectedDate ? ordersByDate.get(selectedDate) ?? [] : [];
  const selectedOrder = selectedOrders.find((order) => order.id === selectedOrderId) ?? (selectedOrders.length === 1 ? selectedOrders[0] : null);
  const selectedDateObject = selectedDate ? new Date(`${selectedDate}T12:00:00`) : null;
  const selectedDateLabel = selectedDateObject ? formatDate(selectedDateObject) : "";
  const requestNewCleaning = selectedDate
    ? `https://wa.me/351969177571?text=${encodeURIComponent(`Olá, R&R Services. Gostaria de solicitar uma nova limpeza para ${selectedDateLabel}.` )}`
    : "https://wa.me/351969177571?text=Olá, R%26R%20Services.%20Gostaria%20de%20solicitar%20uma%20nova%20limpeza.";
  const addExtraHref = selectedDate ? `/cliente/extras?data=${encodeURIComponent(selectedDate)}` : "/cliente/extras";

  function openDate(key: string) {
    setSelectedDate(key);
    const appointments = ordersByDate.get(key) ?? [];
    setSelectedOrderId(appointments.length === 1 ? appointments[0].id : null);
  }

  return (
    <>
      <section aria-label="Calendário das marcações" className="mb-7 overflow-hidden rounded-3xl border border-[var(--client-border)] bg-[var(--client-surface)] shadow-sm">
        <header className="flex flex-col gap-4 border-b border-[var(--client-border)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--client-accent-text)]">Agenda pessoal</p><h2 className="mt-1 text-lg font-extrabold text-[var(--client-text)]">Calendário de marcações</h2><p className="mt-1 text-xs text-[var(--client-muted)]">Selecione um dia para consultar os detalhes ou pedir um novo serviço.</p></div>
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <button type="button" aria-label="Mês anterior" onClick={() => setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1))} className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--client-border)] text-lg font-bold text-[var(--client-text)] transition hover:bg-[var(--client-soft)]">‹</button>
            <p className="min-w-36 text-center text-sm font-extrabold capitalize text-[var(--client-text)]">{new Intl.DateTimeFormat("pt-PT", { month: "long", year: "numeric" }).format(visibleMonth)}</p>
            <button type="button" aria-label="Mês seguinte" onClick={() => setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1))} className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--client-border)] text-lg font-bold text-[var(--client-text)] transition hover:bg-[var(--client-soft)]">›</button>
          </div>
        </header>

        <div className="p-2 sm:p-4">
          <div className="grid grid-cols-7">{["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((label) => <div key={label} className="py-2 text-center text-[10px] font-extrabold uppercase tracking-wide text-[var(--client-muted)] sm:text-xs">{label}</div>)}</div>
          <div className="grid grid-cols-7 overflow-hidden rounded-2xl border-l border-t border-[var(--client-border)]">
            {days.map((day) => {
              const key = dateKey(day);
              const dayOrders = ordersByDate.get(key) ?? [];
              const inMonth = day.getMonth() === visibleMonth.getMonth();
              const isToday = key === dateKey(new Date());
              const uniqueStatuses = [...new Set(dayOrders.map((order) => order.status))].slice(0, 3);
              return <button key={key} type="button" onClick={() => openDate(key)} aria-label={`${formatDate(day)}${dayOrders.length ? `, ${dayOrders.length} marcação(ões)` : ", sem marcações"}`} className={`flex min-h-[58px] min-w-0 flex-col items-center border-b border-r border-[var(--client-border)] p-1 transition hover:bg-[var(--client-accent-soft)] sm:min-h-[78px] sm:p-2 ${inMonth ? "bg-[var(--client-surface)]" : "bg-[var(--client-soft)] text-[var(--client-muted)]"}`}>
                <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold tabular-nums sm:h-8 sm:w-8 ${isToday ? "bg-[var(--client-primary)] text-[var(--client-hero-text)]" : inMonth ? "text-[var(--client-text)]" : "text-[var(--client-muted)]"}`}>{day.getDate()}</span>
                <span className="mt-1 flex min-h-2 items-center gap-1">{uniqueStatuses.map((status) => <span key={status} className={`h-1.5 w-1.5 rounded-full ${statusFor(status).dot}`} />)}{dayOrders.length > 3 && <span className="text-[9px] font-bold text-[var(--client-muted)]">+{dayOrders.length - 3}</span>}</span>
              </button>;
            })}
          </div>
        </div>
        <footer className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--client-border)] bg-[var(--client-soft)] px-4 py-3 sm:px-6">
          {["pending", "confirmed", "completed"].map((status) => <span key={status} className="inline-flex items-center gap-2 text-[11px] font-semibold text-[var(--client-text)]"><span className={`h-2 w-2 rounded-full ${statusFor(status).dot}`} />{statusFor(status).label}</span>)}
          <span className="ml-auto text-[10px] text-[var(--client-muted)]">{orders.length} marcação(ões)</span>
        </footer>
      </section>

      {selectedDate && <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-sm sm:items-center sm:p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) { setSelectedDate(null); setSelectedOrderId(null); } }}>
        <section role="dialog" aria-modal="true" aria-labelledby="calendar-dialog-title" className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-[var(--client-border)] bg-[var(--client-surface)] p-5 text-[var(--client-text)] shadow-2xl sm:rounded-3xl sm:p-7">
          <header className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-wider text-[var(--client-accent-text)]">As minhas marcações</p><h2 id="calendar-dialog-title" className="mt-1 text-xl font-black capitalize text-[var(--client-text)]">{selectedDateLabel}</h2></div><button type="button" aria-label="Fechar detalhes" onClick={() => { setSelectedDate(null); setSelectedOrderId(null); }} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[var(--client-border)] text-xl text-[var(--client-muted)] transition hover:bg-[var(--client-soft)]">×</button></header>
          {selectedOrders.length === 0 ? <div className="mt-5 rounded-2xl border border-dashed border-[var(--client-border)] bg-[var(--client-soft)] p-5 text-center"><p className="text-sm font-bold text-[var(--client-text)]">Sem marcações neste dia.</p><p className="mt-1 text-xs text-[var(--client-muted)]">Pode falar connosco ou pedir um serviço extra para esta data.</p></div> : <div className="mt-5 space-y-3">{selectedOrders.map((order) => {
            const style = statusFor(order.status);
            const active = selectedOrder?.id === order.id;
            return <article key={order.id} className={`rounded-2xl border-l-4 p-4 transition ${active ? "border-[var(--client-accent)] bg-[var(--client-accent-soft)]" : "border-[var(--client-border)] bg-[var(--client-surface)]"}`}>
              <button type="button" onClick={() => setSelectedOrderId(active ? null : order.id)} className="flex w-full items-start justify-between gap-3 text-left"><span className="min-w-0"><span className="block text-xs font-bold text-[var(--client-muted)]">{order.scheduled_date ? formatTime(order.scheduled_date) : "Hora a confirmar"}</span><span className="mt-1 block break-words font-extrabold text-[var(--client-text)]">{order.service_type}</span></span><ClientStatusBadge status={order.status} label={style.label} /></button>
              {active && <div className="mt-4 space-y-3 border-t border-[var(--client-border)] pt-4 text-sm">
                <Detail label="Horário" value={order.scheduled_date ? formatTime(order.scheduled_date) : "A confirmar"} />
                <Detail label="Janela de chegada" value={formatArrivalWindow(order) ?? "A confirmar"} />
                <Detail label="Morada" value={formatAddress(order)} />
                <Detail label="Equipa atribuída" value={order.worker_profiles?.display_name ?? (order.worker_user_id ? "Equipa confirmada" : "A atribuir")} />
                <Detail label="Serviço e extras" value={order.notes?.trim() || "Sem extras ou observações registadas."} />
                <div className="flex flex-wrap gap-2 pt-1"><CalendarActions order={order} /><BookingActions order={order} /><a href={requestNewCleaning} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--client-border)] px-3 text-xs font-bold text-[var(--client-text)] transition hover:bg-[var(--client-soft)]">Solicitar nova limpeza</a><a href={addExtraHref} className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--client-border)] px-3 text-xs font-bold text-[var(--client-text)] transition hover:bg-[var(--client-soft)]">Adicionar serviço extra</a></div>
              </div>}
            </article>;
          })}</div>}
          {selectedOrders.length === 0 && <div className="mt-4 grid gap-2 sm:grid-cols-2"><a href={requestNewCleaning} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--client-primary)] px-3 text-xs font-bold text-[var(--client-hero-text)] transition hover:opacity-90">Solicitar nova limpeza</a><a href={addExtraHref} className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--client-border)] px-3 text-xs font-bold text-[var(--client-text)] transition hover:bg-[var(--client-soft)]">Adicionar serviço extra</a></div>}
        </section>
      </div>}
    </>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div><p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--client-muted)]">{label}</p><p className="mt-1 whitespace-pre-line break-words text-sm leading-5 text-[var(--client-text)]">{value}</p></div>;
}

function CalendarActions({ order }: { order: CalendarOrder }) {
  const links = calendarLinks(order);
  if (!links) return <span className="inline-flex min-h-11 items-center rounded-xl bg-[var(--client-soft)] px-3 text-xs font-semibold text-[var(--client-muted)]">Data por confirmar</span>;
  return <><a href={links.ics} download={`rr-services-${order.id.slice(0, 8)}.ics`} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--client-primary)] px-3 text-xs font-bold text-[var(--client-hero-text)] transition hover:opacity-90">Adicionar ao calendário</a><a href={links.google} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--client-border)] px-3 text-xs font-bold text-[var(--client-text)] transition hover:bg-[var(--client-soft)]">Google Calendar</a></>;
}
