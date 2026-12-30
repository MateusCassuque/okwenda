import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SmartImage } from "@/components/ui/smart-image";
import type { HomeCtaSettings, SiteContactSettings } from "@/types";

interface FinalCtaProps {
  cta: HomeCtaSettings;
  contact?: Pick<SiteContactSettings, "phone" | "phone_display">;
}

export function FinalCta({ cta, contact }: FinalCtaProps) {
  return (
    <section className="relative isolate overflow-hidden bg-ink-950 text-ivory" aria-labelledby="cta-final-titulo">
      <SmartImage
        src={cta.image}
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-ink-950/45" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-ink-950/30" />
      <div className="absolute inset-0 bg-grain opacity-[0.05] mix-blend-overlay" aria-hidden="true" />

      <div className="container-x relative flex min-h-[68vh] flex-col justify-center py-24 sm:min-h-[72vh] sm:py-28">
        <Reveal className="max-w-3xl">
          <p className="eyebrow text-brand-amber">
            <span aria-hidden="true" className="h-px w-8 bg-brand-amber" />
            {cta.eyebrow}
          </p>
          <h2
            id="cta-final-titulo"
            className="mt-6 font-display text-[clamp(2.7rem,6.4vw,5.6rem)] font-medium leading-[0.94] tracking-[-0.025em] text-ivory"
          >
            {cta.title}{" "}
            <span className="block font-normal italic text-brand-amber sm:inline">{cta.highlight}</span>
          </h2>
          <p className="mt-6 max-w-xl text-pretty text-[16px] leading-relaxed text-ivory/75 sm:text-[17px]">
            {cta.text}
          </p>
        </Reveal>

        <Reveal delay={150} className="mt-9 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
          <Link href={cta.button_href || "/orcamento"} className="btn btn-primary btn-lg group">
            {cta.button_label || "Solicitar proposta de viagem"}
            <ArrowRight
              className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
          {contact ? (
            <a
              href={`tel:${contact.phone.replace(/\s/g, "")}`}
              className="inline-flex items-center gap-2.5 rounded-full px-2 py-2 text-[15px] font-semibold text-ivory/85 transition-colors hover:text-brand-amber"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5">
                <Phone className="h-[17px] w-[17px] text-brand-amber" aria-hidden="true" />
              </span>
              Ou ligue-nos: {contact.phone_display}
            </a>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}
