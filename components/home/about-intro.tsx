import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SmartImage } from "@/components/ui/smart-image";
import type { HomeAboutSettings } from "@/types";

const PILLARS = ["Atendimento personalizado", "Acompanhamento 24 horas por dia", "Soluções completas para viajar"];

export function AboutIntro({ about }: { about: HomeAboutSettings }) {
  return (
    <section className="relative overflow-hidden bg-ivory-50 py-24 sm:py-32" aria-labelledby="sobre-titulo">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-brand-blue/[0.06] blur-3xl"
      />
      <div className="container-x relative grid items-center gap-16 lg:grid-cols-12 lg:gap-10">
        {/* Composição de imagens */}
        <Reveal className="order-2 lg:order-1 lg:col-span-6">
          <div className="relative mx-auto max-w-[560px] pb-14 pr-6 sm:pb-16 sm:pr-10 lg:mx-0">
            <div className="absolute -left-5 -top-5 hidden h-28 w-28 rounded-[1.75rem] border border-brand-amber/40 sm:block" />
            <div className="relative aspect-[4/4.7] overflow-hidden rounded-[2.25rem] bg-ink-900 shadow-soft">
              <SmartImage
                src={about.image_primary}
                alt="Viajante a preparar o próximo destino"
                fill
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/35 via-transparent to-transparent" />
            </div>

            <div className="absolute -bottom-0 right-0 w-[54%] overflow-hidden rounded-[1.5rem] border-[6px] border-ivory-50 bg-ink-900 shadow-card sm:right-2">
              <div className="relative aspect-[4/3.1]">
                <SmartImage
                  src={about.image_secondary}
                  alt="Planeamento de uma viagem à medida"
                  fill
                  sizes="(min-width: 1024px) 22vw, 45vw"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="absolute -left-2 bottom-0 inline-flex max-w-[270px] items-center gap-4 rounded-2xl bg-ink-950 p-4 pr-6 text-ivory shadow-soft sm:-left-6 sm:p-5 sm:pr-7">
              <span className="font-display text-[3.2rem] font-medium leading-none text-brand-amber" aria-hidden="true">
                {about.badge_value}
              </span>
              <span className="text-[13px] font-medium leading-snug text-ivory/80">{about.badge_label}</span>
            </div>
          </div>
        </Reveal>

        {/* Texto */}
        <div className="order-1 lg:order-2 lg:col-span-5 lg:col-start-8">
          <Reveal>
            <p className="eyebrow text-brand-blue">
              <span aria-hidden="true" className="h-px w-8 bg-brand-blue" />
              {about.eyebrow}
            </p>
            <h2
              id="sobre-titulo"
              className="mt-5 font-display text-[clamp(2.35rem,4.4vw,3.9rem)] font-medium leading-[0.98] tracking-[-0.02em] text-ink-950"
            >
              {about.title}{" "}
              <span className="block font-normal italic text-brand-navy sm:inline">{about.highlight}</span>
            </h2>
          </Reveal>

          <Reveal delay={120}>
            <div className="mt-7 space-y-5">
              {about.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={
                    index === 0
                      ? "text-pretty text-[17px] leading-relaxed text-ink-800"
                      : "text-pretty text-[15px] leading-relaxed text-slateink"
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </Reveal>

          <Reveal delay={200}>
            <ul className="mt-8 space-y-3">
              {PILLARS.map((pillar) => (
                <li key={pillar} className="flex items-center gap-3 text-[14px] font-semibold text-ink-800">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
                    <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                  </span>
                  {pillar}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={260}>
            <Link
              href={about.cta_href || "/sobre"}
              className="link-underline group mt-9 inline-flex text-[15px] font-bold text-ink-950 hover:text-brand-navy"
            >
              {about.cta_label || "Conheça a Okwenda"}
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
