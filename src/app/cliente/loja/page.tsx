'use client'

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Image from "next/image";

export interface Product {
  id: string
  name: string
  description?: string
  category: string
  price: number
  stock_quantity: number
  is_available: boolean
  image_url?: string
}

export default function ClientStorePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [orderMessage, setOrderMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  useEffect(() => {
    fetchStoreData()
  }, [])

  async function fetchStoreData() {
    setLoading(true)
    const { data: prods } = await supabase
      .from('products')
      .select('id, name, description, category, price, stock_quantity, is_available, image_url')
      .eq('is_available', true)
      .gt('stock_quantity', 0)
      .order('name', { ascending: true })

    if (prods) setProducts(prods as Product[])
    setLoading(false)
  }

  async function handleOrderSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedProduct) return

    setSubmitting(true)
    setOrderMessage(null)
    try {
      const { error } = await supabase.rpc('criar_pedido_seguro', {
        p_product_id: selectedProduct.id,
        p_quantity: quantity,
      })

      if (error) {
        const rpcUnavailable = error.code === 'PGRST202' || error.code === '42883'
        const sessionExpired = error.code === '28000' || error.code === '42501'
        setOrderMessage({
          type: 'error',
          text: rpcUnavailable
            ? 'O pedido online estará disponível em breve.'
            : sessionExpired
              ? 'A sua sessão terminou. Inicie sessão novamente.'
              : 'Não foi possível criar o pedido. Confirme a quantidade e a disponibilidade do produto.',
        })
        return
      }

      setOrderMessage({
        type: 'success',
        text: 'Pedido submetido e pendente de confirmação.',
      })
      setSelectedProduct(null)
      setQuantity(1)
      await fetchStoreData()
    } catch {
      setOrderMessage({
        type: 'error',
        text: 'Não foi possível criar o pedido. Tente novamente.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-dvh overflow-x-hidden bg-[#F4F7FB] pb-8 text-[#0B192C] ">


      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
        <div className="mb-7 sm:mb-9">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-700">Loja do cliente</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0B192C] sm:text-3xl">Produtos profissionais</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Entrega na próxima limpeza — em breve.
          </p>
        </div>

        {orderMessage && !selectedProduct && (
          <p role={orderMessage.type === "error" ? "alert" : "status"} className={`mb-5 rounded-2xl border p-4 text-sm font-semibold ${orderMessage.type === "error" ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
            {orderMessage.text}
          </p>
        )}

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-20 text-center text-sm font-medium text-slate-400">A carregar produtos disponíveis...</div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-400 sm:p-12">
            De momento não existem produtos disponíveis para encomenda.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((prod) => (
              <div key={prod.id} className="group flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-cyan-200 hover:shadow-lg sm:p-5">
                <div>
                  <div className="relative mb-3 flex h-28 w-full items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 sm:mb-4 sm:h-40 sm:rounded-2xl">
                    {prod.image_url ? (
                      <Image src={prod.image_url} alt={prod.name} fill unoptimized sizes="(min-width: 1280px) 25vw, 50vw" className="object-cover" />
                    ) : (
                      <span className="text-4xl">🧴</span>
                    )}
                  </div>
                  <span className="inline-flex max-w-full truncate rounded-full bg-cyan-50 px-2 py-1 text-[9px] font-extrabold uppercase tracking-wider text-cyan-800 sm:px-2.5 sm:text-[10px]">
                    {prod.category}
                  </span>
                  <h3 className="mt-2 line-clamp-2 break-words text-sm font-bold text-[#0B192C] sm:text-base">{prod.name}</h3>
                  <p className="mt-1 hidden line-clamp-2 text-xs leading-5 text-slate-500 sm:block">{prod.description || 'Produto de limpeza profissional.'}</p>
                </div>

                <div className="mt-4 flex flex-col items-stretch justify-between gap-2 border-t border-slate-100 pt-3 sm:mt-6 sm:flex-row sm:items-center sm:pt-4">
                  <span className="text-base font-black text-[#0B192C] sm:text-lg">{Number(prod.price).toFixed(2)} €</span>
                  <button
                    onClick={() => {
                      setOrderMessage(null)
                      setSelectedProduct(prod)
                      setQuantity(1)
                    }}
                    className="min-h-11 rounded-2xl bg-[#0B192C] px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800 sm:px-4"
                  >
                    Encomendar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* MODAL CONFIRMAR ENCOMENDA */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-[#0B192C]">Confirmar Encomenda</h3>
              <button onClick={() => setSelectedProduct(null)} aria-label="Fechar" className="flex min-h-11 min-w-11 items-center justify-center rounded-2xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleOrderSubmit} className="space-y-4">
              {orderMessage && (
                <p role={orderMessage.type === "error" ? "alert" : "status"} className={`rounded-xl border p-3 text-xs font-semibold ${orderMessage.type === "error" ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
                  {orderMessage.text}
                </p>
              )}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <span className="text-xs font-bold text-[#0B192C] block">{selectedProduct.name}</span>
                <span className="text-xs text-slate-500 block mt-0.5">Preço Unitário: {Number(selectedProduct.price).toFixed(2)} €</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Quantidade</label>
                <input
                  type="number"
                  min="1"
                  max={Math.min(selectedProduct.stock_quantity, 100)}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.min(Math.min(selectedProduct.stock_quantity, 100), Math.max(1, parseInt(e.target.value) || 1)))}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-2xl outline-none focus:ring-2 focus:ring-[#00D4FF] bg-slate-50 text-sm font-bold"
                />
              </div>

              <div className="bg-white p-3 rounded-2xl border border-slate-200 flex justify-between items-center text-xs font-bold">
                <span className="text-slate-500">Total do pedido:</span>
                <span className="text-base text-[#00D4FF] bg-[#0B192C] px-3 py-1 rounded-lg">
                  {(Number(selectedProduct.price) * quantity).toFixed(2)} €
                </span>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-2xl font-bold text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-[#0B192C] hover:bg-slate-800 text-white rounded-2xl font-bold text-xs shadow-md transition"
                >
                  {submitting ? 'A submeter...' : 'Confirmar pedido'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  )
}
