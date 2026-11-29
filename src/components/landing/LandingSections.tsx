import Link from "next/link";
import {
  CheckCircle2,
  ClipboardCheck,
  FileText,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Users2,
} from "lucide-react";
import {
  HOW_IT_WORKS,
  LANDING_EXTRAS,
  LANDING_FAQS,
  LANDING_PLAN_NOTE,
  LANDING_PLANS,
  ONE_OFF_SERVICES,
  TESTIMONIALS,
  TRUST_FLAGS,
} from "@/lib/landing-data";
import { LeadForm } from "./LeadForm";
import { PlanSelectionButton } from "./PlanSelectionButton";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-white/[0.06] bg-[linear-gradient(125deg,#071321_0%,#0a1b30_55%,#0b2136_100%)] py-14 text-white md:py-20 lg:py-24">
      <div className="pointer-events-none absolute -right-32 -top-44 h-[32rem] w-[32rem] rounded-full bg-cyan-400/[0.07] blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="max-w-3xl space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.035] px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-200 sm:text-[11px]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00D4FF]" />
            Limpeza premium por subscrição · Setúbal, Lisboa e Margem Sul
          </div>
          <h1 className="max-w-xl text-[2.5rem] font-bold leading-[1.06] tracking-[-0.045em] sm:text-[2.9rem] md:text-5xl lg:text-[3.65rem]">
            A sua casa impecável, mesmo quando não está lá.
          </h1>
          <p className="max-w-xl text-[15px] leading-7 text-slate-300/90 md:text-base">
            Atendimento pessoal, contrato claro, total discrição e horários que acompanham os seus voos e reuniões.
          </p>
          <div className="space-y-2.5 pt-1 text-xs font-medium text-slate-300/90">
            {[
              "Sempre os mesmos dois profissionais",
              "Confirmação por mensagem após cada visita",
              "Reagendamento flexível {{PREENCHER: condições da Visita Flex}}",
            ].map((benefit) => (
              <p key={benefit} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00D4FF]" />
                {benefit}
              </p>
            ))}
          </div>
          <p className="text-sm font-semibold text-slate-300">Resposta no próprio dia útil.</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a href="#orcamento" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#00D4FF] px-5 py-3 text-sm font-black text-[#061121] shadow-lg shadow-cyan-500/15 transition hover:-translate-y-0.5 hover:bg-cyan-300">
              Pedir proposta
            </a>
            <a href="#planos" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:border-cyan-300 hover:bg-white/10">
              Ver planos
            </a>
          </div>
        </div>

        <div id="orcamento" className="scroll-mt-28 rounded-[1.6rem] border border-white/80 bg-white p-6 text-[#0B192C] shadow-[0_22px_60px_-30px_rgba(0,0,0,0.5)] sm:p-7 lg:col-span-5">
          <div className="mb-5">
            <p className="text-[11px] font-black uppercase tracking-[0.14em] text-sky-700">Pedido de proposta</p>
            <h2 className="mt-2 text-2xl font-black">Conte-nos o que precisa</h2>
          </div>
          <LeadForm />
        </div>
      </div>
    </section>
  );
}

export function TrustBar() {
  const items = [
    { icon: Users2, title: "Sempre os mesmos dois profissionais", text: "Sem desconhecidos em sua casa." },
    { icon: LockKeyhole, title: "Compromisso de confidencialidade por escrito", text: "Assinamos consigo um compromisso de discrição." },
    { icon: KeyRound, title: "Chaves e alarme com registo e guarda segura", text: "Procedimento definido e registado." },
    { icon: ClipboardCheck, title: "Confirmação e checklist após cada visita", text: "Fica sempre a saber o que foi feito." },
    { icon: FileText, title: "Orçamento claro e faturação com NIF", text: "{{PREENCHER: confirmar atividade aberta e emissão de fatura/recibo}}" },
  ];

  if (TRUST_FLAGS.insuranceActive) {
    items.splice(4, 0, { icon: ShieldCheck, title: "Seguro de responsabilidade civil", text: "{{PREENCHER: seguradora/apólice}}" });
  }
  if (TRUST_FLAGS.employeesWithContract) {
    items.splice(5, 0, { icon: Users2, title: "Colaboradores com contrato e Segurança Social", text: "Equipa formalizada." });
  }

  return (
    <section className="border-b border-slate-200 bg-white" aria-label="Compromissos do serviço">
      <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-slate-200 px-4 sm:grid-cols-2 sm:divide-x sm:divide-y-0 sm:px-6 lg:grid-cols-5 lg:px-8">
        {items.map((item) => (
          <article key={item.title} className="flex gap-3 px-1 py-5 sm:px-4">
            <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-sky-700" />
            <div>
              <h2 className="text-xs font-black text-[#0B192C]">{item.title}</h2>
              <p className="mt-1 text-[11px] leading-5 text-slate-500">{item.text}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Plans() {
  return (
    <section id="planos" className="scroll-mt-24 bg-[#F5F7FA] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-sky-700">Subscrição mensal</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-[#0B192C]">Um plano que acompanha o seu ritmo</h2>
        </div>
        <div className="mt-8 grid items-stretch gap-5 lg:grid-cols-3">
          {LANDING_PLANS.map((plan) => (
            <article key={plan.name} className={`relative flex h-full flex-col rounded-3xl border p-6 shadow-sm ${plan.highlighted ? "border-[#00D4FF] bg-[#061326] text-white shadow-cyan-500/10" : "border-slate-200 bg-white text-[#0B192C]"}`}>
              {plan.highlighted && <span className="absolute right-5 top-5 rounded-full bg-[#00D4FF] px-3 py-1 text-[10px] font-black uppercase text-[#061121]">Mais escolhido</span>}
              <p className={`text-xs font-black uppercase tracking-wider ${plan.highlighted ? "text-cyan-300" : "text-sky-700"}`}>{plan.name}</p>
              <h3 className="mt-2 pr-24 text-xl font-black">{plan.headline}</h3>
              <p className={`mt-2 text-xs font-bold ${plan.highlighted ? "text-slate-300" : "text-slate-500"}`}>{plan.duration}</p>
              <ul className="mt-5 flex-1 space-y-2.5">
                {plan.description.map((item) => (
                  <li key={item} className="flex gap-2 text-sm leading-6">
                    <CheckCircle2 className={`mt-1 h-4 w-4 shrink-0 ${plan.highlighted ? "text-cyan-300" : "text-sky-700"}`} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className={`mt-5 border-t pt-5 text-xs leading-5 ${plan.highlighted ? "border-white/10 text-slate-300" : "border-slate-200 text-slate-600"}`}>{plan.bonus}</p>
              <p className="mt-5 text-lg font-black tabular-nums">{plan.price}</p>
              <PlanSelectionButton plan={plan.name} />
            </article>
          ))}
        </div>
        <p className="mt-5 text-center text-sm font-medium text-slate-600">{LANDING_PLAN_NOTE}</p>
      </div>
    </section>
  );
}

export function OneOffServices() {
  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.35fr_0.65fr]">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-sky-700">Serviços pontuais</p>
            <h2 className="mt-2 text-3xl font-black text-[#0B192C]">Intervenções focadas</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {ONE_OFF_SERVICES.map((service) => (
              <article key={service.title} className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5">
                <Sparkles className="h-5 w-5 text-sky-700" />
                <h3 className="mt-3 text-sm font-black text-[#0B192C]">{service.title}</h3>
                <p className="mt-1 text-xs leading-5 text-slate-600">{service.description}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Extras() {
  return (
    <section className="border-y border-slate-200 bg-[#F5F7FA] py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-black text-[#0B192C]">Extras disponíveis</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LANDING_EXTRAS.map((extra) => (
            <article key={extra.title} className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-black text-[#0B192C]">{extra.title}</h3>
              <p className="mt-2 text-xs leading-5 text-slate-600">{extra.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Autonomy() {
  return (
    <section className="bg-[#061326] py-16 text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_0.8fr] lg:items-center lg:px-8">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-cyan-300">Portal do Cliente</p>
          <h2 className="mt-2 text-3xl font-black">Não precisa de estar em casa</h2>
        </div>
        <div className="grid gap-3">
          {[
            "Horários que se adaptam aos seus voos e reuniões",
            "Confirmação e checklist digital de cada visita",
            "Reagende, consulte o histórico e descarregue faturas no Portal do Cliente",
          ].map((item) => (
            <p key={item} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm font-semibold text-slate-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
              {item}
            </p>
          ))}
          <Link href="/login?next=%2Fcliente&force=1" className="mt-2 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#00D4FF] px-5 text-sm font-black text-[#061121]">
            Entrar no Portal
          </Link>
        </div>
      </div>
    </section>
  );
}

export function HomeOffice() {
  return (
    <section className="bg-white py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-sky-700">Escritório em casa</p>
          <h2 className="mt-2 text-2xl font-black text-[#0B192C]">Protocolo para zonas de teletrabalho</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
            Nunca desligamos, movemos ou abrimos nada. Define consigo as zonas reservadas: verde, amarela e vermelha.
          </p>
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section id="como-funciona" className="scroll-mt-24 bg-[#F5F7FA] py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-black text-[#0B192C]">Como funciona</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {HOW_IT_WORKS.map((step, index) => (
            <article key={step} className="relative rounded-2xl border border-slate-200 bg-white p-5">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[#00D4FF] text-sm font-black text-[#061121]">{index + 1}</span>
              <p className="mt-4 text-sm font-black leading-6 text-[#0B192C]">{step}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Testimonials() {
  if (TESTIMONIALS.length === 0) return null;

  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((testimonial) => (
            <figure key={testimonial.author} className="rounded-2xl border border-slate-200 p-5">
              <blockquote className="text-sm leading-6 text-slate-700">“{testimonial.quote}”</blockquote>
              <figcaption className="mt-3 text-xs font-black text-[#0B192C]">{testimonial.author}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-24 bg-white py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-black text-[#0B192C]">Perguntas frequentes</h2>
        <div className="mt-8 divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white px-5 sm:px-7">
          {LANDING_FAQS.map((faq) => (
            <details key={faq.question} className="group py-5">
              <summary className="cursor-pointer list-none text-sm font-black text-[#0B192C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00D4FF]">
                <span className="flex items-center justify-between gap-4">
                  {faq.question}
                  <span className="text-sky-700 transition group-open:rotate-45" aria-hidden="true">+</span>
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

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-[#061326] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <p className="text-lg font-black text-white">R&amp;R Services</p>
          <p className="mt-3 text-xs leading-5">{"{{PREENCHER: designação social}}"} · NIF {"{{PREENCHER}}"}</p>
          <p className="mt-1 text-xs leading-5">{"{{PREENCHER: morada}}"}</p>
        </div>
        <div>
          <p className="text-xs font-black uppercase tracking-wider text-white">Contacto</p>
          <p className="mt-3 text-xs">{"{{PREENCHER: telefone}}"}</p>
          <p className="mt-1 text-xs">{"{{PREENCHER: e-mail}}"}</p>
        </div>
        <div>
          <p className="text-xs font-black uppercase tracking-wider text-white">Zonas atendidas</p>
          <p className="mt-3 text-xs leading-6">Moita · Montijo · Alcochete · Barreiro · Seixal · Setúbal · Lisboa</p>
        </div>
        <div>
          <p className="text-xs font-black uppercase tracking-wider text-white">Informação legal</p>
          <div className="mt-3 flex flex-col gap-2 text-xs">
            <Link href="/privacidade" className="hover:text-cyan-300">Privacidade</Link>
            <Link href="/termos" className="hover:text-cyan-300">Termos</Link>
            <a href="https://{{PREENCHER: URL do Livro de Reclamações Eletrónico}}" className="hover:text-cyan-300">Livro de Reclamações Eletrónico</a>
            <p>{"{{PREENCHER: entidade RAL}}"}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
