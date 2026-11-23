'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { supabase } from '@/lib/supabase'
import type { Order as ServiceBooking } from './page'
import { deleteBooking, updateBooking, type AssignableWorker } from './actions'
import { formatMoney, roundMoney } from '@/lib/finance/money'

function errorMessage(error: unknown) {
  return error && typeof error === 'object' && 'message' in error
    ? String(error.message)
    : String(error)
}

interface BookingDetailsModalProps {
  booking: ServiceBooking
  workers?: AssignableWorker[]
  onClose: () => void
  onUpdated: () => void
}

export default function BookingDetailsModal({
  booking,
  workers = [],
  onClose,
  onUpdated
}: BookingDetailsModalProps) {
  const scheduledDate = new Date(booking.scheduled_date)
  const hasScheduledDate = !Number.isNaN(scheduledDate.getTime())
  const [editDate, setEditDate] = useState(hasScheduledDate ? scheduledDate.toISOString().slice(0, 10) : '')
  const [editTime, setEditTime] = useState(hasScheduledDate ? scheduledDate.toTimeString().slice(0, 5) : '')
  const [editStatus, setEditStatus] = useState(booking.status || 'pending')
  const [editPaymentStatus, setEditPaymentStatus] = useState(booking.payment_status || 'pending')
  const [editPaymentMethod, setEditPaymentMethod] = useState(booking.payment_method || '')
  const [editTotalAmount, setEditTotalAmount] = useState(formatMoney(booking.total_amount))
  const [editWorkerUserId, setEditWorkerUserId] = useState(booking.assigned_worker_id || booking.worker_user_id || '')
  const [updating, setUpdating] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [incidentPhotos, setIncidentPhotos] = useState<Array<{ path: string; url: string }>>([])
  const [photosError, setPhotosError] = useState('')
  const property = Array.isArray(booking.properties) ? booking.properties[0] : booking.properties

  useEffect(() => {
    let active = true
    async function loadIncidentPhotos() {
      const results = await Promise.all((booking.incident_photos ?? []).map(async (path) => {
        const { data, error } = await supabase.storage
          .from('worker-cleaning-photos')
          .createSignedUrl(path, 60 * 60)
        return error || !data ? null : { path, url: data.signedUrl }
      }))
      if (!active) return
      setIncidentPhotos(results.filter((photo): photo is { path: string; url: string } => photo !== null))
      setPhotosError(results.some((photo) => photo === null) ? 'Algumas fotografias não puderam ser carregadas.' : '')
    }

    void loadIncidentPhotos().catch(() => {
      if (active) setPhotosError('Não foi possível carregar as fotografias de ocorrência.')
    })
    return () => { active = false }
  }, [booking.id, booking.incident_photos])

  const handleUpdate = async () => {
    setUpdating(true)
    setErrorMsg(null)

    try {
      const newDateTime = new Date(`${editDate}T${editTime}:00`).toISOString()
      const roundedAmount = roundMoney(editTotalAmount)
      if (!Number.isFinite(roundedAmount) || roundedAmount < 0) {
        setErrorMsg('Indique um valor válido para o serviço.')
        return
      }

      const result = await updateBooking({
        orderId: booking.id,
        scheduledDate: newDateTime,
        status: editStatus,
        paymentStatus: editPaymentStatus,
        paymentMethod: editStatus === 'cancelled' ? booking.payment_method ?? null : editPaymentMethod || null,
        totalAmount: roundedAmount,
        workerUserId: editWorkerUserId || null,
      })
      if (!result.success) {
        setErrorMsg(result.error)
        return
      }

      await onUpdated()
      if (result.data.notificationWarning) {
        window.alert(`Marcação atualizada. ${result.data.notificationWarning}`)
      }
      onClose()
    } catch (err: unknown) {
      setErrorMsg(`Erro inesperado: ${errorMessage(err)}`)
    } finally {
      setUpdating(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Tem a certeza de que pretende eliminar este agendamento?')) {
      return
    }

    setDeleting(true)
    setErrorMsg(null)

    try {
      const result = await deleteBooking(booking.id)
      if (!result.success) {
        setErrorMsg(result.error)
        return
      }

      await onUpdated()
      if (result.data.notificationWarning) {
        window.alert(`Marcação eliminada. ${result.data.notificationWarning}`)
      }
      onClose()
    } catch (err: unknown) {
      setErrorMsg(`Erro inesperado: ${errorMessage(err)}`)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 my-auto max-h-[90vh] overflow-y-auto">
        <header className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#0B192C]">Editar / Detalhes do Agendamento</h3>
            <p className="text-xs text-slate-500">{booking.clients?.name || 'Cliente Não Associado'}</p>
          </div>

          {property && (
            <section className="rounded-2xl border border-cyan-200 bg-cyan-50/60 p-4">
              <h4 className="text-xs font-black uppercase tracking-wide text-cyan-900">Detalhes do imóvel</h4>
              <p className="mt-2 text-sm font-bold text-slate-800">{property.label}</p>
              <p className="text-xs text-slate-700">{[property.street_address, property.postal_code, property.city].filter(Boolean).join(', ')}</p>
              <p className="mt-2 text-xs font-bold text-cyan-800">{property.company_provides_supplies === false ? 'Usar produtos/equipamentos do cliente' : 'Levar produtos e equipamentos R&R'}</p>
              {property.access_instructions && <p className="mt-2 whitespace-pre-wrap text-xs text-slate-700"><strong>Acesso:</strong> {property.access_instructions}</p>}
              {property.cleaning_notes && <p className="mt-2 whitespace-pre-wrap text-xs text-slate-700"><strong>Notas de limpeza:</strong> {property.cleaning_notes}</p>}
            </section>
          )}
          {booking.status === 'cancelled' && booking.late_cancellation_fee_applied && <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-black text-rose-800">⚠ Taxa de cancelamento tardio aplicada</p>}
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 font-bold text-xl cursor-pointer p-2"
          >
            ✕
          </button>
        </header>

        {errorMsg && (
          <div role="alert" className="mb-4 p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200 font-mono break-all">
            {errorMsg}
          </div>
        )}

        <div className="space-y-4 text-sm text-slate-700">
          <div>
            <span className="block text-xs font-semibold text-slate-400 uppercase">Tipo de Serviço</span>
            <p className="text-base font-bold text-[#0B192C] mt-0.5">{booking.service_type} ({formatMoney(editTotalAmount)} €)</p>
          </div>

          <div className="p-3.5 bg-slate-50/70 border border-slate-200 rounded-2xl">
            <label htmlFor="modal-edit-total-amount" className="block text-xs font-bold text-[#0B192C] uppercase mb-1.5">
              Valor do Serviço (€)
            </label>
            <input
              id="modal-edit-total-amount"
              type="number"
              step="0.01"
              min="0"
              value={editTotalAmount}
              onChange={(e) => setEditTotalAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 sm:py-2 bg-white border border-slate-300 rounded-xl text-base sm:text-xs font-semibold tabular-nums text-slate-800 outline-none focus:ring-2 focus:ring-[#00D4FF]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-3.5 border border-slate-200 rounded-2xl">
            <div>
              <label htmlFor="modal-edit-date" className="block text-xs font-bold text-[#0B192C] uppercase mb-1">
                Data do Serviço
              </label>
              <input
                id="modal-edit-date"
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="w-full px-3 py-2.5 sm:py-2 bg-white border border-slate-300 rounded-xl text-base sm:text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-[#00D4FF]"
              />
            </div>

            <div>
              <label htmlFor="modal-edit-time" className="block text-xs font-bold text-[#0B192C] uppercase mb-1">
                Hora do Serviço
              </label>
              <input
                id="modal-edit-time"
                type="time"
                value={editTime}
                onChange={(e) => setEditTime(e.target.value)}
                className="w-full px-3 py-2.5 sm:py-2 bg-white border border-slate-300 rounded-xl text-base sm:text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-[#00D4FF]"
              />
            </div>
          </div>

          {/* FUNCIONÁRIO ATRIBUÍDO */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
            <label htmlFor="modal-edit-worker" className="block text-xs font-bold text-[#0B192C] uppercase mb-1.5">
              Funcionário Atribuído
            </label>
            <select
              id="modal-edit-worker"
              value={editWorkerUserId}
              onChange={(e) => setEditWorkerUserId(e.target.value)}
              className="w-full px-3.5 py-2.5 sm:py-2 bg-white border border-slate-300 rounded-xl text-base sm:text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-[#00D4FF]"
            >
              <option value="">Sem funcionário atribuído</option>
              {workers.map((worker) => (
                <option key={worker.user_id} value={worker.user_id}>
                  {worker.display_name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* ESTADO OPERACIONAL */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
              <label htmlFor="modal-edit-status" className="block text-xs font-bold text-[#0B192C] uppercase mb-1.5">
                Estado Operacional
              </label>
              <select
                id="modal-edit-status"
                value={editStatus}
                onChange={(e) => {
                  const nextStatus = e.target.value
                  setEditStatus(nextStatus)
                  if (nextStatus === 'cancelled') setEditPaymentStatus('pending')
                }}
                className="w-full px-3.5 py-2.5 sm:py-2 bg-white border border-slate-300 rounded-xl text-base sm:text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-[#00D4FF]"
              >
                <option value="pending">🟡 Agendado / Pendente</option>
                <option value="confirmed">🔷 Confirmada</option>
                <option value="en_route">🟦 Equipa a caminho</option>
                <option value="in_progress">🔵 Em Execução</option>
                <option value="completed">🟢 Concluído</option>
                <option value="cancelled">🔴 Cancelado</option>
              </select>
            </div>

            {/* ESTADO DE PAGAMENTO */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
              <label htmlFor="modal-edit-payment" className="block text-xs font-bold text-[#0B192C] uppercase mb-1.5">
                Estado de Pagamento
              </label>
              <select
                id="modal-edit-payment"
                value={editPaymentStatus}
                onChange={(e) => setEditPaymentStatus(e.target.value)}
                disabled={editStatus === 'cancelled'}
                className="w-full px-3.5 py-2.5 sm:py-2 bg-white border border-slate-300 rounded-xl text-base sm:text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-[#00D4FF]"
              >
                <option value="pending">⏳ Falta Pagar</option>
                <option value="paid">✅ Pago</option>
              </select>
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
              <label htmlFor="modal-edit-payment-method" className="block text-xs font-bold text-[#0B192C] uppercase mb-1.5">
                Forma de Pagamento
              </label>
              <select
                id="modal-edit-payment-method"
                value={editPaymentMethod}
                onChange={(e) => setEditPaymentMethod(e.target.value)}
                disabled={editStatus === 'cancelled'}
                className="w-full px-3.5 py-2.5 sm:py-2 bg-white border border-slate-300 rounded-xl text-base sm:text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-[#00D4FF] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
              >
                <option value="">Não especificada</option>
                <option value="Dinheiro">Dinheiro</option>
                <option value="MB Way">MB Way</option>
                <option value="Cartao">Cartão</option>
                <option value="Transferencia">Transferência</option>
                <option value="Multibanco">Multibanco</option>
                <option value="Outro">Outro</option>
              </select>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-400 uppercase">Observações</span>
            <p className="p-3 bg-slate-50 border border-slate-200 rounded-2xl mt-1 text-slate-600 text-xs leading-relaxed">
              {booking.notes || 'Sem observações adicionais registadas.'}
            </p>
          </div>
          {(booking.worker_notes || incidentPhotos.length > 0 || photosError) && (
            <section className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
              <h4 className="text-xs font-black uppercase tracking-wide text-amber-900">Ocorrências do trabalhador</h4>
              {booking.worker_notes && <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-amber-950">{booking.worker_notes}</p>}
              {photosError && <p role="alert" className="mt-2 text-xs font-semibold text-rose-700">{photosError}</p>}
              {incidentPhotos.length > 0 && (
                <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {incidentPhotos.map((photo) => (
                    <li key={photo.path}>
                      <a href={photo.url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl border border-amber-200 bg-white">
                        <Image src={photo.url} alt="Fotografia de ocorrência da limpeza" width={640} height={400} unoptimized className="h-28 w-full object-cover" />
                        <span className="block px-2 py-1.5 text-center text-[10px] font-bold text-slate-600">Ver fotografia</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>

        <footer className="flex flex-col-reverse sm:flex-row justify-between items-center pt-6 border-t border-slate-100 mt-6 gap-3">
          <button
            type="button"
            disabled={deleting || updating}
            onClick={handleDelete}
            className="w-full sm:w-auto px-4 py-3 sm:py-2.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 font-semibold text-xs hover:bg-rose-100 transition disabled:opacity-50 cursor-pointer text-center"
          >
            {deleting ? 'A eliminar...' : '🗑️ Eliminar Serviço'}
          </button>

          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-3 sm:py-2.5 rounded-xl border border-slate-300 text-slate-600 font-medium text-xs hover:bg-slate-50 transition cursor-pointer text-center"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={updating || deleting}
              onClick={handleUpdate}
              className="w-full sm:w-auto px-5 py-3 sm:py-2.5 rounded-xl bg-[#0B192C] text-white font-semibold text-xs hover:bg-slate-800 transition disabled:opacity-50 cursor-pointer text-center shadow"
            >
              {updating ? 'A guardar...' : 'Guardar Alterações'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  )
}
