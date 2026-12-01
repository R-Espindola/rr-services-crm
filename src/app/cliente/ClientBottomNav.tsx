"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  CalendarCheck2,
  CreditCard,
  House,
  MapPinned,
  ShoppingBag,
  Sparkles,
  UserRound,
} from "lucide-react";

export const clientDestinations = [
  ["/cliente", "Início", "home"],
  ["/cliente/proxima-limpeza", "Próxima limpeza", "next"],
  ["/cliente/pedidos", "Agendamentos", "calendar"],
  ["/cliente/extras", "Extras", "sparkles"],
  ["/cliente/loja", "Loja", "store"],
  ["/cliente/pagamentos", "Pagamentos", "payments"],
  ["/cliente/moradas", "A minha casa", "home-details"],
  ["/cliente/perfil", "Perfil", "profile"],
] as const;

const mobileDestinations = clientDestinations.filter(([href]) =>
  ["/cliente", "/cliente/pedidos", "/cliente/extras", "/cliente/loja"].includes(href),
);

export function NavigationIcon({ name }: { name: (typeof clientDestinations)[number][2] }) {
  const icons = {
    home: House,
    next: CalendarCheck2,
    calendar: CalendarDays,
    sparkles: Sparkles,
    store: ShoppingBag,
    payments: CreditCard,
    "home-details": MapPinned,
    profile: UserRound,
  };
  const Icon = icons[name];
  return <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />;
}

export default function ClientBottomNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Navegação principal do cliente" className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 border-t border-[var(--client-border)] bg-[var(--client-surface)]/95 px-1 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] shadow-[0_-12px_30px_rgba(15,23,42,0.1)] backdrop-blur-xl md:hidden">
      {mobileDestinations.map(([href, label, icon]) => {
        const active = pathname === href || (href !== "/cliente" && pathname.startsWith(`${href}/`));
        return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`group flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border-t-2 px-0.5 text-center transition ${active ? "border-[var(--client-accent)] text-[var(--client-text)]" : "border-transparent text-[var(--client-muted)] hover:text-[var(--client-text)]"}`}>
          <span className={`grid h-7 w-9 place-items-center rounded-xl transition ${active ? "bg-[var(--client-accent-soft)] text-[var(--client-text)]" : "text-current group-hover:bg-[var(--client-soft)]"}`}><NavigationIcon name={icon} /></span>
          <span className={`max-w-full text-[9px] font-bold leading-[1.1] sm:text-[10px] ${active ? "text-[var(--client-text)]" : "text-[var(--client-muted)]"}`}>{label}</span>
        </Link>;
      })}
    </nav>
  );
}
