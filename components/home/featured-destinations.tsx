"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { DestinationCard } from "@/components/cards/destination-card";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";
import type { Destination } from "@/types";

export function FeaturedDestinations({ destinations }: { destinations: Destination[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const reduceMotion = useReducedMotion();

  const updateControls = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateControls();
    el.addEventListener("scroll", updateControls, { passive: true });
    window.addEventListener("resize", updateControls);
    return () => {
      el.removeEventListener("scroll", updateControls);
      window.removeEventListener("resize", updateControls);
    };
  }, [updateControls, destinations.length]);

  const scrollToDirection = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-destination-card]");
    const amount = (card?.offsetWidth ?? 380) + 24;
    el.scrollBy({ left: direction * amount, behavior: reduceMotion ? "auto" : "smooth" });
  };

  if (destinations.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-ivory-100 py-24 sm:py-32" aria-labelledby="destinos-titulo">
      <div className="container-x">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <Reveal className="max-w-2xl">
            <p className="eyebrow text-brand-blue">
              <span aria-hidden="true" className="h-px w-8 bg-brand-blue" />
              Destinos em destaque
            </p>
            <h2
              id="destinos-titulo"
              className="mt-5 font-display text-[clamp(2.35rem,4.6vw,4.1rem)] font-medium leading-[0.98] tracking-[-0.02em] text-ink-950"
            >
              Inspire-se para a{" "}
              <span className="block font-normal italic text-brand-navy sm:inline">próxima paragem.</span>
            </h2>
          </Reveal>

          <Reveal delay={120} className="flex flex-col items-start gap-6 lg:items-end">
            <p className="max-w-md text-pretty text-[15px] leading-relaxed text-slateink lg:text-right">
              Do litoral à serra, seleccionamos lugares que valem cada quilómetro. Escolha o seu favorito e
              tratamos do resto.
            </p>
            <div className="hidden items-center gap-3 sm:flex">
              <button
                type="button"
                onClick={() => scrollToDirection(-1)}
                disabled={!canPrev}
                aria-label="Destinos anteriores"
                className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-ink-900/15 bg-white text-ink-900 transition duration-300 hover:border-ink-950 hover:bg-ink-950 hover:text-white disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-ink-900/15 disabled:hover:bg-white disabled:hover:text-ink-900"
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollToDirection(1)}
                disabled={!canNext}
                aria-label="Próximos destinos"
                className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-ink-900/15 bg-white text-ink-900 transition duration-300 hover:border-ink-950 hover:bg-ink-950 hover:text-white disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-ink-900/15 disabled:hover:bg-white disabled:hover:text-ink-900"
              >
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </Reveal>
        </div>

        <div className="relative mt-12 sm:mt-14">
          <div
            ref={scrollerRef}
            className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:mx-0 sm:gap-6 sm:px-0"
            role="region"
            aria-label="Carrossel de destinos em destaque"
            tabIndex={0}
          >
            {destinations.map((destination, index) => (
              <div
                key={destination.id}
                data-destination-card
                className="w-[80vw] max-w-[390px] shrink-0 snap-start sm:w-[370px] lg:w-[calc((100%-3rem)/3)] lg:max-w-none"
              >
                <DestinationCard destination={destination} priority={index < 3} />
              </div>
            ))}
          </div>

          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 right-0 hidden w-16 bg-gradient-to-l from-ivory-100 to-transparent transition-opacity duration-300 lg:block",
              canNext ? "opacity-100" : "opacity-0",
            )}
          />
        </div>

        <div className="mt-9 flex flex-col-reverse items-start justify-between gap-5 sm:flex-row sm:items-center">
          <p className="text-[13px] font-medium text-slateink/80 sm:hidden">Deslize para descobrir mais destinos</p>
          <Link href="/destinos" className="btn btn-outline group">
            Ver todos os destinos
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
