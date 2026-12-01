import Link from 'next/link'
import { getAdminSession } from '@/lib/admin-auth'
import AdminStatusBadge from '@/app/admin/AdminStatusBadge'

const PAGE_SIZE = 50
const currency = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' })
const dateTime = new Intl.DateTimeFormat('pt-PT', { dateStyle: 'medium', timeStyle: 'short' })
const statusLabels: Record<string, string> = {
  pending: 'Pendente',
  confirmed: 'Confirmado',
  delivered: 'Entregue',
  cancelled: 'Cancelado',
}

type StoreOrder = {
  id: string
  client_id: string
  product_name: string
  quantity: number
  unit_price: number | string
  total_price: number | string
  status: string
  created_at: string
}

type ClientName = { id: string; name: string | null }

function PageLink({ page, label, disabled }: { page: number; label: string; disabled: boolean }) {
  return disabled
    ? <span aria-disabled="true" className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-400">{label}</span>
    : <Link href={`/admin/loja/pedidos?page=${page}`} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50">{label}</Link>
}

export default async function StoreOrdersPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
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
    .from('product_orders')
    .select('id, client_id, product_name, quantity, unit_price, total_price, status, created_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .order('id', { ascending: true })
    .range(from, to)

  if (error) {
    console.error('Erro ao carregar pedidos de loja:', error.message)
    return (
      <main className="space-y-5">
        <PageHeader />
        <p role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-950">
          Não foi possível carregar os pedidos da loja. A estrutura e as permissões efetivas da tabela requerem validação de segurança.
        </p>
      </main>
    )
  }

  const rows = (orders ?? []) as StoreOrder[]
  const clientIds = [...new Set(rows.map((order) => order.client_id))]
  const clientsResult = clientIds.length
    ? await session.supabase.from('clients').select('id, name').in('id', clientIds)
    : { data: [], error: null }

  if (clientsResult.error) {
    console.error('Erro ao carregar nomes de clientes dos pedidos de loja:', clientsResult.error.message)
  }
  const clients = new Map(((clientsResult.data ?? []) as ClientName[]).map((client) => [client.id, client.name]))
  const total = count ?? null
  const hasNextPage = total !== null && to + 1 < total

  return (
    <main className="space-y-5">
      <PageHeader />
      {clientsResult.error && (
        <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">
          Não foi possível carregar os nomes dos clientes associados aos pedidos.
        </p>
      )}
      <section aria-label="Pedidos registados" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-4 sm:px-6">
          <h2 className="font-bold text-[#0B192C]">Pedidos registados</h2>
          <p className="text-sm text-slate-500">{total === null ? 'Total indisponível' : `${total} ${total === 1 ? 'pedido' : 'pedidos'}`}</p>
        </div>
        {rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">Não existem pedidos de loja para apresentar.</p>
        ) : (
          <div className="overflow-x-auto">
            <table data-admin-mobile-cards aria-label="Pedidos registados da loja" className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-4 py-3 sm:px-6">Cliente</th>
                  <th scope="col" className="px-4 py-3">Produto</th>
                  <th scope="col" className="px-4 py-3">Quantidade</th>
                  <th scope="col" className="px-4 py-3">Preço unitário</th>
                  <th scope="col" className="px-4 py-3">Total</th>
                  <th scope="col" className="px-4 py-3">Estado</th>
                  <th scope="col" className="px-4 py-3">Data</th>
                  <th scope="col" className="px-4 py-3">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((order) => (
                  <tr key={order.id}>
                    <td data-label="Cliente" className="px-4 py-4 font-semibold text-slate-800 sm:px-6">
                      {clientsResult.error ? '—' : clients.get(order.client_id) || '—'}
                    </td>
                    <td data-label="Produto" className="px-4 py-4 text-slate-700">{order.product_name || '—'}</td>
                    <td data-label="Quantidade" className="px-4 py-4 tabular-nums text-slate-700">{order.quantity ?? '—'}</td>
                    <td data-label="Preço unitário" className="px-4 py-4 tabular-nums text-slate-700">{order.unit_price == null ? '—' : currency.format(Number(order.unit_price))}</td>
                    <td data-label="Total" className="px-4 py-4 tabular-nums font-bold text-[#0B192C]">{order.total_price == null ? '—' : currency.format(Number(order.total_price))}</td>
                    <td data-label="Estado" className="px-4 py-4 text-slate-700"><AdminStatusBadge status={order.status} label={statusLabels[order.status] ?? order.status ?? '—'} /></td>
                    <td data-label="Data" className="px-4 py-4 text-slate-600">
                      {order.created_at && !Number.isNaN(new Date(order.created_at).getTime()) ? dateTime.format(new Date(order.created_at)) : '—'}
                    </td>
                    <td data-label="Ação" className="px-4 py-4 text-xs font-semibold text-slate-500">Ação em breve</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <nav aria-label="Paginação dos pedidos" className="flex justify-between gap-3">
        <PageLink page={page - 1} label="Anterior" disabled={page === 0} />
        <PageLink page={page + 1} label="Seguinte" disabled={!hasNextPage} />
      </nav>
    </main>
  )
}

function PageHeader() {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-700">Loja</p>
        <h1 className="mt-1 text-2xl font-black text-[#0B192C]">Pedidos da loja</h1>
        <p className="mt-1 text-sm text-slate-600">Consulta de pedidos existentes. As ações de gestão estão indisponíveis nesta fase.</p>
      </div>
      <Link href="/admin/loja" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 hover:bg-slate-50">
        Voltar à loja
      </Link>
    </header>
  )
}
