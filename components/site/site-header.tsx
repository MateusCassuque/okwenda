"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, Phone, X } from "lucide-react";
import { NAV_LINKS, WHATSAPP_DEFAULT_MESSAGE, whatsappUrl } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { PromoSettings, SiteContactSettings } from "@/types";

interface SiteHeaderProps {
  promo: PromoSettings;
  contact: Pick<SiteContactSettings, "phone" | "phone_display" | "whatsapp" | "hours">;
}

const PROMO_STORAGE_KEY = "okwenda:promo-dismissed";

export function SiteHeader({ promo, contact }: SiteHeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [promoVisible, setPromoVisible] = useState(promo.enabled);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!promo.enabled) {
      setPromoVisible(false);
      return;
    }
    let dismissed = false;
    try {
      dismissed = window.sessionStorage.getItem(PROMO_STORAGE_KEY) === "1";
    } catch {
      dismissed = false;
    }
    setPromoVisible(!dismissed);
  }, [promo.enabled]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const dismissPromo = useCallback(() => {
    setPromoVisible(false);
    try {
      window.sessionStorage.setItem(PROMO_STORAGE_KEY, "1");
    } catch {
      // sessão privada / storage indisponível: apenas esconde nesta página
    }
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  const showPromo = promo.enabled && promoVisible;
  const solid = scrolled || menuOpen;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <AnimatePresence initial={false}>
          {showPromo ? (
            <motion.div
              key="promo"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden bg-brand-amber text-ink-950"
              role="region"
              aria-label="Comunicado da Okwenda"
            >
              <div className="container-x relative flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 py-2.5 pr-12 text-center text-[13px] font-semibold leading-snug">
                {promo.label ? (
                  <span className="rounded-full bg-ink-950 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-amber">
                    {promo.label}
                  </span>
                ) : null}
                <span>{promo.text}</span>
                {promo.link_label && promo.link_href ? (
                  <Link
                    href={promo.link_href}
                    className="inline-flex items-center gap-0.5 underline decoration-ink-950/40 underline-offset-4 transition hover:decoration-ink-950"
                  >
                    {promo.link_label}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={dismissPromo}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-ink-950/70 transition hover:bg-ink-950/10 hover:text-ink-950 focus-visible:ring-2 focus-visible:ring-ink-950 sm:right-5"
                  aria-label="Fechar comunicado"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div
          className={cn(
            "transition-[background-color,box-shadow,backdrop-filter] duration-500 ease-premium",
            solid
              ? "bg-ivory-50/95 shadow-[0_14px_45px_-28px_rgba(7,28,51,0.45)] backdrop-blur-xl"
              : "bg-transparent",
          )}
        >
          <div className="container-x flex h-[72px] items-center justify-between gap-4 sm:h-[84px]">
            <Link
              href="/"
              aria-label="Okwenda — página inicial"
              className="group relative block h-[52px] w-[57px] shrink-0 rounded-lg focus-visible:ring-2 focus-visible:ring-brand-amber focus-visible:ring-offset-4 sm:h-[60px] sm:w-[66px]"
            >
              <Image
                src="/images/logo-okwenda.png"
                alt="Okwenda — Agência de Turismo"
                fill
                priority
                sizes="66px"
                className={cn(
                  "object-contain transition-all duration-500 ease-premium",
                  solid ? "scale-100 opacity-100" : "scale-95 opacity-0",
                )}
              />
              <Image
                src="/images/logo-okwenda-branco.png"
                alt=""
                aria-hidden="true"
                fill
                priority
                sizes="66px"
                className={cn(
                  "object-contain transition-all duration-500 ease-premium",
                  solid ? "scale-95 opacity-0" : "scale-100 opacity-100",
                )}
              />
            </Link>

            <nav aria-label="Navegação principal" className="hidden items-center gap-0.5 lg:flex">
              {NAV_LINKS.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative rounded-full px-4 py-2 text-[14px] font-semibold tracking-[-0.01em] transition-colors duration-300",
                      solid
                        ? active
                          ? "bg-ink-900/[0.06] text-ink-950"
                          : "text-ink-800/80 hover:bg-ink-900/[0.05] hover:text-ink-950"
                        : active
                          ? "bg-white/10 text-white"
                          : "text-white/85 hover:bg-white/10 hover:text-white",
                    )}
                  >
                    {link.label}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-4 -bottom-[3px] h-[2px] origin-left rounded-full bg-brand-amber transition-transform duration-300 ease-premium",
                        active ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2 sm:gap-3">
              <a
                href={`tel:${contact.phone.replace(/\s/g, "")}`}
                className={cn(
                  "hidden items-center gap-2 rounded-full px-3 py-2 text-[13px] font-semibold transition xl:flex",
                  solid ? "text-ink-800 hover:bg-ink-900/5" : "text-white/90 hover:bg-white/10",
                )}
                aria-label={`Ligar para ${contact.phone_display}`}
              >
                <Phone className="h-4 w-4 text-brand-amber" aria-hidden="true" />
                {contact.phone_display}
              </a>

              <Link href="/orcamento" className="btn btn-primary btn-sm hidden sm:inline-flex">
                Pedir orçamento
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/orcamento" className="btn btn-primary btn-sm sm:hidden">
                Orçamento
              </Link>

              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Abrir menu"
                aria-expanded={menuOpen}
                aria-controls="menu-mobile"
                className={cn(
                  "inline-flex h-10 w-10 items-center justify-center rounded-full border transition duration-300 focus-visible:ring-2 focus-visible:ring-brand-amber lg:hidden",
                  solid
                    ? "border-ink-900/15 text-ink-900 hover:bg-ink-900/5"
                    : "border-white/30 text-white hover:bg-white/10",
                )}
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen ? (
          <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu de navegação">
            <motion.button
              type="button"
              aria-label="Fechar menu"
              onClick={() => setMenuOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 h-full w-full cursor-default bg-ink-950/70 backdrop-blur-sm"
            />
            <motion.div
              id="menu-mobile"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col overflow-y-auto bg-ink-950 text-ivory shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 pt-6">
                <Link href="/" aria-label="Okwenda — página inicial" className="relative block h-[56px] w-[61px]">
                  <Image
                    src="/images/logo-okwenda-branco.png"
                    alt="Okwenda — Agência de Turismo"
                    fill
                    sizes="61px"
                    className="object-contain"
                  />
                </Link>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  autoFocus
                  aria-label="Fechar menu"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-ivory transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-brand-amber"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Navegação móvel" className="mt-10 flex flex-col px-6">
                {NAV_LINKS.map((link, index) => {
                  const active = isActive(link.href);
                  return (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: 28 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.12 + index * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      className="border-b border-white/10"
                    >
                      <Link
                        href={link.href}
                        className={cn(
                          "group flex items-baseline justify-between py-4 transition-colors",
                          active ? "text-brand-amber" : "text-ivory hover:text-brand-amber",
                        )}
                      >
                        <span className="font-display text-[2rem] font-medium leading-none tracking-[-0.01em]">
                          {link.label}
                        </span>
                        <span className="font-sans text-[11px] font-bold tracking-[0.2em] text-ivory/35">
                          0{index + 1}
                        </span>
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>

              <div className="mt-auto space-y-4 px-6 pb-8 pt-10">
                <Link href="/orcamento" className="btn btn-primary btn-lg w-full">
                  Pedir orçamento
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <div className="flex flex-col gap-2 text-[13px] text-ivory/70">
                  <a
                    href={`tel:${contact.phone.replace(/\s/g, "")}`}
                    className="inline-flex items-center gap-2 font-semibold text-ivory hover:text-brand-amber"
                  >
                    <Phone className="h-4 w-4 text-brand-amber" aria-hidden="true" />
                    {contact.phone_display}
                  </a>
                  <a
                    href={whatsappUrl(contact.whatsapp, WHATSAPP_DEFAULT_MESSAGE)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-brand-amber"
                  >
                    WhatsApp: {contact.phone_display}
                  </a>
                  <p>{contact.hours}</p>
                </div>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
