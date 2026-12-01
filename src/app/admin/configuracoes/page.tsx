import { ShieldAlert } from 'lucide-react'

export default function BusinessContextPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6">
      <header>
        <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-600">Configurações</p>
        <h1 className="mt-1 text-2xl font-black text-[#0B192C]">Contexto do Negócio</h1>
      </header>

      <section role="status" className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950">
        <div className="flex items-start gap-3">
          <ShieldAlert aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <h2 className="font-bold">Requer validação de segurança</h2>
            <p className="mt-1 text-sm leading-6">
              A leitura e edição do contexto do negócio estão indisponíveis até serem confirmadas
              as políticas RLS e os privilégios SQL desta tabela.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
