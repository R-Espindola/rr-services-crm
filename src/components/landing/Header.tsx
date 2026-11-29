"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#061326]/95 text-white backdrop-blur-md">
      <div className="relative mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#00D4FF] text-base font-black text-[#0B192C]">
            R&amp;R
          </span>
          <span className="text-lg font-semibold tracking-tight text-slate-100">Services</span>
        </Link>

        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 text-[13px] font-medium text-slate-300 lg:flex" aria-label="Navegação principal">
          <a href="#planos" className="transition hover:text-[#00D4FF]">Planos</a>
          <a href="#como-funciona" className="transition hover:text-[#00D4FF]">Como funciona</a>
          <a href="#faq" className="transition hover:text-[#00D4FF]">FAQ</a>
          <Link href="/login?next=%2Fcliente&force=1" className="transition hover:text-[#00D4FF]">Portal do Cliente</Link>
        </nav>

        <a href="#orcamento" className="hidden min-h-11 items-center justify-center rounded-xl bg-[#00D4FF] px-4 text-xs font-black text-[#061121] shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5 hover:bg-cyan-300 lg:inline-flex">
          Pedir proposta
        </a>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 text-slate-200 transition hover:border-cyan-300 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D4FF] lg:hidden"
          aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
          aria-controls="landing-mobile-menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <nav id="landing-mobile-menu" className="border-t border-white/10 bg-[#0B192C] px-4 py-5 lg:hidden" aria-label="Navegação móvel">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            {[
              ["Planos", "#planos"],
              ["Como funciona", "#como-funciona"],
              ["FAQ", "#faq"],
            ].map(([label, href]) => (
              <a key={href} href={href} onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/5 hover:text-white">
                {label}
              </a>
            ))}
            <Link href="/login?next=%2Fcliente&force=1" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/5 hover:text-white">
              Portal do Cliente
            </Link>
            <a href="#orcamento" onClick={() => setMobileMenuOpen(false)} className="mt-2 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#00D4FF] px-4 text-sm font-black text-[#061121]">
              Pedir proposta
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
