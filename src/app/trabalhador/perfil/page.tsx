'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function WorkerSecurityPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null)

  useEffect(() => {
    const request = window.setTimeout(async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setEmail(user?.email ?? '')
      setLoading(false)
    }, 0)
    return () => window.clearTimeout(request)
  }, [])

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage(null)
    if (password.length < 12) {
      setMessage({ text: 'A nova palavra-passe deve ter pelo menos 12 caracteres.', error: true })
      return
    }
    if (password !== confirmation) {
      setMessage({ text: 'As palavras-passe não coincidem.', error: true })
      return
    }

    setSaving(true)
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
      setPassword('')
      setConfirmation('')
      setMessage({ text: 'Palavra-passe alterada com sucesso.', error: false })
    } catch {
      setMessage({ text: 'Não foi possível alterar a palavra-passe. Confirme a sessão e tente novamente.', error: true })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--background-light)] text-[var(--primary-navy)]">
      {/* Header Superior Moderno */}
      <header className="hidden">
        <div className="mx-auto flex max-w-[1550px] items-center justify-between px-6 py-4 lg:px-10">
          <Link href="/trabalhador" className="flex items-center gap-3.5 group">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#00D4FF] text-sm font-black text-[#0B192C] shadow-lg shadow-[#00D4FF]/20 group-hover:scale-105 transition">R&R</span>
            <div>
              <span className="block text-sm font-black tracking-wider">R&R SERVICES</span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.25em] text-[#00D4FF]">Portal do Trabalhador</span>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <span className="hidden text-xs font-semibold text-slate-300 sm:block bg-white/[0.06] px-3.5 py-2 rounded-xl border border-white/5">🔒 Segurança da Conta</span>
          </div>
        </div>
      </header>

      <div className="contents">
        {/* Sidebar Moderna */}
        <aside className="hidden">
          <p className="px-3 text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">Navegação</p>
          <nav aria-label="Área de trabalho" className="mt-4 space-y-2">
            <Link href="/trabalhador" className="flex h-12 items-center gap-3.5 rounded-2xl px-4 text-xs font-bold text-slate-600 hover:bg-slate-100/80 transition">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-100 text-slate-500">🏠</span>Início (Dashboard)
            </Link>
            <Link href="/trabalhador/agenda" className="flex h-12 items-center gap-3.5 rounded-2xl px-4 text-xs font-bold text-slate-600 hover:bg-slate-100/80 transition">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-100 text-slate-500">📅</span>Agenda de hoje
            </Link>
            <Link href="/trabalhador/turno" className="flex h-12 items-center gap-3.5 rounded-2xl px-4 text-xs font-bold text-slate-600 hover:bg-slate-100/80 transition">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-100 text-slate-500">⏱️</span>Turno e pausas
            </Link>
            <Link href="/trabalhador/horas" className="flex h-12 items-center gap-3.5 rounded-2xl px-4 text-xs font-bold text-slate-600 hover:bg-slate-100/80 transition">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-100 text-slate-500">⏱️</span>Horas trabalhadas
            </Link>
            <Link href="/trabalhador/perfil" aria-current="page" className="flex h-12 items-center gap-3.5 rounded-2xl bg-[#0B192C] px-4 text-xs font-bold text-white shadow-xl shadow-[#0B192C]/15">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#00D4FF] text-[#0B192C] text-xs font-black">🔒</span>Segurança / Perfil
              <span className="ml-auto h-2 w-2 rounded-full bg-[#00D4FF]" />
            </Link>
          </nav>
          
          <div className="mt-12 rounded-3xl bg-gradient-to-br from-[#0B192C] to-[#173957] p-5 text-white shadow-xl relative overflow-hidden">
            <div className="absolute -right-6 -bottom-6 h-24 w-24 rounded-full bg-[#00D4FF]/10 blur-xl" />
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00D4FF] text-sm text-[#0B192C] font-black">✦</span>
            <p className="mt-4 text-xs font-black tracking-wide">Segurança reforçada</p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">Atualize regularmente a sua palavra-passe para proteger a sua conta.</p>
          </div>
          <p className="mt-10 px-3 text-[10px] font-semibold text-slate-400">© 2026 R&R Services</p>
        </aside>

        {/* Conteúdo Principal */}
        <main className="mx-auto min-w-0 max-w-4xl space-y-6 px-4 pb-28 pt-6 sm:px-8 sm:pt-8 lg:space-y-8">
          {/* Banner de Segurança */}
          <section className="relative isolate overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 shadow-sm sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-28 -z-10 h-80 w-80 rounded-full bg-cyan-100/70 blur-3xl" />
            
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--background-light)] px-3.5 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-cyan-800">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--secondary-cyan)]" /> Conta do Trabalhador
            </span>
            <h1 className="mt-4 text-2xl font-black tracking-tight text-[var(--primary-navy)] sm:text-3xl">Segurança</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">Mantenha a sua conta protegida com uma palavra-passe pessoal e segura.</p>
          </section>

          {/* Formulário de Alteração de Palavra-passe */}
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 shadow-sm sm:p-8">
            <div className="border-b border-[var(--border-subtle)] pb-5">
              <h2 className="text-lg font-black text-[var(--primary-navy)]">Alterar palavra-passe</h2>
              <p className="mt-1 text-xs text-slate-500">A nova palavra-passe deve conter pelo menos 12 caracteres.</p>
              {email && (
                <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--background-light)] px-3.5 py-2 text-xs font-semibold text-slate-600">
                  <span>Conta associada:</span> <strong className="font-bold text-[var(--primary-navy)]">{email}</strong>
                </div>
              )}
            </div>

            <form onSubmit={(event) => void changePassword(event)} className="mt-6 max-w-lg space-y-5">
              <div>
                <label htmlFor="new-password" className="mb-2 block text-xs font-black uppercase tracking-wider text-[var(--primary-navy)]">Nova palavra-passe</label>
                <input
                  id="new-password"
                  type="password"
                  required
                  minLength={12}
                  maxLength={128}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  disabled={loading || saving}
                  className="min-h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--primary-navy)] outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-700/20 disabled:bg-[var(--background-light)]"
                />
              </div>

              <div>
                <label htmlFor="confirm-password" className="mb-2 block text-xs font-black uppercase tracking-wider text-[var(--primary-navy)]">Confirmar nova palavra-passe</label>
                <input
                  id="confirm-password"
                  type="password"
                  required
                  minLength={12}
                  maxLength={128}
                  autoComplete="new-password"
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  disabled={loading || saving}
                  className="min-h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--primary-navy)] outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-700/20 disabled:bg-[var(--background-light)]"
                />
              </div>

              {message && (
                <div role={message.error ? 'alert' : 'status'} className={`rounded-2xl border p-4 text-xs font-bold ${message.error ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
                  {message.text}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || saving}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary-navy)] px-8 text-sm font-bold text-white shadow-sm transition hover:opacity-90 disabled:cursor-wait disabled:opacity-60 sm:w-auto"
              >
                {saving ? 'A atualizar...' : 'Atualizar palavra-passe'}
              </button>
            </form>
          </div>
        </main>
      </div>

      {/* Barra de Navegação Móvel Inferior (Bottom Nav) */}
      <nav aria-label="Navegação do trabalhador" className="hidden">
        <Link href="/trabalhador/agenda" className="flex h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-slate-500 transition hover:bg-slate-100 font-bold">
          <span className="text-base">📅</span>
          <span className="text-[10px]">Agenda</span>
        </Link>
        <Link href="/trabalhador/horas" className="flex h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-slate-500 transition hover:bg-slate-100 font-bold">
          <span className="text-base">⏱️</span>
          <span className="text-[10px]">Horas</span>
        </Link>
        <Link href="/trabalhador/perfil" aria-current="page" className="flex h-12 flex-col items-center justify-center gap-0.5 rounded-xl bg-[#0B192C] text-[#00D4FF] shadow-md">
          <span className="text-base">🔒</span>
          <span className="text-[10px] font-black">Segurança</span>
        </Link>
      </nav>
    </div>
  )
}
