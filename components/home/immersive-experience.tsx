"use client";

import { useEffect, useRef } from "react";
import { SmartImage } from "@/components/ui/smart-image";
import type { HomeExperienceSettings } from "@/types";

/**
 * Secção imersiva com fotografia em ecrã inteiro.
 * - Desktop, sem preferência por menos movimento: secção "pinada" com GSAP ScrollTrigger
 *   (as imagens e mensagens fazem crossfade à medida que o utilizador percorre a página).
 * - Mobile ou prefers-reduced-motion: painéis estáticos empilhados (mesma mensagem, sem pin).
 */
export function ImmersiveExperience({ experience }: { experience: HomeExperienceSettings }) {
  const slides = experience.slides;
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (slides.length === 0) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      try {
        const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
        if (cancelled || !sectionRef.current) return;
        gsap.registerPlugin(ScrollTrigger);

        const ctx = gsap.context(() => {
          const mm = gsap.matchMedia();
          mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
            const section = sectionRef.current;
            if (!section) return;
            const stage = section.querySelector<HTMLElement>(".imm-stage");
            if (!stage) return;
            const panels = gsap.utils.toArray<HTMLElement>(".imm-panel", stage);
            if (panels.length === 0) return;

            gsap.set(panels, { autoAlpha: 0 });
            gsap.set(panels[0], { autoAlpha: 1 });
            const laterItems = gsap.utils.toArray<HTMLElement>(".imm-panel:not(:first-child) .imm-anim", stage);
            gsap.set(laterItems, { y: 64, autoAlpha: 0 });

            const timeline = gsap.timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: section,
                start: "top top",
                end: "bottom bottom",
                scrub: 0.8,
                pin: stage,
                pinSpacing: false,
                anticipatePin: 1,
                invalidateOnRefresh: true,
              },
            });

            panels.forEach((panel, index) => {
              const image = panel.querySelector<HTMLElement>(".imm-img");
              const items = panel.querySelectorAll<HTMLElement>(".imm-anim");

              if (index === 0) {
                if (image) {
                  timeline.fromTo(image, { scale: 1.12 }, { scale: 1.02, duration: 1.6, ease: "none" }, 0);
                }
                return;
              }

              const start = index;
              timeline
                .to(panels[index - 1], { autoAlpha: 0, duration: 1, ease: "power2.inOut" }, start - 0.4)
                .to(panel, { autoAlpha: 1, duration: 1, ease: "power2.inOut" }, start - 0.4);

              if (image) {
                timeline.fromTo(
                  image,
                  { scale: 1.16 },
                  { scale: 1.02, duration: 2.1, ease: "none" },
                  start - 0.45,
                );
              }
              if (items.length > 0) {
                timeline.to(
                  items,
                  {
                    y: 0,
                    autoAlpha: 1,
                    duration: 0.9,
                    stagger: 0.09,
                    ease: "power3.out",
                  },
                  start - 0.2,
                );
              }
            });

            // Pequeno intervalo no fim para a última mensagem "respirar".
            timeline.to({}, { duration: 0.7 });
          });
        }, sectionRef);

        cleanup = () => ctx.revert();
      } catch (error) {
        console.error("[immersive] Não foi possível iniciar o ScrollTrigger:", error);
      }
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [slides.length]);

  if (slides.length === 0) return null;

  return (
    <div className="relative bg-ink-950">
      {/* Versão desktop com pin + ScrollTrigger */}
      <div className="immersive-pinned">
        <section
          ref={sectionRef}
          aria-label="Experiências que ficam para sempre"
          style={{ height: `${slides.length * 100}vh` }}
          className="relative w-full"
        >
          <div className="imm-stage relative h-screen w-full overflow-hidden bg-ink-950">
            {slides.map((slide, index) => (
              <div
                key={`${slide.image}-${index}`}
                className="imm-panel absolute inset-0"
                style={{ opacity: index === 0 ? 1 : 0, visibility: index === 0 ? "visible" : "hidden" }}
              >
                <SmartImage
                  src={slide.image}
                  alt={`${slide.location} — ${slide.eyebrow}`}
                  fill
                  sizes="100vw"
                  className="imm-img object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/35 to-ink-950/25" />
                <div className="absolute inset-0 bg-gradient-to-r from-ink-950/80 via-ink-950/20 to-transparent" />

                <div className="container-x relative flex h-full flex-col justify-end pb-24 pt-32 sm:pb-28">
                  <div className="imm-anim flex items-center gap-4">
                    <span className="font-sans text-[11px] font-bold tracking-[0.28em] text-brand-amber">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span aria-hidden="true" className="h-px w-10 bg-brand-amber/70" />
                    <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-ivory/90 backdrop-blur-md">
                      {slide.eyebrow} · {slide.location}
                    </span>
                  </div>
                  <h2 className="imm-anim mt-6 max-w-5xl font-display text-[clamp(3rem,6.8vw,6.4rem)] font-medium leading-[0.95] tracking-[-0.025em] text-ivory">
                    {slide.title}{" "}
                    <span className="block font-normal italic text-brand-amber sm:inline">{slide.highlight}</span>
                  </h2>
                </div>

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-20 right-8 font-display text-[11rem] font-medium italic leading-none text-white/[0.08] lg:right-16"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Versão mobile / prefers-reduced-motion: painéis estáticos */}
      <div className="immersive-fallback">
        {slides.map((slide, index) => (
          <section
            key={`fallback-${slide.image}-${index}`}
            aria-label={`${slide.eyebrow}: ${slide.title} ${slide.highlight}`}
            className="relative flex h-[78svh] min-h-[520px] w-full items-end overflow-hidden"
          >
            <SmartImage
              src={slide.image}
              alt={`${slide.location} — ${slide.eyebrow}`}
              fill
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/45 to-ink-950/20" />
            <div className="container-x relative pb-14 pt-28">
              <div className="flex items-center gap-3">
                <span className="font-sans text-[11px] font-bold tracking-[0.28em] text-brand-amber">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span aria-hidden="true" className="h-px w-8 bg-brand-amber/70" />
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-ivory/90 backdrop-blur-md">
                  {slide.eyebrow} · {slide.location}
                </span>
              </div>
              <h2 className="mt-5 font-display text-[clamp(2.4rem,9vw,3.8rem)] font-medium leading-[0.98] tracking-[-0.02em] text-ivory">
                {slide.title}{" "}
                <span className="block font-normal italic text-brand-amber">{slide.highlight}</span>
              </h2>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
