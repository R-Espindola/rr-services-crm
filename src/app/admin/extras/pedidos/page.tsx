import Link from 'next/link'
import { getAdminSession } from '@/lib/admin-auth'
import AdminStatusBadge from '@/app/admin/AdminStatusBadge'

const PAGE_SIZE = 50
const currency = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' })
const dateTime = new Intl.DateTimeFormat('pt-PT', { dateStyle: 'medium', timeStyle: 'short' })

type ExtraOrder = {
  id: string
  client_id: string
  service_type: string
  scheduled_date: string
  status: string
  total_amount: number | string | null
}

type ClientName = { id: string; name: string | null }

export default async function ExtraRequestsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const session = await getAdminSession()
  if (!session.success) {
    return <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">{session.error}</p>
  }

  const params = await searchParams
  const requestedPage = Number(params.page)
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 0
  const from = page * PAGE_SIZE
  const to = from + PAGE_SIZE - 1
  const { data: orders, error, count } = await session.supabase
    .from('orders')
    .select('id, client_id, service_type, scheduled_date, status, total_amount', { count: 'exact' })
    .like('service_type', 'Extra:%')
    .eq('status', 'pending')
    .order('scheduled_date', { ascending: true })
    .order('id', { ascending: true })
    .range(from, to)

  if (error) {
    console.error('Erro ao carregar pedidos pendentes de extras:', error.message)
    return (
      <main className="space-y-5">
        <PageHeader />
        <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">
          Não foi possível carregar pedidos pendentes de extras.
        </p>
      </main>
    )
  }

  const rows = (orders ?? []) as ExtraOrder[]
  const clientIds = [...new Set(rows.map((order) => order.client_id))]
  const clientsResult = clientIds.length
    ? await session.supabase.from('clients').select('id, name').in('id', clientIds)
    : { data: [], error: null }

  if (clientsResult.error) {
    console.error('Erro ao carregar nomes de clientes dos pedidos de extras:', clientsResult.error.message)
  }
  const clients = new Map(((clientsResult.data ?? []) as ClientName[]).map((client) => [client.id, client.name]))
  const hasNextPage = count !== null && to + 1 < count

  return (
    <main className="space-y-5">
      <PageHeader />
      {clientsResult.error && (
        <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">
          Não foi possível carregar os nomes dos clientes associados aos pedidos.
        </p>
      )}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-4 sm:px-6">
          <h2 className="font-bold text-[#0B192C]">Fila de leitura</h2>
          <p className="text-sm text-slate-500">{count ?? '—'} pedidos pendentes</p>
        </div>
        {rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">Não existem pedidos pendentes de extras.</p>
        ) : (
          <div className="overflow-x-auto">
            <table data-admin-mobile-cards aria-label="Pedidos pendentes de extras" className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-4 py-3 sm:px-6">Cliente</th>
                  <th scope="col" className="px-4 py-3">Serviço</th>
                  <th scope="col" className="px-4 py-3">Data</th>
                  <th scope="col" className="px-4 py-3">Estado</th>
                  <th scope="col" className="px-4 py-3">Valor</th>
                  <th scope="col" className="px-4 py-3">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((order) => (
                  <tr key={order.id}>
                    <td data-label="Cliente" className="px-4 py-4 font-semibold text-slate-800 sm:px-6">
                      {clientsResult.error ? '—' : clients.get(order.client_id) || '—'}
                    </td>
                    <td data-label="Serviço" className="px-4 py-4 text-slate-700">{order.service_type.replace(/^Extra:\s*/i, '') || '—'}</td>
                    <td data-label="Data" className="px-4 py-4 text-slate-600">
                      {!Number.isNaN(new Date(order.scheduled_date).getTime()) ? dateTime.format(new Date(order.scheduled_date)) : '—'}
                    </td>
                    <td data-label="Estado" className="px-4 py-4 text-slate-700"><AdminStatusBadge status={order.status} label={order.status === 'pending' ? 'Pendente' : order.status || '—'} /></td>
                    <td data-label="Valor" className="px-4 py-4 tabular-nums font-bold text-[#0B192C]">{order.total_amount == null ? '—' : currency.format(Number(order.total_amount))}</td>
                    <td data-label="Ação" className="px-4 py-4 text-xs font-semibold text-slate-500">Ação em breve</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <nav aria-label="Paginação dos pedidos de extras" className="flex justify-between gap-3">
        {page === 0
          ? <span aria-disabled="true" className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-400">Anterior</span>
          : <Link href={`/admin/extras/pedidos?page=${page - 1}`} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50">Anterior</Link>}
        {!hasNextPage
          ? <span aria-disabled="true" className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-400">Seguinte</span>
          : <Link href={`/admin/extras/pedidos?page=${page + 1}`} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50">Seguinte</Link>}
      </nav>
    </main>
  )
}

function PageHeader() {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-700">Extras</p>
        <h1 className="mt-1 text-2xl font-black text-[#0B192C]">Pedidos pendentes</h1>
        <p className="mt-1 text-sm text-slate-600">Consulta de ordens existentes com serviço identificado como extra. Não é possível aprovar ou recusar nesta fase.</p>
      </div>
      <Link href="/admin/extras" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 hover:bg-slate-50">
        Voltar aos extras
      </Link>
    </header>
  )
}
