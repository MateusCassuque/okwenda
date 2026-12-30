"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowDown, ArrowRight, Compass, Pause, Play } from "lucide-react";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/utils";
import type { HomeHeroSettings } from "@/types";

const SLIDE_DURATION = 7000;

const containerVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.13, delayChildren: 0.18 } },
};

const riseVariants: Variants = {
  hidden: { y: "112%", opacity: 0 },
  show: {
    y: "0%",
    opacity: 1,
    transition: { duration: 1, ease: [0.22, 1, 0.36, 1] },
  },
};

const fadeVariants: Variants = {
  hidden: { y: 22, opacity: 0 },
  show: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
  },
};

interface HeroProps {
  hero: HomeHeroSettings;
  /** Texto opcional para o cartão de destaque (ex.: contactos rápidos). */
  fallbackImage?: string;
}

export function Hero({ hero, fallbackImage = "/images/hero-lubango.jpg" }: HeroProps) {
  const slides = hero.slides.length > 0 ? hero.slides : [{ image: fallbackImage, location: "Okwenda", caption: "" }];
  const [active, setActive] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const multiple = slides.length > 1;

  useEffect(() => {
    if (!multiple || paused) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, SLIDE_DURATION);
    return () => window.clearInterval(timer);
  }, [multiple, paused, slides.length, active, cycle]);

  const goTo = (index: number) => {
    setActive(index);
    setCycle((value) => value + 1);
  };

  const currentSlide = slides[Math.min(active, slides.length - 1)];

  return (
    <section
      className="relative isolate min-h-[100svh] overflow-hidden bg-ink-950 text-ivory"
      aria-label="Apresentação da Okwenda"
    >
      {/* Fundo com slides em crossfade + zoom lento */}
      <div className="absolute inset-0" aria-hidden="true">
        {slides.map((slide, index) => {
          const isActive = index === active;
          return (
            <div
              key={`${slide.image}-${index}`}
              className={cn(
                "absolute inset-0 transition-opacity duration-[1500ms] ease-out",
                isActive ? "opacity-100" : "opacity-0",
              )}
            >
              <div
                key={isActive ? `active-${active}-${cycle}` : `idle-${index}`}
                className={cn("absolute inset-0", isActive && !reduceMotion && "motion-safe:animate-ken-burns")}
                style={isActive && !reduceMotion ? { animationDuration: `${SLIDE_DURATION + 1500}ms` } : undefined}
              >
                <SmartImage
                  src={slide.image}
                  alt=""
                  fill
                  priority={index === 0}
                  loading={index === 0 ? "eager" : "eager"}
                  sizes="100vw"
                  className="object-cover"
                />
              </div>
            </div>
          );
        })}
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/75 to-ink-950/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/10 to-ink-950/55" />
        <div className="absolute inset-0 bg-grain opacity-[0.05] mix-blend-overlay" />
      </div>

      <div className="container-x relative z-10 flex min-h-[100svh] flex-col justify-center pb-40 pt-36 sm:pb-44 sm:pt-44">
        <motion.div
          variants={containerVariants}
          initial={reduceMotion ? false : "hidden"}
          animate="show"
          className="max-w-4xl"
        >
          {hero.eyebrow ? (
            <motion.p variants={fadeVariants} className="eyebrow text-brand-amber">
              <span aria-hidden="true" className="h-px w-8 bg-brand-amber" />
              {hero.eyebrow}
            </motion.p>
          ) : null}

          <h1 className="mt-6 font-display text-[clamp(3rem,8.4vw,7.4rem)] font-medium leading-[0.92] tracking-[-0.025em] text-ivory">
            <span className="block overflow-hidden pb-1">
              <motion.span variants={riseVariants} className="block">
                {hero.title}
              </motion.span>
            </span>{" "}
            {hero.highlight ? (
              <span className="block overflow-hidden pb-2">
                <motion.span
                  variants={riseVariants}
                  className="block bg-gradient-to-r from-brand-amber via-[#ffc45f] to-[#f8dca8] bg-clip-text font-normal italic text-transparent"
                >
                  {hero.highlight}
                </motion.span>
              </span>
            ) : null}
          </h1>

          {hero.subtitle ? (
            <motion.p
              variants={fadeVariants}
              className="mt-6 max-w-xl text-pretty text-[15px] leading-relaxed text-ivory/80 sm:text-lg"
            >
              {hero.subtitle}
            </motion.p>
          ) : null}

          <motion.div variants={fadeVariants} className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href={hero.primary_cta_href || "/orcamento"} className="btn btn-primary btn-lg group">
              {hero.primary_cta_label || "Planear a minha viagem"}
              <ArrowRight
                className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
            <Link href={hero.secondary_cta_href || "/destinos"} className="btn btn-outline-light btn-lg">
              <Compass className="h-[18px] w-[18px] text-brand-amber" aria-hidden="true" />
              {hero.secondary_cta_label || "Explorar destinos"}
            </Link>
          </motion.div>
        </motion.div>
      </div>

      {/* Barra inferior: indicador de scroll + navegação de slides */}
      <div className="absolute inset-x-0 bottom-0 z-20 pb-7 sm:pb-9">
        <div className="container-x flex items-end justify-between gap-6">
          <div className="hidden flex-col items-center gap-3 md:flex" aria-hidden="true">
            <span className="font-sans text-[10px] font-bold uppercase tracking-[0.3em] text-ivory/55 [writing-mode:vertical-rl]">
              Descubra
            </span>
            <motion.span
              animate={reduceMotion ? undefined : { y: [0, 9, 0], opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              className="inline-flex"
            >
              <ArrowDown className="h-4 w-4 text-brand-amber" />
            </motion.span>
          </div>

          <div className="flex w-full items-end justify-between gap-4 sm:w-auto sm:justify-end sm:gap-7">
            {multiple ? (
              <>
                {/* Mobile: pontos + localização */}
                <div className="flex flex-col gap-3 sm:hidden">
                  <p className="font-display text-2xl leading-none text-ivory">{currentSlide.location}</p>
                  <div className="flex items-center gap-2">
                    {slides.map((slide, index) => (
                      <button
                        key={`${slide.location}-${index}`}
                        type="button"
                        onClick={() => goTo(index)}
                        aria-label={`Ver slide ${index + 1}: ${slide.location}`}
                        aria-current={index === active ? "true" : undefined}
                        className="group relative h-8 py-3"
                      >
                        <span
                          className={cn(
                            "block h-1 rounded-full transition-all duration-500",
                            index === active ? "w-8 bg-brand-amber" : "w-4 bg-white/35 group-hover:bg-white/60",
                          )}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Desktop: separadores numerados com progresso */}
                <div className="hidden items-end gap-7 sm:flex" role="tablist" aria-label="Destinos em destaque no hero">
                  {slides.map((slide, index) => {
                    const isActive = index === active;
                    return (
                      <button
                        key={`${slide.location}-${index}`}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => goTo(index)}
                        className="group relative flex flex-col items-start gap-1 pb-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-amber focus-visible:ring-offset-4 focus-visible:ring-offset-ink-950"
                      >
                        <span
                          className={cn(
                            "font-sans text-[10px] font-bold tracking-[0.22em] transition-colors",
                            isActive ? "text-brand-amber" : "text-ivory/40 group-hover:text-ivory/70",
                          )}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={cn(
                            "font-display text-[1.65rem] leading-none transition-colors duration-300",
                            isActive ? "text-ivory" : "text-ivory/50 group-hover:text-ivory/80",
                          )}
                        >
                          {slide.location}
                        </span>
                        <span
                          className={cn(
                            "font-sans text-[11px] uppercase tracking-[0.14em] transition-colors",
                            isActive ? "text-ivory/65" : "text-ivory/30",
                          )}
                        >
                          {slide.caption}
                        </span>
                        <span className="absolute inset-x-0 bottom-0 h-[2px] overflow-hidden rounded-full bg-white/15">
                          {isActive ? (
                            <motion.span
                              key={`${active}-${cycle}`}
                              initial={{ width: "0%" }}
                              animate={{ width: paused ? "0%" : "100%" }}
                              transition={{ duration: paused ? 0 : SLIDE_DURATION / 1000, ease: "linear" }}
                              className="block h-full bg-brand-amber"
                            />
                          ) : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <p className="font-display text-2xl leading-none text-ivory">{currentSlide.location}</p>
            )}

            {multiple ? (
              <button
                type="button"
                onClick={() => setPaused((value) => !value)}
                aria-label={paused ? "Retomar apresentação de destinos" : "Pausar apresentação de destinos"}
                aria-pressed={paused}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 text-ivory/85 backdrop-blur-sm transition hover:border-white hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-brand-amber"
              >
                {paused ? (
                  <Play className="h-4 w-4 translate-x-[1px]" aria-hidden="true" />
                ) : (
                  <Pause className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
