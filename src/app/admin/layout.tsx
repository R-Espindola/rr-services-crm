'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Activity, CalendarDays, ClipboardList, FileText, Globe2, LayoutDashboard, Menu, PanelLeftClose, PanelLeftOpen, PiggyBank, RefreshCw, Settings, ShoppingCart, Star, Users, X, type LucideIcon } from 'lucide-react';

type MenuItem = { href: string; label: string; short: string; icon: LucideIcon };
const menuGroups: Array<{ label: string; items: MenuItem[] }> = [
  { label: 'Operação', items: [
    { href: '/admin', label: 'Visão Geral', short: 'Início', icon: LayoutDashboard },
    { href: '/admin/servicos', label: 'Agenda & Equipas', short: 'Agenda', icon: CalendarDays },
    { href: '/admin/recorrencias', label: 'Planos Recorrentes', short: 'Recorrentes', icon: RefreshCw },
    { href: '/admin/financas', label: 'Assistente Financeiro', short: 'Finanças', icon: PiggyBank },
    { href: '/admin/ocorrencias', label: 'Ocorrências & Avaliações', short: 'Feedback', icon: Star },
  ] },
  { label: 'Comercial & Clientes', items: [
    { href: '/admin/clientes', label: 'Clientes', short: 'Clientes', icon: Users },
    { href: '/admin/orcamentos', label: 'Orçamentos', short: 'Orçamentos', icon: FileText },
  ] },
  { label: 'Catálogo & Sistema', items: [
    { href: '/admin/extras', label: 'Catálogo de Extras', short: 'Extras', icon: ClipboardList },
    { href: '/admin/loja', label: 'Loja & Stock', short: 'Loja', icon: ShoppingCart },
    { href: '/admin/funcionarios', label: 'Equipas & Trabalhadores', short: 'Equipa', icon: Activity },
    { href: '/admin/configuracoes', label: 'Configurações & Contexto', short: 'Configurações', icon: Settings },
  ] },
];
const linksMenu = menuGroups.flatMap((group) => group.items);
const mobileNavigationPaths = ['/admin', '/admin/servicos', '/admin/clientes', '/admin/financas'];
const mobileNavigationItems = mobileNavigationPaths
  .map((href) => linksMenu.find((item) => item.href === href))
  .filter((item): item is MenuItem => item !== undefined);

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const pageTitle = pathname === '/admin'
    ? 'Visão Geral'
    : linksMenu.find((item) => item.href !== '/admin' && pathname.startsWith(item.href))?.label || 'Painel de Gestão';
  const activeInQuickNavigation = mobileNavigationItems.some((item) => pathname === item.href || (item.href !== '/admin' && pathname.startsWith(`${item.href}/`)));

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      router.replace('/login');
    } catch (err) {
      console.error('Erro ao terminar sessão:', err);
    }
  };

  return (
    <div id="admin-shell" className="min-h-dvh overflow-x-hidden bg-[var(--background-light)] text-[var(--primary-navy)] lg:flex">
      <aside className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--primary-navy)] shadow-sm transition-[width] duration-200 ${collapsed ? 'w-[76px]' : 'w-64'} lg:flex`}>
        <Link href="/admin" className={`flex h-20 shrink-0 items-center ${collapsed ? 'justify-center' : 'gap-3 px-6'}`}>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--primary-navy)] text-xs font-extrabold tracking-tight text-white">R&amp;R</span>
          {!collapsed && <span className="font-bold tracking-tight text-[var(--primary-navy)]">R&amp;R Services</span>}
        </Link>
        <nav aria-label="Navegação principal" className="flex-1 min-h-0 overflow-y-auto px-3 py-5 pb-20">
          {menuGroups.map((group) => <div key={group.label} className="mb-6 last:mb-0">
            {!collapsed && <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">{group.label}</p>}
            <div className="space-y-1">{group.items.map((item) => {
              const ativo = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(`${item.href}/`));
              const Icon = item.icon;
              return <Link key={item.href} href={item.href} title={collapsed ? item.label : undefined} aria-current={ativo ? 'page' : undefined} className={`group flex min-h-11 items-center rounded-xl border-l-2 font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--secondary-cyan)] ${collapsed ? 'justify-center px-2' : 'gap-3 px-3'} ${ativo ? 'border-[var(--secondary-cyan)] bg-[var(--background-light)] text-[var(--primary-navy)] shadow-sm' : 'border-transparent text-slate-600 hover:bg-[var(--background-light)] hover:text-[var(--primary-navy)]'}`}>
                <Icon aria-hidden="true" className={`h-4 w-4 shrink-0 transition-colors ${ativo ? 'text-[var(--primary-navy)]' : 'text-slate-400 group-hover:text-[var(--primary-navy)]'}`} />
                {!collapsed && <span className="truncate text-sm">{item.label}</span>}
              </Link>;
            })}</div>
          </div>)}
        </nav>
        <div className="space-y-2 border-t border-[var(--border-subtle)] p-3 pb-20 lg:pb-5">
          <button type="button" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'} className={`flex min-h-11 w-full items-center rounded-xl text-sm font-semibold text-slate-600 transition hover:bg-[var(--background-light)] hover:text-[var(--primary-navy)] ${collapsed ? 'justify-center' : 'gap-2 px-3'}`}>
            {collapsed ? <PanelLeftOpen aria-hidden="true" className="h-4 w-4" /> : <><PanelLeftClose aria-hidden="true" className="h-4 w-4" /><span>Recolher menu</span></>}
          </button>
          {!collapsed && <Link href="/" className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-xs font-semibold text-slate-500 transition hover:bg-[var(--background-light)] hover:text-[var(--primary-navy)]"><Globe2 aria-hidden="true" className="h-4 w-4" /><span>Voltar ao Site Principal</span></Link>}
        </div>
      </aside>

      <div className={`flex min-h-dvh min-w-0 flex-1 flex-col transition-[margin] duration-200 ${collapsed ? 'lg:ml-[76px]' : 'lg:ml-64'}`}>
        <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--surface)]/90 px-4 shadow-sm backdrop-blur-md sm:px-6 lg:px-8">
          <div className="min-w-0">
            <Link href="/admin" className="flex min-h-11 items-center gap-2.5 lg:hidden">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--primary-navy)] text-xs font-extrabold tracking-tight text-white">R&amp;R</span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-extrabold tracking-tight text-[var(--primary-navy)]">R&amp;R Services</span>
                <span className="block truncate text-[10px] font-semibold text-slate-500">{pageTitle}</span>
              </span>
            </Link>
            <div className="hidden min-w-0 lg:block">
              <h1 className="truncate text-base font-extrabold tracking-tight text-[var(--primary-navy)] sm:text-lg">{pageTitle}</h1>
              <p className="text-xs text-slate-500">{new Intl.DateTimeFormat('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-2 text-xs font-bold text-slate-500 sm:flex"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" /> Sistema Online</span>
            <button type="button" onClick={handleLogout} className="min-h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 text-xs font-bold text-[var(--primary-navy)] transition hover:bg-[var(--background-light)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--secondary-cyan)]">Terminar Sessão</button>
          </div>
        </header>
        <nav id="admin-mobile-navigation" aria-label="Navegação completa" hidden={!mobileMenuOpen} className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-50 max-h-[70dvh] overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3 shadow-xl lg:hidden">
            {menuGroups.map((group) => (
              <section key={group.label} className="mb-4 last:mb-0">
                <h2 className="px-2 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">{group.label}</h2>
                <div className="grid gap-1 sm:grid-cols-2">
                  {group.items.map((item) => {
                    const active = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(`${item.href}/`));
                    const Icon = item.icon;
                    return (
                      <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)} aria-current={active ? 'page' : undefined} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--secondary-cyan)] ${active ? 'bg-[var(--background-light)] text-[var(--primary-navy)]' : 'text-slate-600 hover:bg-[var(--background-light)]'}`}>
                        <Icon aria-hidden="true" className={`h-4 w-4 ${active ? 'text-[var(--primary-navy)]' : 'text-slate-400'}`} />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}
        </nav>
        <div className="mx-auto w-full min-w-0 max-w-screen-2xl flex-1 px-3 py-5 pb-28 sm:px-5 sm:py-7 sm:pb-7 lg:px-8 lg:py-9">
          {children}
        </div>
      </div>
      <nav aria-label="Navegação rápida" className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--surface)]/95 px-2 pt-2 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] shadow-lg backdrop-blur-md lg:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-1">
          {mobileNavigationItems.map((item) => {
            const active = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(`${item.href}/`));
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)} aria-current={active ? 'page' : undefined} className={`relative flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--secondary-cyan)] ${active ? 'bg-[var(--background-light)] text-[var(--primary-navy)] before:absolute before:top-0 before:h-1 before:w-6 before:rounded-full before:bg-[var(--secondary-cyan)]' : 'text-slate-500 hover:bg-[var(--background-light)] hover:text-[var(--primary-navy)]'}`}>
                <Icon aria-hidden="true" className={`h-4 w-4 ${active ? 'text-[var(--primary-navy)]' : 'text-slate-500'}`} />
                <span className="truncate">{item.short}</span>
              </Link>
            );
          })}
          <button type="button" onClick={() => setMobileMenuOpen((open) => !open)} aria-expanded={mobileMenuOpen} aria-controls="admin-mobile-navigation" className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--secondary-cyan)] ${mobileMenuOpen || !activeInQuickNavigation ? 'bg-[var(--background-light)] text-[var(--primary-navy)]' : 'text-slate-500 hover:bg-[var(--background-light)] hover:text-[var(--primary-navy)]'}`}>
            {mobileMenuOpen ? <X aria-hidden="true" className="h-4 w-4" /> : <Menu aria-hidden="true" className="h-4 w-4" />}
            <span>{mobileMenuOpen ? 'Fechar' : 'Mais'}</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
