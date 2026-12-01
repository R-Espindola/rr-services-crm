type StatusTone = 'pending' | 'confirmed' | 'in-progress' | 'complete' | 'cancelled' | 'error' | 'neutral'

const toneClasses: Record<StatusTone, string> = {
  pending: 'border-amber-200 bg-amber-50 text-amber-800',
  confirmed: 'border-sky-200 bg-sky-50 text-sky-800',
  'in-progress': 'border-blue-200 bg-blue-50 text-blue-800',
  complete: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  cancelled: 'border-rose-200 bg-rose-50 text-rose-800',
  error: 'border-rose-300 bg-rose-100 text-rose-900',
  neutral: 'border-[var(--border-subtle)] bg-[var(--background-light)] text-slate-700',
}

function getStatusTone(status: string): StatusTone {
  const normalized = status.trim().toLowerCase().replace(/[\s-]+/g, '_')

  if (['pending', 'pendente'].includes(normalized)) return 'pending'
  if (['confirmed', 'confirmado', 'sent', 'enviado'].includes(normalized)) return 'confirmed'
  if (['in_progress', 'em_execução', 'en_route', 'a_caminho'].includes(normalized)) return 'in-progress'
  if (['completed', 'concluído', 'concluída', 'delivered', 'entregue', 'approved', 'aprovado', 'paid', 'pago', 'active', 'ativo'].includes(normalized)) return 'complete'
  if (['cancelled', 'canceled', 'cancelado', 'cancelada', 'rejected', 'recusado', 'inactive', 'inativo'].includes(normalized)) return 'cancelled'
  if (['error', 'erro', 'failed', 'falhou'].includes(normalized)) return 'error'

  return 'neutral'
}

export default function AdminStatusBadge({ status, label }: { status: string; label: string }) {
  const tone = getStatusTone(status)

  return (
    <span data-admin-status={tone} className={`inline-flex min-h-7 items-center rounded-full border px-2.5 py-1 text-[11px] font-bold leading-tight ${toneClasses[tone]}`}>
      {label}
    </span>
  )
}
