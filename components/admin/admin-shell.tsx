"use client";

import { useEffect, useState, type ComponentType } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Briefcase,
  ExternalLink,
  KanbanSquare,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquareQuote,
  Settings,
  UserCog,
  Users,
  X,
  type LucideProps,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { ADMIN_NAV, ROLE_LABELS } from "@/lib/constants";
import { cn, initials } from "@/lib/utils";
import type { AuthUser } from "@/types";

const ICONS: Record<string, ComponentType<LucideProps>> = {
  LayoutDashboard,
  Users,
  KanbanSquare,
  MapPin,
  Briefcase,
  MessageSquareQuote,
  UserCog,
  Settings,
};

function isItemActive(pathname: string, href: string, exact?: boolean) {
  if (exact || href === "/admin") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      href="/admin"
      onClick={onNavigate}
      className="flex items-center gap-3 rounded-xl focus-visible:ring-2 focus-visible:ring-brand-amber focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950"
      aria-label="Okwenda Admin — ir para o dashboard"
    >
      <span className="relative block h-[46px] w-[50px] shrink-0">
        <Image src="/images/logo-okwenda-branco.png" alt="" fill sizes="50px" className="object-contain object-left" />
      </span>
      <span className="leading-none">
        <span className="block font-display text-[1.5rem] font-semibold tracking-[-0.01em] text-ivory">Okwenda</span>
        <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.24em] text-brand-amber">Admin</span>
      </span>
    </Link>
  );
}

function NavList({
  user,
  pathname,
  onNavigate,
}: {
  user: AuthUser;
  pathname: string;
  onNavigate?: () => void;
}) {
  const items = ADMIN_NAV.filter((item) => !("adminOnly" in item && item.adminOnly) || user.role === "admin");

  return (
    <nav aria-label="Navegação do painel" className="flex-1 overflow-y-auto px-4 py-5">
      <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-ivory/35">Gestão</p>
      <ul className="space-y-1">
        {items.map((item) => {
          const Icon = ICONS[item.icon] ?? LayoutDashboard;
          const active = isItemActive(pathname, item.href, "exact" in item ? item.exact : false);
          const groupStart = item.href === "/admin/destinos";
          return (
            <li key={item.href}>
              {groupStart ? (
                <p className="px-3 pb-2 pt-5 text-[10px] font-bold uppercase tracking-[0.22em] text-ivory/35">
                  Conteúdos e sistema
                </p>
              ) : null}
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-semibold transition duration-200",
                  active
                    ? "bg-white/[0.08] text-ivory"
                    : "text-ivory/60 hover:bg-white/[0.05] hover:text-ivory",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-brand-amber transition-opacity",
                    active ? "opacity-100" : "opacity-0",
                  )}
                />
                <Icon
                  className={cn("h-[18px] w-[18px] shrink-0 transition-colors", active ? "text-brand-amber" : "text-ivory/45 group-hover:text-ivory/80")}
                  aria-hidden="true"
                />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function UserCard({ user, onLogout, loggingOut }: { user: AuthUser; onLogout: () => void; loggingOut: boolean }) {
  return (
    <div className="border-t border-white/10 p-4">
      <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] p-3">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-amber font-sans text-[13px] font-extrabold text-ink-950"
        >
          {initials(user.full_name || user.email)}
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-[13.5px] font-bold text-ivory">{user.full_name}</span>
          <span className="mt-0.5 block truncate text-[11.5px] text-ivory/50">{ROLE_LABELS[user.role]}</span>
        </span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-[12px] font-semibold text-ivory/70 transition hover:border-white/25 hover:text-ivory"
        >
          Ver site
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-[12px] font-semibold text-ivory/70 transition hover:border-brand-red/50 hover:bg-brand-red/15 hover:text-ivory disabled:opacity-50"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          {loggingOut ? "A sair…" : "Terminar sessão"}
        </button>
      </div>
    </div>
  );
}

export function AdminShell({ user, children }: { user: AuthUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // mesmo que a chamada falhe, limpamos a sessão no cliente
    }
    router.replace("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-ivory-100">
      {/* Sidebar fixa (desktop) */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] flex-col bg-ink-950 lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-brand-blue/15 blur-3xl"
        />
        <div className="relative px-6 pb-4 pt-6">
          <Brand />
        </div>
        <NavList user={user} pathname={pathname} />
        <UserCard user={user} onLogout={handleLogout} loggingOut={loggingOut} />
      </aside>

      {/* Barra superior (mobile/tablet) */}
      <header className="sticky top-0 z-30 flex h-[64px] items-center justify-between gap-3 border-b border-ink-900/[0.07] bg-ink-950 px-4 text-ivory lg:hidden">
        <Brand />
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-ivory transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-brand-amber"
          aria-label="Abrir menu do painel"
          aria-expanded={drawerOpen}
          aria-controls="admin-mobile-drawer"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      {/* Drawer (mobile) */}
      <AnimatePresence>
        {drawerOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu do painel">
            <motion.button
              type="button"
              aria-label="Fechar menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawerOpen(false)}
              className="absolute inset-0 cursor-default bg-ink-950/60 backdrop-blur-sm"
            />
            <motion.aside
              id="admin-mobile-drawer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 left-0 flex w-[86%] max-w-[320px] flex-col bg-ink-950 shadow-2xl"
            >
              <div className="flex items-center justify-between px-5 pb-4 pt-5">
                <Brand onNavigate={() => setDrawerOpen(false)} />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-ivory/70 transition hover:bg-white/10 hover:text-ivory"
                  aria-label="Fechar menu"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <NavList user={user} pathname={pathname} onNavigate={() => setDrawerOpen(false)} />
              <UserCard user={user} onLogout={handleLogout} loggingOut={loggingOut} />
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>

      {/* Conteúdo */}
      <div className="lg:pl-[272px]">
        <main id="conteudo" className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-10 lg:pt-10">
          {children}
        </main>
        <footer className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-2 px-4 pb-8 text-[12px] text-slateink sm:flex-row sm:px-6 lg:px-10">
          <p>© {new Date().getFullYear()} Okwenda — Agência de Turismo · Painel interno</p>
          <Link href="/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-ink-800 hover:text-brand-blue">
            Abrir website público
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </footer>
      </div>
    </div>
  );
}
