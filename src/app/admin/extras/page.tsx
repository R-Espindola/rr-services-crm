'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export interface ExtraService {
  id: string
  name: string
  description: string
  price: number
  price_type: 'fixed' | 'per_unit' | 'quote'
  category: string
  is_available: boolean
  image_url?: string
  included_features?: string
}

export default function ExtrasCatalogPage() {
  const [services, setServices] = useState<ExtraService[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingService, setEditingService] = useState<ExtraService | null>(null)

  // Campos do formulário
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [priceType, setPriceType] = useState<'fixed' | 'per_unit' | 'quote'>('fixed')
  const [category, setCategory] = useState('Cozinha')
  const [imageUrl, setImageUrl] = useState('')
  const [includedFeatures, setIncludedFeatures] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchCatalog()
  }, [])

  async function fetchCatalog() {
    setLoading(true)
    const { data, error } = await supabase
      .from('services_catalog')
      .select('*')
      .order('category', { ascending: true })

    if (!error && data) {
      setServices(data as ExtraService[])
    }
    setLoading(false)
  }

  function handleOpenCreate() {
    setEditingService(null)
    setName('')
    setDescription('')
    setPrice('')
    setPriceType('fixed')
    setCategory('Cozinha')
    setImageUrl('')
    setIncludedFeatures('Execução profissional do serviço\nGarantia de qualidade R&R Services')
    setShowModal(true)
  }

  function handleOpenEdit(item: ExtraService) {
    setEditingService(item)
    setName(item.name || '')
    setDescription(item.description || '')
    setPrice(String(item.price || ''))
    setPriceType(item.price_type || 'fixed')
    setCategory(item.category || 'Cozinha')
    setImageUrl(item.image_url || '')
    setIncludedFeatures(item.included_features || '')
    setShowModal(true)
  }

  function closeModal() {
    setShowModal(false)
    setEditingService(null)
    setName('')
    setDescription('')
    setPrice('')
    setPriceType('fixed')
    setCategory('Cozinha')
    setImageUrl('')
    setIncludedFeatures('')
  }

  async function handleSaveService(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)

    const payload = {
      name,
      description,
      price: priceType === 'quote' ? 0 : parseFloat(price) || 0,
      price_type: priceType,
      category,
      image_url: imageUrl.trim() || null,
      included_features: includedFeatures.trim() || null,
      is_available: editingService ? editingService.is_available : true,
    }

    if (editingService) {
      const { error } = await supabase
        .from('services_catalog')
        .update(payload)
        .eq('id', editingService.id)

      if (error) {
        alert('Erro ao atualizar serviço extra: ' + error.message)
      } else {
        closeModal()
        fetchCatalog()
      }
    } else {
      const { error } = await supabase.from('services_catalog').insert([payload])

      if (error) {
        alert('Erro ao guardar serviço extra: ' + error.message)
      } else {
        closeModal()
        fetchCatalog()
      }
    }

    setSubmitting(false)
  }

  async function toggleAvailability(id: string, currentStatus: boolean) {
    const { error } = await supabase
      .from('services_catalog')
      .update({ is_available: !currentStatus })
      .eq('id', id)

    if (error) {
      alert('Erro ao alterar disponibilidade: ' + error.message)
    } else {
      setServices(prev =>
        prev.map(item => (item.id === id ? { ...item, is_available: !currentStatus } : item))
      )
    }
  }

  async function handleDeleteService(id: string, serviceName: string) {
    if (!confirm(`Tem a certeza de que pretende eliminar o serviço extra "${serviceName}"?`)) {
      return
    }

    const { error } = await supabase
      .from('services_catalog')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Erro ao eliminar serviço extra: ' + error.message)
    } else {
      setServices(prev => prev.filter(item => item.id !== id))
    }
  }

  return (
    <main className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-slate-50 text-[#0B192C] p-4 sm:p-6 md:p-8">
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C]">Catálogo de Serviços Extra</h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">
            Gira os serviços adicionais disponíveis para orçamento e encomenda dos clientes.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Link href="/admin/extras/pedidos" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 hover:bg-slate-50">
            Pedidos de extras
          </Link>
          <button
            onClick={handleOpenCreate}
            className="bg-[#0B192C] text-white hover:bg-slate-800 font-bold px-6 py-3.5 sm:py-3 rounded-xl shadow transition cursor-pointer flex items-center justify-center gap-2 text-xs sm:text-sm text-center"
          >
            <span>+ Adicionar Novo Serviço Extra</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400 text-sm">A carregar catálogo...</div>
      ) : services.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-slate-200 shadow-sm">
          <p className="text-slate-600 font-bold text-base">Ainda não existem serviços extra no catálogo.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {services.map((item) => (
            <div
              key={item.id}
              className={`bg-white rounded-3xl border overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between ${
                !item.is_available ? 'opacity-75 border-slate-300 bg-slate-50/50' : 'border-slate-200'
              }`}
            >
              <div className="relative h-40 bg-slate-100 overflow-hidden">
                <Image
                  src={item.image_url || "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=700&q=85"}
                  alt={item.name}
                  fill
                  unoptimized
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
                <span className="absolute top-3 left-3 bg-[#0B192C]/80 backdrop-blur-xs text-[10px] font-black text-white px-2.5 py-1 rounded-md uppercase">
                  {item.category}
                </span>
              </div>

              <div className="p-5 sm:p-6">
                <div className="flex justify-between items-start mb-3 gap-2">
                  <button
                    onClick={() => toggleAvailability(item.id, item.is_available)}
                    className={`text-[11px] px-3 py-1 rounded-full font-bold transition cursor-pointer flex items-center gap-1 ${
                      item.is_available
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    <span>{item.is_available ? '🟢 Disponível' : '🔒 Indisponível'}</span>
                  </button>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-[#0B192C] mb-2">{item.name}</h3>
                <p className="text-slate-600 text-xs sm:text-sm mb-4 line-clamp-2">{item.description || 'Sem descrição.'}</p>
              </div>

              <div className="px-5 sm:px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col gap-3">
                <div className="flex justify-between items-center text-xs sm:text-sm">
                  <span className="text-slate-500 font-medium">
                    {item.price_type === 'quote' ? 'Sob Orçamento' : item.price_type === 'per_unit' ? 'Por Unidade' : 'Preço Fixo'}
                  </span>
                  <span className="font-extrabold text-[#0B192C] text-base sm:text-lg">
                    {item.price_type === 'quote' ? 'Sob Consulta' : `${Number(item.price).toFixed(2)} €`}
                  </span>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-200/60">
                  <button
                    onClick={() => handleOpenEdit(item)}
                    className="bg-white hover:bg-slate-100 text-slate-700 font-semibold px-3 py-1.5 rounded-lg border border-slate-200 text-xs transition cursor-pointer"
                  >
                    ✏️ Editar
                  </button>

                  <button
                    onClick={() => handleDeleteService(item.id, item.name)}
                    className="bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer border border-rose-200"
                  >
                    🗑️ Eliminar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL CRIAR / EDITAR */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 my-auto max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg sm:text-xl font-extrabold text-[#0B192C]">
                {editingService ? 'Editar Serviço Extra' : 'Novo Serviço Extra'}
              </h2>
              <button onClick={closeModal} className="text-slate-400 font-bold p-2 cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSaveService} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Nome do Serviço *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Limpeza de Forno"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#00D4FF] bg-slate-50 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Categoria</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#00D4FF] bg-slate-50 font-medium"
                >
                  <option value="Cozinha">Cozinha</option>
                  <option value="Higienização & Estofos">Higienização & Estofos</option>
                  <option value="Vidros & Estores">Vidros & Estores</option>
                  <option value="Tratamento de Roupa">Tratamento de Roupa</option>
                  <option value="Geral">Geral</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Tipo de Preço</label>
                <select
                  value={priceType}
                  onChange={(e) => setPriceType(e.target.value as ExtraService['price_type'])}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#00D4FF] bg-slate-50 font-medium"
                >
                  <option value="fixed">Preço Fixo</option>
                  <option value="per_unit">Por Unidade / Dimensão</option>
                  <option value="quote">Sujeito a Orçamento</option>
                </select>
              </div>

              {priceType !== 'quote' && (
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Valor (€) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="Ex: 25.00"
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#00D4FF] bg-slate-50 font-medium"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">URL da Imagem</label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://exemplo.com/imagem.jpg"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#00D4FF] bg-slate-50 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">O que está incluído? (Um por linha)</label>
                <textarea
                  value={includedFeatures}
                  onChange={(e) => setIncludedFeatures(e.target.value)}
                  placeholder="Ex: Desengorduramento profundo
Limpeza do vidro interior
Garantia R&R"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#00D4FF] h-24 bg-slate-50 font-medium resize-none"
                />
                <p className="text-[10px] text-slate-400 mt-1">Cada linha aparecerá com um visto (✓) no portal do cliente.</p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Descrição</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ex: Remoção profunda de gordura..."
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#00D4FF] h-20 bg-slate-50 font-medium resize-none"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full sm:w-auto px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition text-center cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-6 py-2.5 bg-[#0B192C] text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition disabled:opacity-50 text-center shadow cursor-pointer"
                >
                  {submitting ? 'A guardar...' : editingService ? 'Guardar Alterações' : 'Criar Serviço'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  )
}
