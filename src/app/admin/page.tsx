'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { financeDateToUtcIso, financeMonthRange, financeToday } from '@/lib/finance/dates';
import { Activity, ArrowUpRight, CalendarDays, CheckCircle2, CircleAlert, Clock3, FileText, PackagePlus, Plus, Receipt, TrendingUp, UserPlus, Users } from 'lucide-react';
import AdminStatusBadge from '@/app/admin/AdminStatusBadge';

interface Metric { titulo: string; valor: string | number; sub: string; link: string; icone: string; }
interface Order {
  id: string; client_id: string; service_type: string; scheduled_date: string; total_amount: number; status: string; notes?: string; worker_user_id?: string | null;
  clients?: { name: string; phone: string };
  worker_profiles?: { display_name: string } | null;
}

const formatarPreco = (valor: number) => new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(valor);
const inicioDoDia = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.toISOString(); };
const fimDoDia = () => { const d = new Date(); d.setHours(23, 59, 59, 999); return d.toISOString(); };
const PAGE_SIZE = 1000;

export default function AdminDashboard() {
  const [metricas, setMetricas] = useState<Metric[]>([]);
  const [metricasLoading, setMetricasLoading] = useState(true);
  const [intervencoesHoje, setIntervencoesHoje] = useState<Order[]>([]);
  const [filtroEstadoHoje, setFiltroEstadoHoje] = useState<string>('todos');
  const [ultimosRegistos, setUltimosRegistos] = useState<{ tipo: string; descricao: string; data: string; valor?: number }[]>([]);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  const carregarMetricas = useCallback(async () => {
    setMetricasLoading(true);
    setDashboardError(null);
    try {
      const { count: totalClientes } = await supabase.from('clients').select('*', { count: 'exact', head: true });
      const { data: ordersHoje, error: errorHoje } = await supabase
        .from('orders')
        .select('*, clients!orders_client_id_fkey(name, phone), worker_profiles!orders_assigned_worker_id_fkey(display_name)')
        .gte('scheduled_date', inicioDoDia()).lte('scheduled_date', fimDoDia()).order('scheduled_date', { ascending: true });
      if (errorHoje) throw errorHoje;
      setIntervencoesHoje((ordersHoje || []) as Order[]);

      const { count: orcamentosPendentes, error: orcamentosError } = await supabase.from('quotes').select('*', { count: 'exact', head: true }).eq('status', 'pending');
      if (orcamentosError) throw orcamentosError;
      const { count: servicosConcluidos, error: concluidosError } = await supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'completed');
      if (concluidosError) throw concluidosError;
      const month = financeMonthRange(financeToday());
      const monthStart = financeDateToUtcIso(month.start);
      const monthEnd = financeDateToUtcIso(month.endExclusive);
      const faturacaoMes: Array<{ total_amount: number | string | null }> = [];
      for (let offset = 0; ; offset += PAGE_SIZE) {
        const { data, error } = await supabase.from('orders')
          .select('total_amount')
          .eq('status', 'completed')
          .eq('payment_status', 'paid')
          .gte('scheduled_date', monthStart)
          .lt('scheduled_date', monthEnd)
          .order('scheduled_date', { ascending: true })
          .order('id', { ascending: true })
          .range(offset, offset + PAGE_SIZE - 1);
        if (error) throw error;
        const batch = data ?? [];
        faturacaoMes.push(...batch);
        if (batch.length < PAGE_SIZE) break;
      }
      const pendingOrders: Array<{ total_amount: number | string | null }> = [];
      for (let offset = 0; ; offset += PAGE_SIZE) {
        const { data, error } = await supabase.from('orders')
          .select('total_amount')
          .eq('payment_status', 'pending')
          .order('id', { ascending: true })
          .range(offset, offset + PAGE_SIZE - 1);
        if (error) throw error;
        const batch = data ?? [];
        pendingOrders.push(...batch);
        if (batch.length < PAGE_SIZE) break;
      }
      const faturacaoTotal = faturacaoMes.reduce((acc, item) => acc + Number(item.total_amount), 0);
      const valoresPendentes = pendingOrders.reduce((acc, item) => acc + Number(item.total_amount), 0);
      const faturacaoCompleta = faturacaoMes.length > 0 && faturacaoMes.every((item) => item.total_amount !== null && Number.isFinite(Number(item.total_amount)));
      const pendentesCompletos = pendingOrders.length > 0 && pendingOrders.every((item) => item.total_amount !== null && Number.isFinite(Number(item.total_amount)));
      const { data: clientesRecentes, error: clientesRecentesError } = await supabase.from('clients').select('id, name, created_at').order('created_at', { ascending: false }).limit(3);
      if (clientesRecentesError) throw clientesRecentesError;
      const { data: ordensRecentes, error: ordensRecentesError } = await supabase.from('orders').select('*, clients!orders_client_id_fkey(name)').order('created_at', { ascending: false }).limit(3);
      if (ordensRecentesError) throw ordensRecentesError;

      const registos: { tipo: string; descricao: string; data: string; valor?: number }[] = [];
      (clientesRecentes || []).forEach((c) => registos.push({ tipo: 'Cliente', descricao: `Cliente ${c.name} adicionado`, data: c.created_at || '' }));
      (ordensRecentes || []).forEach((o) => registos.push({ tipo: 'Ordem de Serviço', descricao: `${o.service_type} - ${o.clients?.name || 'Cliente'}`, data: o.created_at || '', valor: o.total_amount }));
      registos.sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
      setUltimosRegistos(registos.slice(0, 5));
      setMetricas([
        { titulo: 'CLIENTES', valor: totalClientes || 0, sub: 'Carteira ativa', link: '/admin/clientes', icone: '👥' },
        { titulo: 'SERVIÇOS HOJE', valor: (ordersHoje || []).length, sub: 'Ver agenda', link: '/admin/servicos', icone: '🗓️' },
        { titulo: 'ORÇAMENTOS PENDENTES', valor: orcamentosPendentes || 0, sub: 'A aguardar resposta', link: '/admin/orcamentos', icone: '📄' },
        { titulo: 'SERVIÇOS CONCLUÍDOS', valor: servicosConcluidos || 0, sub: 'Concluídos', link: '/admin/servicos', icone: '✅' },
        { titulo: 'FATURAÇÃO (MÊS)', valor: faturacaoCompleta ? formatarPreco(faturacaoTotal) : '—', sub: 'Serviços concluídos e pagos', link: '/admin/financas', icone: '💶' },
        { titulo: 'VALORES PENDENTES', valor: pendentesCompletos ? formatarPreco(valoresPendentes) : '—', sub: 'Ordens com pagamento pendente', link: '/admin/financas', icone: '⏳' },
      ]);
    } catch (err: unknown) {
      setDashboardError('Erro ao carregar métricas do dashboard.');
      const errorDetails = err instanceof Error ? err.message : (err as { message?: string; details?: string; code?: string } | null)?.message || (err as { message?: string; details?: string; code?: string } | null)?.details || (err as { message?: string; details?: string; code?: string } | null)?.code || JSON.stringify(err);
      console.error('Erro ao carregar métricas do dashboard:', errorDetails);
    } finally { setMetricasLoading(false); }
  }, []);

  useEffect(() => { const request = window.setTimeout(() => { void carregarMetricas(); }, 0); return () => window.clearTimeout(request); }, [carregarMetricas]);

  const intervencoesFiltradas = intervencoesHoje.filter((item) => filtroEstadoHoje === 'todos' || item.status === filtroEstadoHoje);
  const totalHoje = intervencoesHoje.length;
  const concluidasHoje = intervencoesHoje.filter((order) => order.status === 'completed').length;
  const progressoHoje = totalHoje ? Math.round((concluidasHoje / totalHoje) * 100) : 0;
  const metricByTitle = (title: string) => metricas.find((metric) => metric.titulo === title)?.valor ?? '—';
  const statusLabel = (status: string) => status === 'completed' ? 'Concluída' : status === 'cancelled' ? 'Cancelada' : status === 'en_route' ? 'A caminho' : status === 'confirmed' ? 'Confirmada' : status === 'in_progress' ? 'Em execução' : 'Pendente';
  const statusTone = (status: string) => status === 'completed' ? 'border-l-emerald-400' : status === 'cancelled' ? 'border-l-rose-400' : status === 'en_route' ? 'border-l-cyan-400' : status === 'in_progress' ? 'border-l-blue-500' : 'border-l-amber-400';
  const initials = (name?: string) => name?.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || '';
  const operationalCards = [
    { icon: CalendarDays, label: 'SERVIÇOS HOJE', metric: 'SERVIÇOS HOJE', href: '/admin/servicos' },
    { icon: CheckCircle2, label: 'SERVIÇOS CONCLUÍDOS', metric: 'SERVIÇOS CONCLUÍDOS', href: '/admin/servicos' },
    { icon: Users, label: 'CLIENTES', metric: 'CLIENTES', href: '/admin/clientes' },
    { icon: FileText, label: 'ORÇAMENTOS PENDENTES', metric: 'ORÇAMENTOS PENDENTES', href: '/admin/orcamentos' },
  ];

  return (
    <div className="min-w-0 space-y-6 pb-12 sm:space-y-8">
      {dashboardError && (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800 shadow-sm">
          {dashboardError}
        </div>
      )}

      <section className="relative isolate overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 shadow-sm sm:p-8 lg:p-9">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-[var(--secondary-cyan)] opacity-[0.08] blur-3xl" />
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(19rem,0.78fr)] xl:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--background-light)] px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-[var(--primary-navy)]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--secondary-cyan)]" />
              Operação
            </span>
            <h2 className="mt-5 max-w-xl text-3xl font-black tracking-tight text-[var(--primary-navy)] sm:text-4xl">
              Bom dia. Aqui está o pulso da R&amp;R.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-slate-600">
              Resumo operacional, financeiro e comercial num único centro de comando.
            </p>
            <div className="mt-7 max-w-xl">
              <div className="mb-2 flex items-center justify-between gap-3 text-xs font-bold">
                <span className="text-slate-600">Progresso do dia</span>
                <span className="tabular-nums text-[var(--primary-navy)]">{concluidasHoje} de {totalHoje} concluídos · {progressoHoje}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[var(--background-light)]">
                <div className="h-full rounded-full bg-[var(--secondary-cyan)] transition-all duration-700" style={{ width: `${progressoHoje}%` }} />
              </div>
            </div>
          </div>
          <div>
            <h2 className="mb-3 text-xs font-black uppercase tracking-[0.16em] text-slate-500">Atalhos rápidos</h2>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/admin/servicos" className="col-span-2 flex min-h-14 items-center justify-between rounded-xl bg-[var(--secondary-cyan)] px-4 text-sm font-extrabold text-[var(--primary-navy)] shadow-sm transition hover:-translate-y-0.5 hover:brightness-95">
                <span className="flex items-center gap-2"><Plus aria-hidden="true" className="h-4 w-4" /> Agendar Limpeza</span>
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link href="/admin/clientes" className="flex min-h-14 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs font-bold text-[var(--primary-navy)] transition hover:border-[var(--secondary-cyan)] hover:bg-[var(--background-light)]">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--background-light)]"><UserPlus aria-hidden="true" className="h-4 w-4" /></span> Novo Cliente
              </Link>
              <Link href="/admin/orcamentos" className="flex min-h-14 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs font-bold text-[var(--primary-navy)] transition hover:border-[var(--secondary-cyan)] hover:bg-[var(--background-light)]">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--background-light)]"><Receipt aria-hidden="true" className="h-4 w-4" /></span> Criar Orçamento
              </Link>
              <Link href="/admin/loja" className="col-span-2 flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs font-bold text-[var(--primary-navy)] transition hover:border-[var(--secondary-cyan)] hover:bg-[var(--background-light)]">
                <PackagePlus aria-hidden="true" className="h-4 w-4" /> Produto / Stock
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Indicadores" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Link href="/admin/financas" className="group flex min-h-40 flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--secondary-cyan)] hover:shadow-md">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-[var(--background-light)] text-[var(--primary-navy)]"><TrendingUp aria-hidden="true" className="h-5 w-5" /></span>
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">Faturação (mês)</p>
            <p className="mt-1 tabular-nums text-3xl font-extrabold tracking-tight text-[var(--primary-navy)]">{metricasLoading ? '—' : metricByTitle('FATURAÇÃO (MÊS)')}</p>
            <p className="mt-1 text-xs font-semibold text-slate-600">Serviços concluídos e pagos</p>
          </div>
        </Link>
        <Link href="/admin/financas" className="group flex min-h-40 flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--secondary-cyan)] hover:shadow-md">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-[var(--background-light)] text-[var(--primary-navy)]"><Clock3 aria-hidden="true" className="h-5 w-5" /></span>
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">Valores pendentes</p>
            <p className="mt-1 tabular-nums text-3xl font-extrabold tracking-tight text-[var(--primary-navy)]">{metricasLoading ? '—' : metricByTitle('VALORES PENDENTES')}</p>
            <p className="mt-1 text-xs font-semibold text-slate-600">Ordens com pagamento pendente</p>
          </div>
        </Link>
        {operationalCards.map(({ icon: Icon, label, metric, href }) => (
          <Link key={label} href={href} className="group flex min-h-40 flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--secondary-cyan)] hover:shadow-md">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-[var(--background-light)] text-[var(--primary-navy)]"><Icon aria-hidden="true" className="h-5 w-5" /></span>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">{label}</p>
              <p className="mt-1 tabular-nums text-3xl font-extrabold tracking-tight text-[var(--primary-navy)]">{metricasLoading ? '—' : metricByTitle(metric)}</p>
            </div>
          </Link>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <section aria-labelledby="admin-today-heading" className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 shadow-sm sm:p-6 xl:col-span-7">
          <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Activity aria-hidden="true" className="h-5 w-5 text-[var(--primary-navy)]" />
                  <h2 id="admin-today-heading" className="text-base font-black text-[var(--primary-navy)]">Agenda de hoje</h2>
                </div>
                <p className="mt-1 text-xs text-slate-600"><span className="tabular-nums font-bold text-[var(--primary-navy)]">{totalHoje}</span> serviços planeados para hoje</p>
              </div>
              <Link href="/admin/servicos" className="shrink-0 text-xs font-black text-[var(--primary-navy)] transition hover:text-slate-600">
                Ver agenda <ArrowUpRight aria-hidden="true" className="ml-1 inline h-3 w-3" />
              </Link>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {[
                ['todos', 'Todas'],
                ['pending', 'Pendentes'],
                ['confirmed', 'Confirmadas'],
                ['en_route', 'A caminho'],
                ['in_progress', 'Em Execução'],
                ['completed', 'Concluídas'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFiltroEstadoHoje(key)}
                  aria-pressed={filtroEstadoHoje === key}
                  className={`min-h-9 shrink-0 rounded-full px-3 text-[11px] font-bold transition ${filtroEstadoHoje === key ? 'bg-[var(--primary-navy)] text-white' : 'bg-[var(--background-light)] text-slate-600 hover:bg-slate-200'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {intervencoesHoje.length === 0 ? (
            <div role="status" className="py-14 text-center text-sm font-medium text-slate-500">Nenhuma intervenção agendada para hoje.</div>
          ) : intervencoesFiltradas.length === 0 ? (
            <div role="status" className="py-14 text-center text-sm font-medium text-slate-500">Nenhum serviço encontrado com este filtro.</div>
          ) : (
            <div className="mt-5 space-y-3">
              {intervencoesFiltradas.map((intervencao, index) => (
                <div key={intervencao.id} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3 sm:grid-cols-[4rem_minmax(0,1fr)]">
                  <div className="relative pt-3 text-right">
                    <p className="tabular-nums text-sm font-extrabold text-[var(--primary-navy)]">
                      {new Date(intervencao.scheduled_date).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    {index < intervencoesFiltradas.length - 1 && <span aria-hidden="true" className="absolute right-[-19px] top-10 h-[calc(100%+0.75rem)] w-px bg-[var(--border-subtle)]" />}
                  </div>
                  <div className={`rounded-xl border border-[var(--border-subtle)] border-l-4 ${statusTone(intervencao.status)} bg-[var(--background-light)]/70 p-4 transition hover:bg-[var(--surface)] hover:shadow-sm`}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[var(--primary-navy)]">{intervencao.clients?.name || 'Cliente'}</p>
                        <p className="mt-1 truncate text-xs text-slate-600">{intervencao.service_type}</p>
                      </div>
                      <span className="shrink-0 rounded-lg bg-[var(--surface)] px-2.5 py-1 text-xs font-extrabold tabular-nums text-[var(--primary-navy)]">{formatarPreco(intervencao.total_amount)}</span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <AdminStatusBadge status={intervencao.status} label={statusLabel(intervencao.status)} />
                      {intervencao.worker_profiles?.display_name ? (
                        <span className="flex items-center gap-2 text-[11px] font-semibold text-slate-700">
                          <span className="grid h-7 w-7 place-items-center rounded-full bg-[var(--primary-navy)] text-[9px] font-bold text-white">{initials(intervencao.worker_profiles.display_name)}</span>
                          {intervencao.worker_profiles.display_name}
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-900">
                          <CircleAlert aria-hidden="true" className="h-3 w-3" /> Sem funcionário
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section aria-labelledby="admin-activity-heading" className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 shadow-sm sm:p-6 xl:col-span-5">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-5">
            <div>
              <div className="flex items-center gap-2">
                <Activity aria-hidden="true" className="h-5 w-5 text-[var(--primary-navy)]" />
                <h2 id="admin-activity-heading" className="text-base font-black text-[var(--primary-navy)]">Atividade recente</h2>
              </div>
              <p className="mt-1 text-xs text-slate-600">O que mudou no sistema</p>
            </div>
            <span className="rounded-full bg-[var(--background-light)] px-2.5 py-1 text-[10px] font-bold text-slate-600">RECENTE</span>
          </div>
          {ultimosRegistos.length === 0 ? (
            <div role="status" className="py-14 text-center text-sm font-medium text-slate-500">Sem registos recentes.</div>
          ) : (
            <div className="mt-2 divide-y divide-[var(--border-subtle)]">
              {ultimosRegistos.map((registo, index) => (
                <div key={`${registo.tipo}-${index}`} className="group flex items-start gap-3 py-4 transition hover:px-1">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--background-light)] text-[var(--primary-navy)]">
                    {registo.tipo === 'Cliente' ? <Users aria-hidden="true" className="h-4 w-4" /> : <Receipt aria-hidden="true" className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{registo.tipo}</p>
                    <p className="mt-1 truncate text-xs font-semibold text-[var(--primary-navy)]">{registo.descricao}</p>
                  </div>
                  <time className="shrink-0 tabular-nums text-[10px] font-medium text-slate-500">{new Date(registo.data).toLocaleDateString('pt-PT')}</time>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
