type ClientStatusTone = "pending" | "active" | "complete" | "cancelled" | "error" | "neutral";

const toneClasses: Record<ClientStatusTone, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-900",
  active: "border-[var(--client-border)] bg-[var(--client-accent-soft)] text-[var(--client-text)]",
  complete: "border-emerald-200 bg-emerald-50 text-emerald-900",
  cancelled: "border-[var(--client-border)] bg-[var(--client-soft)] text-[var(--client-muted)]",
  error: "border-rose-200 bg-rose-50 text-rose-900",
  neutral: "border-[var(--client-border)] bg-[var(--client-soft)] text-[var(--client-text)]",
};

function getStatusTone(status: string): ClientStatusTone {
  const normalized = status.trim().toLowerCase().replace(/[\s-]+/g, "_");

  if (["pending", "pendente"].includes(normalized)) return "pending";
  if (["confirmed", "confirmada", "confirmado", "en_route", "in_progress", "em_execução"].includes(normalized)) return "active";
  if (["completed", "concluído", "concluída", "paid", "pago", "paga"].includes(normalized)) return "complete";
  if (["cancelled", "canceled", "cancelado", "cancelada"].includes(normalized)) return "cancelled";
  if (["failed", "falhado", "falhada", "error", "erro"].includes(normalized)) return "error";

  return "neutral";
}

export default function ClientStatusBadge({ status, label }: { status: string; label: string }) {
  const tone = getStatusTone(status);

  return (
    <span className={`inline-flex min-h-7 items-center rounded-full border px-3 py-1 text-[11px] font-bold leading-tight ${toneClasses[tone]}`}>
      {label}
    </span>
  );
}
