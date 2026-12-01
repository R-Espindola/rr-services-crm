import Link from "next/link";
import { CalendarDays, Mail } from "lucide-react";

const supportEmail = "rrservices.pt@gmail.com";
const supportSubject = "Pedido de apoio - R&R Services";

export default function ClientSupportPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-9">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--client-muted)]">Estamos disponíveis</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[var(--client-text)] sm:text-3xl">Suporte</h1>
        <p className="mt-2 text-sm text-[var(--client-muted)]">Escolha a forma mais simples de nos contactar.</p>
      </header>

      <section className="rounded-3xl border border-[var(--client-border)] bg-[var(--client-surface)] p-6 shadow-sm sm:p-8">
        <Mail className="h-8 w-8 text-[var(--client-accent-text)]" aria-hidden="true" />
        <h2 className="mt-4 text-lg font-extrabold text-[var(--client-text)]">Envie-nos uma mensagem</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--client-muted)]">Para questões sobre marcações, serviços ou dados da sua casa, contacte-nos por e-mail. Inclua a referência da marcação, se aplicável.</p>
        <a href={`mailto:${supportEmail}?subject=${encodeURIComponent(supportSubject)}`} className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--client-primary)] px-5 text-sm font-bold text-[var(--client-hero-text)] transition hover:opacity-90">Contactar por e-mail</a>
        <p className="mt-3 text-xs text-[var(--client-muted)]">{supportEmail}</p>
      </section>

      <Link href="/cliente/pedidos" className="flex min-h-14 items-center justify-between gap-4 rounded-2xl border border-[var(--client-border)] bg-[var(--client-surface)] p-4 text-sm font-bold text-[var(--client-text)] transition hover:bg-[var(--client-soft)]">
        <span className="flex items-center gap-3"><CalendarDays className="h-5 w-5 text-[var(--client-accent-text)]" aria-hidden="true" />Consultar agendamentos</span>
        <span aria-hidden="true">→</span>
      </Link>
    </main>
  );
}
