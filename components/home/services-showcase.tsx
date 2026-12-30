import Link from "next/link";
import { ArrowRight, ArrowUpRight, Compass } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { ServiceIcon } from "@/components/ui/service-icon";
import { SmartImage } from "@/components/ui/smart-image";
import type { Service } from "@/types";

export function ServicesShowcase({ services }: { services: Service[] }) {
  if (services.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-ink-950 py-24 text-ivory sm:py-32" aria-labelledby="servicos-titulo">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-0 h-[520px] w-[520px] rounded-full bg-brand-blue/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 bottom-0 h-[420px] w-[420px] rounded-full bg-brand-amber/[0.07] blur-3xl"
      />

      <div className="container-x relative">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <Reveal className="max-w-2xl">
            <p className="eyebrow text-brand-amber">
              <span aria-hidden="true" className="h-px w-8 bg-brand-amber" />
              Os nossos serviços
            </p>
            <h2
              id="servicos-titulo"
              className="mt-5 font-display text-[clamp(2.35rem,4.6vw,4.1rem)] font-medium leading-[0.98] tracking-[-0.02em] text-ivory"
            >
              Tudo o que precisa para viajar,{" "}
              <span className="block font-normal italic text-brand-amber sm:inline">num só lugar.</span>
            </h2>
          </Reveal>

          <Reveal delay={120} className="max-w-md lg:text-right">
            <p className="text-pretty text-[15px] leading-relaxed text-ivory/60">
              Do primeiro contacto à última reserva, tratamos de cada etapa com atenção ao detalhe — para que só tenha
              de pensar em aproveitar a viagem.
            </p>
            <Link
              href="/servicos"
              className="group mt-6 inline-flex items-center gap-2 text-[14px] font-bold text-brand-amber transition-colors hover:text-white"
            >
              Conhecer todos os serviços
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <Reveal key={service.id} delay={(index % 3) * 90} className="h-full">
              <Link
                href={`/servicos#${service.id}`}
                className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.035] transition duration-500 ease-premium hover:-translate-y-1 hover:border-brand-amber/35 hover:bg-white/[0.07] hover:shadow-glow focus-visible:ring-2 focus-visible:ring-brand-amber"
              >
                <div className="relative aspect-[16/9.5] overflow-hidden">
                  <SmartImage
                    src={service.image_url}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
                    className="object-cover opacity-75 transition duration-[1.1s] ease-premium group-hover:scale-[1.06] group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/25 to-ink-950/5" />
                  <span className="absolute left-5 top-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-ink-950/60 text-brand-amber backdrop-blur-md transition duration-500 group-hover:bg-brand-amber group-hover:text-ink-950">
                    <ServiceIcon name={service.icon} className="h-[22px] w-[22px]" aria-hidden="true" />
                  </span>
                  <span className="absolute right-5 top-5 font-sans text-[11px] font-bold tracking-[0.24em] text-ivory/50">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-[1.7rem] font-medium leading-[1.08] tracking-[-0.01em] text-ivory">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-pretty text-[14px] leading-relaxed text-ivory/60">{service.description}</p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-6 text-[12px] font-bold uppercase tracking-[0.18em] text-brand-amber">
                    Saber mais
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}

          <Reveal delay={(services.length % 3) * 90} className="h-full">
            <div className="relative flex h-full min-h-[280px] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#f9ae1c] via-brand-amber to-[#e08c00] p-7 text-ink-950">
              <div
                aria-hidden="true"
                className="absolute -right-10 -top-10 h-44 w-44 rounded-full border-[22px] border-ink-950/[0.06]"
              />
              <div className="relative">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-ink-950 text-brand-amber">
                  <Compass className="h-[22px] w-[22px]" aria-hidden="true" />
                </span>
                <h3 className="mt-6 font-display text-[2rem] font-medium leading-[1.02] tracking-[-0.015em]">
                  Precisa de algo à medida?
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-950/75">
                  Desenhamos o roteiro perfeito para o seu ritmo, orçamento e datas. Conte-nos o que procura.
                </p>
              </div>
              <Link href="/orcamento" className="btn btn-navy group relative mt-7 w-full">
                Pedir uma proposta
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
