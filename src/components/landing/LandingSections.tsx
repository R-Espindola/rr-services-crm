import Link from "next/link";
import {
  ArrowRight,
  Bath,
  Bed,
  Boxes,
  Check,
  ChefHat,
  Clock3,
  Flame,
  HardHat,
  Heart,
  House,
  MapPin,
  Package,
  PanelsTopLeft,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Sun,
  Truck,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import {
  HOW_IT_WORKS,
  LANDING_EXTRAS,
  LANDING_FAQS,
  LANDING_PLANS,
  SERVICE_AREAS,
  STORE_CATEGORIES,
} from "@/lib/landing-data";
import { CleaningEstimator } from "./CleaningEstimator";
import { LeadForm } from "./LeadForm";
import { PlanSelectionButton } from "./PlanSelectionButton";

const extraIcons: Record<(typeof LANDING_EXTRAS)[number]["icon"], LucideIcon> = {
  oven: Flame,
  fridge: Snowflake,
  linen: Bed,
  windows: PanelsTopLeft,
  iron: Shirt,
  balcony: Sun,
  storage: Boxes,
  deep: Sparkles,
  "post-build": HardHat,
  moving: Truck,
};

const storeIcons: Record<(typeof STORE_CATEGORIES)[number]["icon"], LucideIcon> = {
  sparkles: Sparkles,
  cooking: ChefHat,
  bath: Bath,
  boxes: Boxes,
  package: Package,
  heart: Heart,
};

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount);

const sectionHeading = "text-3xl font-black tracking-tight text-[#0B192C] sm:text-4xl";
const sectionEyebrow = "text-xs font-extrabold uppercase tracking-[0.15em] text-sky-800";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#F5F7FA]">
      <div className="pointer-events-none absolute -right-36 -top-32 h-[28rem] w-[28rem] rounded-full bg-cyan-100/70 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:px-8 lg:py-16">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0B192C] shadow-sm">
            <UsersRound className="h-4 w-4 text-sky-800" aria-hidden="true" />
            Equipa de 2 pessoas · Barreiro, Setúbal e Margem Sul
          </p>
          <h1 className="mt-6 max-w-xl text-4xl font-black leading-[1.05] tracking-[-0.045em] text-[#0B192C] sm:text-5xl lg:text-[3.6rem]">
            A sua casa impecável, com uma equipa de confiança.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
            Limpezas residenciais recorrentes e pontuais, com equipa de 2 pessoas, produtos incluídos e Portal do Cliente para gerir tudo online.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/cliente"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#00D4FF] px-5 py-3 text-sm font-extrabold text-[#0B192C] shadow-sm transition hover:-translate-y-0.5 hover:bg-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B192C]"
            >
              Marcar agora <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="#planos"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-[#0B192C] transition hover:border-cyan-500 hover:bg-cyan-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B192C]"
            >
              Ver planos
            </a>
          </div>

          <ul className="mt-7 grid gap-3 text-sm font-semibold text-slate-700 sm:grid-cols-2">
            {[
              "Sem fidelização obrigatória",
              "Produtos e equipamento incluídos",
              "Confirmação e gestão online",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-sky-800" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <CleaningEstimator />
      </div>
    </section>
  );
}

export function TrustBar() {
  const items = [
    {
      icon: UsersRound,
      title: "Equipa de 2 pessoas",
      description: "Mais rapidez, cobertura e consistência durante a visita.",
    },
    {
      icon: House,
      title: "Portal do Cliente",
      description: "Agendamentos, extras, pagamentos e histórico num só lugar.",
    },
    {
      icon: ShoppingBag,
      title: "Loja do Portal do Cliente",
      description: "Entrega na próxima limpeza, sujeita a disponibilidade.",
    },
  ];

  return (
    <section className="border-y border-slate-200 bg-white" aria-label="Vantagens do serviço">
      <div className="mx-auto grid max-w-7xl gap-3 px-4 py-6 sm:grid-cols-3 sm:px-6 lg:px-8">
        {items.map(({ icon: Icon, title, description }) => (
          <article key={title} className="flex items-start gap-3 rounded-2xl p-3 sm:p-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cyan-50 text-sky-800">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-[#0B192C]">{title}</h2>
              <p className="mt-1 text-xs leading-5 text-slate-600">{description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section id="como-funciona" className="scroll-mt-24 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className={sectionEyebrow}>Simples e acompanhado</p>
          <h2 className={`mt-2 ${sectionHeading}`}>Como funciona</h2>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {HOW_IT_WORKS.map((step, index) => (
            <article key={step.title} className="rounded-2xl border border-slate-200 bg-[#F5F7FA] p-5 sm:p-6">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#00D4FF] text-sm font-black text-[#0B192C]">
                {index + 1}
              </span>
              <h3 className="mt-5 text-base font-extrabold text-[#0B192C]">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{step.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Plans() {
  return (
    <section id="planos" className="scroll-mt-24 bg-[#F5F7FA] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className={sectionEyebrow}>Planos de manutenção</p>
          <h2 className={`mt-2 ${sectionHeading}`}>Planos simples, com equipa de 2 pessoas</h2>
          <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base">
            Escolha o tempo que melhor se adapta à sua casa. Os planos incluem produtos, equipamento e deslocação na zona de atuação.
          </p>
        </div>

        <div className="mt-9 grid items-stretch gap-5 lg:grid-cols-3">
          {LANDING_PLANS.map((plan) => (
            <article
              key={plan.name}
              className={`relative flex h-full flex-col rounded-3xl border p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg sm:p-7 ${
                plan.recommended
                  ? "border-cyan-500 bg-cyan-50 shadow-cyan-900/10"
                  : "border-slate-200 bg-white"
              }`}
            >
              {plan.recommended && (
                <span className="absolute right-5 top-5 rounded-full bg-[#00D4FF] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#0B192C]">
                  Recomendado
                </span>
              )}
              <p className={sectionEyebrow}>{plan.name}</p>
              <p className="mt-3 flex items-center gap-2 text-sm font-bold text-slate-600">
                <Clock3 className="h-4 w-4 text-sky-800" aria-hidden="true" />
                Tempo total: {plan.hours} horas · equipa de 2 pessoas
              </p>
              <p className="mt-5 text-4xl font-black tracking-tight text-[#0B192C] tabular-nums">
                {formatPrice(plan.price)}
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-600">Preço por visita</p>
              <p className="mt-2 min-h-10 text-sm leading-5 text-slate-600">{plan.audience}</p>
              <ul className="mt-5 flex-1 space-y-3 border-t border-slate-200 pt-5">
                {plan.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm leading-5 text-slate-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-sky-800" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <PlanSelectionButton plan={plan.name} highlighted={plan.recommended} />
            </article>
          ))}
        </div>
        <p className="mx-auto mt-5 max-w-4xl text-center text-xs leading-5 text-slate-600">
          Preços para limpezas de manutenção. Limpezas profundas, mudanças, pós-obras e serviços fora da zona de atuação são objeto de orçamento personalizado.
        </p>
      </div>
    </section>
  );
}

export function Extras() {
  return (
    <section id="extras" className="scroll-mt-24 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className={sectionEyebrow}>Serviços adicionais</p>
            <h2 className={`mt-2 ${sectionHeading}`}>Personalize a sua limpeza</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              Adicione extras diretamente no Portal do Cliente, antes da próxima visita.
            </p>
          </div>
          <Link href="/cliente" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-sky-900 underline decoration-cyan-500 underline-offset-4 hover:text-[#0B192C]">
            Pedir no portal <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {LANDING_EXTRAS.map((extra) => {
            const Icon = extraIcons[extra.icon];
            return (
              <article key={extra.id} className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-cyan-300 hover:shadow-md">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-50 text-sky-800">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-sm font-extrabold text-[#0B192C]">{extra.title}</h3>
                <p className="mt-1 flex-1 text-xs leading-5 text-slate-600">{extra.description}</p>
                <p className="mt-4 border-t border-slate-100 pt-3 text-sm font-black tabular-nums text-[#0B192C]">
                  {extra.priceLabel}
                </p>
                <Link
                  href="/cliente"
                  className="mt-3 inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-300 px-3 text-xs font-bold text-[#0B192C] transition hover:border-cyan-500 hover:bg-cyan-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B192C]"
                >
                  Pedir no portal
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Store() {
  return (
    <section id="loja" className="scroll-mt-24 border-y border-slate-200 bg-[#F5F7FA] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <p className={sectionEyebrow}>Loja do Portal do Cliente</p>
            <h2 className={`mt-2 ${sectionHeading}`}>Produtos para casa, disponíveis no portal</h2>
            <p className="mt-4 text-sm leading-6 text-slate-600">
              Escolha produtos de limpeza e organização no portal. Entrega na próxima limpeza, sujeita a disponibilidade.
            </p>
            <Link
              href="/cliente/loja"
              className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0B192C] px-4 text-sm font-bold text-white transition hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B192C]"
            >
              Ver produtos <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {STORE_CATEGORIES.map((category) => {
              const Icon = storeIcons[category.icon];
              return (
                <Link
                  key={category.title}
                  href="/cliente/loja"
                  className="group flex min-h-28 items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-cyan-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B192C]"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cyan-50 text-sky-800">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-extrabold text-[#0B192C]">{category.title}</span>
                    <span className="mt-1 block text-xs leading-5 text-slate-600">{category.description}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ServiceArea() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-[#F5F7FA] p-6 sm:p-9">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cyan-50 text-sky-800">
              <MapPin className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className={sectionEyebrow}>Onde trabalhamos</p>
              <h2 className={`mt-2 ${sectionHeading}`}>Ao seu serviço na Margem Sul e arredores</h2>
            </div>
          </div>
          <ul className="mt-6 flex flex-wrap gap-2.5" aria-label="Zonas de atuação">
            {SERVICE_AREAS.map((area) => (
              <li key={area} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-[#0B192C]">
                {area}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-slate-600">
            Para outras zonas, contacte-nos para confirmar disponibilidade e deslocação.
          </p>
        </div>
      </div>
    </section>
  );
}

export function QuoteRequest() {
  return (
    <section id="orcamento" className="scroll-mt-24 bg-[#F5F7FA] py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:px-8">
        <div className="max-w-xl">
          <p className={sectionEyebrow}>Pedido de orçamento</p>
          <h2 className={`mt-2 ${sectionHeading}`}>Precisa de um serviço personalizado?</h2>
          <p className="mt-4 text-sm leading-6 text-slate-600">
            Envie os detalhes do espaço e do serviço pretendido. A R&amp;R Services analisará o pedido e confirmará uma proposta.
          </p>
          <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-slate-600">
            <ShieldCheck className="h-4 w-4 text-sky-800" aria-hidden="true" />
            Os dados são usados para responder a este pedido.
          </div>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <LeadForm />
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-24 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className={sectionEyebrow}>Dúvidas comuns</p>
          <h2 className={`mt-2 ${sectionHeading}`}>Perguntas frequentes</h2>
        </div>
        <div className="mt-8 divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white px-5 sm:px-7">
          {LANDING_FAQS.map((faq) => (
            <details key={faq.question} className="group py-5">
              <summary className="cursor-pointer list-none text-sm font-extrabold text-[#0B192C] focus-visible:rounded-sm">
                <span className="flex items-center justify-between gap-4">
                  {faq.question}
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-cyan-50 text-lg font-medium text-sky-800 transition group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </span>
              </summary>
              <p className="mt-3 pr-8 text-sm leading-6 text-slate-600">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="bg-[#F5F7FA] px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-7xl rounded-3xl bg-[#0B192C] px-6 py-10 text-white sm:px-10 sm:py-12 lg:flex lg:items-center lg:justify-between lg:gap-8">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-cyan-200">
            R&amp;R Services
          </p>
          <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
            Marque a sua próxima limpeza em minutos.
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-200">
            Equipa de 2 pessoas, produtos incluídos e Portal do Cliente para gerir tudo online.
          </p>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
          <Link href="/cliente" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#00D4FF] px-5 text-sm font-extrabold text-[#0B192C] transition hover:bg-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            Marcar agora <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link href="/login" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/40 px-5 text-sm font-bold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            Entrar na área de cliente
          </Link>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-600">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <p className="text-lg font-black text-[#0B192C]">R&amp;R Services</p>
          <p className="mt-2 text-xs leading-5">Limpezas residenciais na Margem Sul e arredores.</p>
          <p className="mt-3 text-[11px] leading-5">Preços em euros. IVA aplicável quando aplicável.</p>
        </div>

        <div>
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0B192C]">Explorar</h2>
          <nav className="mt-3 flex flex-col items-start gap-2 text-xs" aria-label="Links de serviços">
            <a href="#como-funciona" className="hover:text-sky-800">Serviços</a>
            <a href="#planos" className="hover:text-sky-800">Planos</a>
            <a href="#extras" className="hover:text-sky-800">Extras</a>
            <a href="#loja" className="hover:text-sky-800">Loja</a>
            <a href="#faq" className="hover:text-sky-800">FAQ</a>
          </nav>
        </div>

        <div>
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0B192C]">Área de cliente</h2>
          <nav className="mt-3 flex flex-col items-start gap-2 text-xs" aria-label="Acesso ao cliente">
            <Link href="/login" className="hover:text-sky-800">Área de Cliente</Link>
            <Link href="/cliente" className="hover:text-sky-800">Portal do Cliente</Link>
            <Link href="/cliente/loja" className="hover:text-sky-800">Loja</Link>
          </nav>
        </div>

        <div>
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0B192C]">Contacto e informação</h2>
          <div className="mt-3 flex flex-col items-start gap-2 text-xs">
            <a href="tel:+351969177571" className="hover:text-sky-800">+351 969 177 571</a>
            <a href="https://wa.me/351969177571" target="_blank" rel="noreferrer" className="hover:text-sky-800">WhatsApp</a>
            <a href="mailto:rrservices.pt@gmail.com" className="hover:text-sky-800">rrservices.pt@gmail.com</a>
            <Link href="/privacidade" className="hover:text-sky-800">Política de Privacidade</Link>
            <Link href="/termos" className="hover:text-sky-800">Termos e Condições</Link>
            <a href="https://www.livroreclamacoes.pt/" target="_blank" rel="noreferrer" className="hover:text-sky-800">Livro de Reclamações</a>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-100 px-4 py-4 text-center text-[11px] text-slate-500">
        © {new Date().getFullYear()} R&amp;R Services
      </div>
    </footer>
  );
}
