import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, MessageCircle } from "lucide-react";
import { CtaBand } from "@/components/site/cta-band";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { ServiceIcon } from "@/components/ui/service-icon";
import { SmartImage } from "@/components/ui/smart-image";
import { WHATSAPP_DEFAULT_MESSAGE, whatsappUrl } from "@/lib/constants";
import { getPublishedServices, getSettings } from "@/lib/data/content";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Serviços",
  description:
    "Roteiros e pacotes nacionais, hotéis, transporte e transfers, guias locais, passagens aéreas, viagens de negócios e seguros: tudo na Okwenda, em Lubango.",
  path: "/servicos",
});

export default async function ServicosPage() {
  const [services, settings] = await Promise.all([getPublishedServices(), getSettings()]);
  const contact = settings.site_contact;

  return (
    <>
      <PageHero
        eyebrow="Serviços"
        title="Tudo para a sua viagem,"
        highlight="tratado ao detalhe."
        description="Quer seja um roteiro, um hotel, um transporte ou um guia, encontra na Okwenda um interlocutor único para todas as etapas."
        image="/images/servico-pacotes.jpg"
        crumbs={[{ label: "Início", href: "/" }, { label: "Serviços" }]}
      />

      <section className="bg-ivory-50 py-20 sm:py-28" aria-label="Lista de serviços">
        <div className="container-x">
          <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-brand-blue">
                <span aria-hidden="true" className="h-px w-8 bg-brand-blue" />
                O que fazemos
              </p>
              <h2 className="mt-4 max-w-xl font-display text-[clamp(2.1rem,4vw,3.2rem)] font-medium leading-[1] tracking-[-0.02em] text-ink-950">
                Soluções completas, do primeiro quilómetro ao regresso
              </h2>
            </div>
            <p className="max-w-sm text-[14.5px] leading-relaxed text-slateink">
              Escolha o serviço que precisa ou combine vários. Tratamos de tudo de forma integrada, para que só tenha de
              fazer as malas.
            </p>
          </div>

          {services.length === 0 ? (
            <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-ink-900/15 bg-white px-6 py-20 text-center">
              <h3 className="font-display text-3xl text-ink-950">Serviços em atualização</h3>
              <p className="mt-2 max-w-md text-[14.5px] leading-relaxed text-slateink">
                Entretanto, fale connosco: teremos todo o gosto em ajudar com o que precisa.
              </p>
              <Link href="/contactos" className="btn btn-navy mt-7">
                Contactar a Okwenda
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {services.map((service, index) => {
                const reversed = index % 2 === 1;
                return (
                  <Reveal key={service.id}>
                    <article
                      id={service.id}
                      className="grid scroll-mt-32 gap-7 rounded-[2rem] border border-ink-900/[0.07] bg-white p-5 shadow-card sm:p-7 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-8"
                    >
                      <div
                        className={
                          reversed
                            ? "relative aspect-[16/10] overflow-hidden rounded-[1.5rem] bg-ink-900 lg:order-2 lg:col-span-5"
                            : "relative aspect-[16/10] overflow-hidden rounded-[1.5rem] bg-ink-900 lg:col-span-5"
                        }
                      >
                        <SmartImage
                          src={service.image_url}
                          alt={service.title}
                          fill
                          sizes="(min-width: 1024px) 38vw, 92vw"
                          className="object-cover transition-transform duration-[1.2s] ease-premium hover:scale-[1.04]"
                        />
                        <span className="absolute left-4 top-4 font-sans text-[11px] font-bold tracking-[0.24em] text-white/80 [text-shadow:0_1px_10px_rgba(0,0,0,0.45)]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <div className={reversed ? "lg:order-1 lg:col-span-7" : "lg:col-span-7"}>
                        <div className="flex items-center gap-3">
                          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ink-950 text-brand-amber">
                            <ServiceIcon name={service.icon} className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span className="font-sans text-[11px] font-bold uppercase tracking-[0.22em] text-slateink/70">
                            Serviço Okwenda
                          </span>
                        </div>
                        <h2 className="mt-5 font-display text-[clamp(2rem,3.3vw,2.8rem)] font-medium leading-[1.02] tracking-[-0.015em] text-ink-950">
                          {service.title}
                        </h2>
                        <p className="mt-4 max-w-2xl text-pretty text-[15.5px] leading-relaxed text-slateink">
                          {service.description}
                        </p>
                        <div className="mt-6 flex flex-wrap items-center gap-3">
                          <Link
                            href={`/orcamento?servico=${encodeURIComponent(service.title)}`}
                            className="btn btn-navy group"
                          >
                            Pedir este serviço
                            <ArrowRight
                              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </Link>
                          <a
                            href={whatsappUrl(
                              contact.whatsapp,
                              `Olá, Okwenda! Gostaria de mais informações sobre o serviço: ${service.title}.`,
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-ghost group text-ink-800"
                          >
                            <MessageCircle className="h-4 w-4 text-[#1FA855]" aria-hidden="true" />
                            Esclarecer dúvidas
                            <ArrowUpRight
                              className="h-3.5 w-3.5 opacity-50 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </a>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}

          <p className="mt-10 text-center text-[13.5px] text-slateink">
            Precisa de um serviço diferente?{" "}
            <a
              href={whatsappUrl(contact.whatsapp, WHATSAPP_DEFAULT_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-navy underline decoration-brand-navy/30 underline-offset-2 hover:decoration-brand-navy"
            >
              Fale connosco
            </a>
            .
          </p>
        </div>
      </section>

      <CtaBand
        title="Pronto para tratar da sua viagem?"
        highlight="Estamos aqui para ajudar."
        text="Envie-nos o seu pedido ou ligue-nos. Damos-lhe uma resposta clara e sem compromisso."
        primaryLabel="Pedir orçamento"
        primaryHref="/orcamento"
        contact={contact}
      />
    </>
  );
}
