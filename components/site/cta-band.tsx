import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import type { SiteContactSettings } from "@/types";

interface CtaBandProps {
  eyebrow?: string;
  title: string;
  highlight: string;
  text?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  contact?: Pick<SiteContactSettings, "phone" | "phone_display">;
}

export function CtaBand({
  eyebrow = "Vamos planear a sua viagem?",
  title,
  highlight,
  text,
  primaryLabel = "Pedir orçamento",
  primaryHref = "/orcamento",
  secondaryLabel,
  secondaryHref = "/contactos",
  contact,
}: CtaBandProps) {
  return (
    <section className="bg-ivory-50 py-16 sm:py-24" aria-label="Próximo passo">
      <div className="container-x">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-ink-950 px-7 py-12 text-ivory shadow-soft sm:rounded-[2.5rem] sm:px-12 sm:py-16 lg:px-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-blue/25 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-brand-amber/15 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 bottom-0 select-none font-display text-[16rem] italic leading-none text-white/[0.035]"
            >
              okwenda
            </div>

            <div className="relative grid items-end gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="eyebrow text-brand-amber">
                  <span aria-hidden="true" className="h-px w-8 bg-brand-amber" />
                  {eyebrow}
                </p>
                <h2 className="mt-5 max-w-2xl font-display text-[clamp(2.3rem,4.6vw,3.9rem)] font-medium leading-[0.98] tracking-[-0.02em]">
                  {title}{" "}
                  <span className="block font-normal italic text-brand-amber sm:inline">{highlight}</span>
                </h2>
                {text ? (
                  <p className="mt-4 max-w-xl text-pretty text-[15px] leading-relaxed text-ivory/65">{text}</p>
                ) : null}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:flex-col lg:items-stretch xl:flex-row xl:items-center xl:justify-end">
                <Link href={primaryHref} className="btn btn-primary btn-lg group justify-center">
                  {primaryLabel}
                  <ArrowRight
                    className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
                {secondaryLabel ? (
                  <Link href={secondaryHref} className="btn btn-outline-light btn-lg justify-center">
                    {secondaryLabel}
                  </Link>
                ) : contact ? (
                  <a
                    href={`tel:${contact.phone.replace(/\s/g, "")}`}
                    className="inline-flex items-center justify-center gap-2.5 rounded-full border border-white/20 px-5 py-3.5 text-[15px] font-semibold text-ivory/85 transition duration-300 hover:border-brand-amber hover:text-brand-amber"
                  >
                    <Phone className="h-[17px] w-[17px] text-brand-amber" aria-hidden="true" />
                    {contact.phone_display}
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
