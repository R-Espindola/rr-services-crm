'use client'

import { useCallback, useEffect, useState, useSyncExternalStore } from "react"
import Image from "next/image"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import Link from "next/link"

type ExtraService = {
  id: string
  name: string
  category: string
  description: string | null
  price: number | null
  price_type: 'fixed' | 'per_unit' | 'quote'
  is_available: boolean
  image_url?: string | null
  included_features?: string | null
}

type ClientAppointment = {
  id: string
  scheduled_date: string
  service_type: string
}

type CatalogServiceRow = ExtraService

const formatarPreco = (valor: number | null) => {
  if (valor === null || isNaN(valor)) return "Sob Consulta";
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
  }).format(valor);
};

export default function ClientExtrasPage() {
  const [services, setServices] = useState<ExtraService[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedService, setSelectedService] = useState<ExtraService | null>(null)
  const [clientAppointments, setClientAppointments] = useState<ClientAppointment[]>([])
  const [selectedAppointmentId, setSelectedAppointmentId] = useState('')
  const [notes, setNotes] = useState('')
  const requestedDate = useSyncExternalStore(subscribeToLocation, getRequestedDate, () => '')
  const [submitting, setSubmitting] = useState(false)
  const [catalogError, setCatalogError] = useState('')
  
  const [quantidade, setQuantidade] = useState<number>(1)
  const router = useRouter()

  const fetchClientAppointmentsAndCatalog = useCallback(async () => {
    try {
      setLoading(true)
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError || !user) {
        router.push('/login')
        return
      }

      const { data: clientData } = await supabase
        .from('clients')
        .select('id')
        .or(`id.eq.${user.id},user_id.eq.${user.id},email.eq.${user.email}`)
        .maybeSingle()

      const clientId = clientData?.id

      const nowIso = new Date().toISOString()
      let query = supabase
        .from('orders')
        .select('id, scheduled_date, service_type, client_id')
        .gte('scheduled_date', nowIso)
        .neq('status', 'cancelled')
        .order('scheduled_date', { ascending: true })

      if (clientId) {
        query = query.eq('client_id', clientId)
      } else {
        query = query.eq('client_id', user.id)
      }

      const { data: appointmentsData, error: appError } = await query

      if (appError) {
        console.error('Erro ao procurar agendamentos do cliente:', appError.message)
      } else {
        setClientAppointments((appointmentsData ?? []) as ClientAppointment[])
      }

      const { data: catalogData, error: catError } = await supabase
        .from('services_catalog')
        .select('*')
        .eq('is_available', true)
        .order('category', { ascending: true })

      if (catError) throw catError
      
      setServices(
        ((catalogData ?? []) as CatalogServiceRow[]).map((item) => ({
          ...item,
          image_url: item.image_url || "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=700&q=85",
        }))
      )
    } catch {
      setCatalogError('Não foi possível carregar o catálogo de serviços extra. Tente novamente mais tarde.')
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    const initialLoad = window.setTimeout(() => void fetchClientAppointmentsAndCatalog(), 0)
    return () => window.clearTimeout(initialLoad)
  }, [fetchClientAppointmentsAndCatalog])

  function check12HourRule(scheduledDateIso: string): boolean {
    const appointmentTime = new Date(scheduledDateIso).getTime()
    const currentTime = new Date().getTime()
    const diffInHours = (appointmentTime - currentTime) / (1000 * 60 * 60)
    return diffInHours >= 12
  }

  async function handleRequestExtra(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedService) return

    if (!selectedAppointmentId) {
      alert('Por favor, selecione a limpeza agendada à qual pretende adicionar este serviço extra.')
      return
    }

    const chosenAppointment = clientAppointments.find(a => a.id === selectedAppointmentId)
    if (!chosenAppointment) {
      alert('Agendamento inválido. Selecione um agendamento da lista.')
      return
    }

    if (!check12HourRule(chosenAppointment.scheduled_date)) {
      alert('Faltam menos de 12 horas para o início desta limpeza. Já não é possível adicionar novos extras a esta intervenção.')
      return
    }

    setSubmitting(true)

    const formattedDate = new Date(chosenAppointment.scheduled_date).toLocaleString('pt-PT', {
      dateStyle: 'short',
      timeStyle: 'short',
    })

    const requestNotes = [
      `Vinculado ao Agendamento de ${formattedDate} (${chosenAppointment.service_type})`,
      quantidade > 1 ? `Quantidade: ${quantidade}x (com desconto progressivo)` : '',
      requestedDate ? `Data de preferência assinalada: ${requestedDate}` : '',
      notes.trim()
    ].filter(Boolean).join('\n')

    const { error } = await supabase.rpc('solicitar_extra_seguro', {
      p_service_id: selectedService.id,
      p_notes: requestNotes || null,
    })

    if (error) {
      alert('Não foi possível solicitar o serviço extra: ' + error.message)
    } else {
      alert('Serviço extra solicitado com sucesso! A R&R Services atualizará a sua ficha de intervenção.')
      setSelectedService(null)
      setSelectedAppointmentId('')
      setNotes('')
      setQuantidade(1)
    }
    setSubmitting(false)
  }

  const precoUnitario = selectedService?.price || 0;
  const calcularDescontoProgressivo = (qtd: number) => {
    if (qtd >= 5) return 0.80;
    if (qtd === 4) return 0.85;
    if (qtd === 3) return 0.90;
    if (qtd === 2) return 0.95;
    return 1.0;
  };

  const fatorDesconto = calcularDescontoProgressivo(quantidade);
  const subtotal = precoUnitario * quantidade * fatorDesconto;

  return (
    <main className="min-h-dvh bg-[var(--client-page)] pb-12 text-[var(--client-text)]">
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <Link href="/cliente" className="text-xs font-bold text-[var(--client-accent-text)] hover:underline">← Voltar ao início</Link>
          <h1 className="mt-2 text-2xl font-black text-[var(--client-text)] sm:text-3xl">Serviços Extra Disponíveis</h1>
          <p className="mt-1 text-xs text-[var(--client-muted)] sm:text-sm">
            Selecione um serviço adicional para vincular a uma das suas limpezas agendadas.
          </p>
        </div>

        {!loading && clientAppointments.length === 0 && (
          <div className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900 shadow-sm">
            <h3 className="font-bold text-sm mb-1">⚠️ Necessário Ter Agendamento Ativo</h3>
            <p className="text-xs sm:text-sm leading-relaxed">
              Para solicitar serviços extra, necessita de ter pelo menos uma limpeza agendada.
            </p>
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center font-medium text-[var(--client-muted)]">A carregar catálogo...</div>
        ) : catalogError ? (
          <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-xs font-semibold text-rose-800">{catalogError}</div>
        ) : services.length === 0 ? (
          <div className="rounded-3xl border border-[var(--client-border)] bg-[var(--client-surface)] p-12 text-center shadow-sm">
            <p className="text-sm font-medium text-[var(--client-muted)]">Ainda não existem serviços extra disponíveis no catálogo.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {services.map((item) => (
              <div 
                key={item.id} 
                onClick={() => {
                  if (clientAppointments.length === 0) {
                    alert('Precisa de ter pelo menos uma limpeza agendada para poder solicitar serviços extra.')
                    return
                  }
                  setSelectedService(item)
                  setQuantidade(1)
                }}
                role="button"
                tabIndex={0}
                aria-label={`Selecionar ${item.name}`}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    if (clientAppointments.length === 0) {
                      alert('Precisa de ter pelo menos uma limpeza agendada para poder solicitar serviços extra.')
                      return
                    }
                    setSelectedService(item)
                    setQuantidade(1)
                  }
                }}
                className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-[var(--client-border)] bg-[var(--client-surface)] shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--client-accent)] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--client-accent-text)]"
              >
                  <div className="relative h-36 overflow-hidden bg-[var(--client-soft)]">
                    <Image src={item.image_url || "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=700&q=85"} alt={item.name} fill unoptimized sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover transition duration-300 group-hover:scale-105" />
                    <span className="absolute left-2 top-2 rounded-md bg-[var(--client-primary)]/90 px-2 py-1 text-[10px] font-black uppercase text-[var(--client-hero-text)] backdrop-blur-xs">
                      {item.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="min-h-10 line-clamp-2 text-sm font-black leading-5 text-[var(--client-text)]">{item.name}</h3>
                    <p className="mt-1 min-h-10 flex-1 line-clamp-2 text-xs leading-5 text-[var(--client-muted)]">{item.description || 'Serviço profissional de limpeza.'}</p>
                    <div className="mt-4 flex flex-wrap items-baseline gap-1.5 border-t border-[var(--client-border)] pt-3">
                      <span className="text-xl font-extrabold tracking-tight tabular-nums text-[var(--client-text)]">{item.price_type === 'quote' ? 'Sob Orçamento' : formatarPreco(item.price)}</span>
                      {item.price_type === 'per_unit' && <span className="text-xs font-medium text-[var(--client-muted)] opacity-75">/ unidade</span>}
                    </div>
                    <span className="mt-3 inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--client-border)] bg-[var(--client-soft)] px-3 py-2 text-xs font-bold text-[var(--client-text)] transition group-hover:border-[var(--client-accent)] group-hover:bg-[var(--client-accent-soft)]">
                      Selecionar
                    </span>
                  </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* MODAL COM "O QUE ESTÁ INCLUÍDO" DINÂMICO */}
      {selectedService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="my-auto grid max-h-[90vh] w-full max-w-3xl grid-cols-1 overflow-x-hidden overflow-y-auto rounded-3xl border border-[var(--client-border)] bg-[var(--client-surface)] text-[var(--client-text)] shadow-2xl md:grid-cols-2">
            
            <div className="flex flex-col justify-between bg-[var(--client-soft)] p-6">
              <div>
                <button 
                  onClick={() => { setSelectedService(null); setSelectedAppointmentId(''); setNotes(''); }} 
                  className="mb-4 min-h-11 rounded-xl px-3 text-xs font-bold text-[var(--client-muted)] transition hover:bg-[var(--client-surface)] hover:text-[var(--client-text)]"
                >
                  ✕ Fechar
                </button>
                <div className="relative mb-4 h-40 overflow-hidden rounded-2xl shadow-sm">
                  <Image src={selectedService.image_url || "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=700&q=85"} alt={selectedService.name} fill unoptimized sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
                </div>
                <span className="mb-2 inline-block rounded-full bg-[var(--client-accent-soft)] px-2.5 py-1 text-[10px] font-bold uppercase text-[var(--client-text)]">
                  {selectedService.category}
                </span>
                <h2 className="text-lg font-black text-[var(--client-text)]">{selectedService.name}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--client-muted)]">{selectedService.description}</p>
                
                <div className="mt-4">
                  <h4 className="mb-1.5 text-[10px] font-black uppercase tracking-wider text-[var(--client-muted)]">O que está incluído?</h4>
                  <ul className="space-y-1.5 text-xs text-[var(--client-text)]">
                    {selectedService.included_features ? (
                      selectedService.included_features.split('\n').map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <span className="text-[var(--client-accent-text)]">✓</span> {feature}
                        </li>
                      ))
                    ) : (
                      <li className="flex items-center gap-2"><span className="text-[var(--client-accent-text)]">✓</span> Execução profissional do serviço</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8">
              <form onSubmit={handleRequestExtra} className="flex flex-col justify-between space-y-5">
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--client-text)]">
                    Associar à Limpeza Agendada *
                  </label>
                  <select
                    required
                    value={selectedAppointmentId}
                    onChange={(e) => setSelectedAppointmentId(e.target.value)}
                    className="w-full rounded-xl border border-[var(--client-border)] bg-[var(--client-surface)] px-3 py-2.5 text-xs font-bold text-[var(--client-text)] outline-none focus:border-[var(--client-accent)] focus:ring-2 focus:ring-[var(--client-accent)]/20"
                  >
                    <option value="">-- Selecione uma data agendada --</option>
                    {clientAppointments.map((app) => {
                      const formattedDate = new Date(app.scheduled_date).toLocaleString('pt-PT', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })
                      const isValid12h = check12HourRule(app.scheduled_date)
                      return (
                        <option key={app.id} value={app.id} disabled={!isValid12h}>
                          {formattedDate} — {app.service_type} {!isValid12h ? '(Indisponível: <12h)' : ''}
                        </option>
                      )
                    })}
                  </select>
                </div>

                {selectedService.price_type !== 'quote' && (
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--client-text)]">
                        Quantidade / Unidades
                      </label>
                      {quantidade > 1 && (
                        <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-extrabold text-emerald-700">
                          🔥 Desconto por volume aplicado!
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setQuantidade(num)}
                          className={`min-h-11 rounded-xl border text-xs font-bold transition ${quantidade === num ? 'border-[var(--client-primary)] bg-[var(--client-primary)] text-[var(--client-hero-text)]' : 'border-[var(--client-border)] text-[var(--client-text)] hover:bg-[var(--client-soft)]'}`}
                        >
                          {num}x
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[var(--client-text)]">
                    Instruções para a Equipa
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex: Dar atenção especial ao interior..."
                    className="h-24 w-full resize-y rounded-xl border border-[var(--client-border)] bg-[var(--client-surface)] px-3 py-2 text-sm text-[var(--client-text)] outline-none focus:border-[var(--client-accent)] focus:ring-2 focus:ring-[var(--client-accent)]/20"
                  />
                </div>

                <div className="space-y-3 border-t border-[var(--client-border)] pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--client-muted)]">Subtotal com desconto</span>
                    <span className="text-base font-black text-[var(--client-text)]">
                      {selectedService.price_type === 'quote' ? 'Sob Orçamento' : formatarPreco(subtotal)}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => { setSelectedService(null); setSelectedAppointmentId(''); setNotes(''); }}
                      className="min-h-11 flex-1 rounded-xl border border-[var(--client-border)] bg-[var(--client-soft)] py-2.5 text-xs font-bold text-[var(--client-text)] transition hover:opacity-80"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={submitting || !selectedAppointmentId}
                      className="min-h-11 flex-1 rounded-xl bg-[var(--client-primary)] py-2.5 text-xs font-bold text-[var(--client-hero-text)] shadow-sm transition hover:opacity-90 disabled:opacity-50"
                    >
                      {submitting ? 'A enviar...' : 'Confirmar Pedido'}
                    </button>
                  </div>
                </div>
              </form>
            </div>

          </div>
        </div>
      )}
    </main>
  )
}

function getRequestedDate() {
  const value = new URLSearchParams(window.location.search).get('data') ?? ''
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : ''
}

function subscribeToLocation(callback: () => void) {
  window.addEventListener('popstate', callback)
  return () => window.removeEventListener('popstate', callback)
}
