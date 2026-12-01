"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const navigation = [
  ["Como funciona", "#como-funciona"],
  ["Planos", "#planos"],
  ["Extras", "#extras"],
  ["Loja", "#loja"],
  ["FAQ", "#faq"],
] as const;

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  function closeMenu() {
    setMobileMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 text-[#0B192C] shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="R&R Services, página inicial">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#0B192C] text-xs font-black text-white">
            R&amp;R
          </span>
          <span className="text-sm font-extrabold tracking-tight sm:text-base">R&amp;R Services</span>
        </Link>

        <nav className="hidden items-center gap-5 text-xs font-semibold text-slate-700 lg:flex xl:gap-7" aria-label="Navegação principal">
          {navigation.map(([label, href]) => (
            <a key={href} href={href} className="transition hover:text-sky-800 focus-visible:rounded-sm">
              {label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link href="/login" className="min-h-11 inline-flex items-center px-2 text-xs font-bold text-[#0B192C] transition hover:text-sky-800">
            Área de Cliente
          </Link>
          <Link
            href="/cliente"
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#00D4FF] px-4 text-xs font-extrabold text-[#0B192C] shadow-sm transition hover:-translate-y-0.5 hover:bg-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B192C]"
          >
            Marcar agora
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-[#0B192C] transition hover:border-cyan-500 hover:bg-cyan-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B192C] lg:hidden"
          aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
          aria-controls="landing-mobile-menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <nav
          id="landing-mobile-menu"
          className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg lg:hidden"
          aria-label="Navegação móvel"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {navigation.map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={closeMenu}
                className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 transition hover:bg-cyan-50 hover:text-[#0B192C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B192C]"
              >
                {label}
              </a>
            ))}
            <Link
              href="/login"
              onClick={closeMenu}
              className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 transition hover:bg-cyan-50 hover:text-[#0B192C]"
            >
              Área de Cliente
            </Link>
            <Link
              href="/cliente"
              onClick={closeMenu}
              className="mt-2 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#00D4FF] px-4 text-sm font-extrabold text-[#0B192C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B192C]"
            >
              Marcar agora
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
