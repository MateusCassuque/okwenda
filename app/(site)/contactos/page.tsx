import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { WHATSAPP_DEFAULT_MESSAGE, whatsappUrl } from "@/lib/constants";
import { getSettings } from "@/lib/data/content";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Contactos",
  description:
    "Fale com a Okwenda — Agência de Turismo. Telefone e WhatsApp +244 947 823 260, Nossa Senhora do Monte, Lubango, Huíla. Abertos 24 horas por dia.",
  path: "/contactos",
});

export default async function ContactosPage() {
  const settings = await getSettings();
  const contact = settings.site_contact;
  const telHref = `tel:${contact.phone.replace(/\s/g, "")}`;
  const whatsappHref = whatsappUrl(contact.whatsapp, WHATSAPP_DEFAULT_MESSAGE);

  const cards = [
    {
      icon: Phone,
      label: "Telefone",
      value: contact.phone_display,
      detail: "Ligue-nos a qualquer hora do dia.",
      href: telHref,
      cta: "Ligar agora",
      external: false,
    },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: contact.phone_display,
      detail: "A forma mais rápida de falar connosco.",
      href: whatsappHref,
      cta: "Abrir WhatsApp",
      external: true,
    },
    {
      icon: MapPin,
      label: "Endereço",
      value: contact.address,
      detail: contact.city,
      href: contact.map_url || undefined,
      cta: "Ver no mapa",
      external: true,
    },
    {
      icon: Clock,
      label: "Horário",
      value: contact.hours,
      detail: "Incluindo fins de semana e feriados.",
      href: undefined,
      cta: undefined,
      external: false,
    },
  ];

  return (
    <>
      <PageHero
        eyebrow="Contactos"
        title="Estamos aqui para"
        highlight="o ajudar a partir."
        description="Ligue, envie uma mensagem ou passe por nós em Lubango. Respondemos o mais breve possível — estamos disponíveis 24 horas por dia."
        image="/images/hero-lubango.jpg"
        crumbs={[{ label: "Início", href: "/" }, { label: "Contactos" }]}
      />

      <section className="bg-ivory-50 py-20 sm:py-28" aria-label="Formas de contacto">
        <div className="container-x">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((card, index) => {
              const Icon = card.icon;
              const inner = (
                <>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink-950 text-brand-amber transition duration-500 group-hover:bg-brand-amber group-hover:text-ink-950">
                    <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
                  </span>
                  <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.22em] text-slateink/70">
                    {card.label}
                  </p>
                  <p className="mt-2 font-display text-[1.7rem] font-medium leading-[1.1] text-ink-950">{card.value}</p>
                  <p className="mt-2 text-[14px] leading-relaxed text-slateink">{card.detail}</p>
                  {card.cta ? (
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-[13px] font-bold text-brand-navy">
                      {card.cta}
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  ) : null}
                </>
              );

              return (
                <Reveal key={card.label} delay={index * 70} className="h-full">
                  {card.href ? (
                    <a
                      href={card.href}
                      {...(card.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group flex h-full flex-col rounded-[1.75rem] border border-ink-900/[0.07] bg-white p-7 shadow-card transition duration-500 hover:-translate-y-1 hover:border-brand-blue/25 hover:shadow-soft focus-visible:ring-2 focus-visible:ring-brand-blue"
                    >
                      {inner}
                    </a>
                  ) : (
                    <div className="group flex h-full flex-col rounded-[1.75rem] border border-ink-900/[0.07] bg-white p-7 shadow-card">
                      {inner}
                    </div>
                  )}
                </Reveal>
              );
            })}
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <div className="relative h-full min-h-[380px] overflow-hidden rounded-[2rem] border border-ink-900/[0.07] bg-mist shadow-card">
                {contact.map_embed_url ? (
                  <iframe
                    src={contact.map_embed_url}
                    title="Localização da Okwenda no Google Maps"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                    className="absolute inset-0 h-full w-full border-0"
                  />
                ) : (
                  <div className="flex h-full min-h-[380px] flex-col items-center justify-center p-8 text-center">
                    <MapPin className="h-10 w-10 text-brand-blue" aria-hidden="true" />
                    <p className="mt-4 max-w-sm font-display text-2xl text-ink-950">
                      {contact.address}, {contact.city}
                    </p>
                    <a href={contact.map_url || "#"} className="btn btn-navy mt-5" target="_blank" rel="noopener noreferrer">
                      Abrir no Google Maps
                    </a>
                  </div>
                )}
              </div>
            </Reveal>

            <Reveal delay={120} className="lg:col-span-5">
              <div className="relative flex h-full flex-col overflow-hidden rounded-[2rem] bg-ink-950 p-8 text-ivory shadow-soft sm:p-10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-brand-amber/15 blur-3xl"
                />
                <p className="eyebrow text-brand-amber">
                  <span aria-hidden="true" className="h-px w-8 bg-brand-amber" />
                  Vamos planear?
                </p>
                <h2 className="mt-5 font-display text-[clamp(2.2rem,3.6vw,3rem)] font-medium leading-[1] tracking-[-0.015em]">
                  Conte-nos o que tem em mente.
                </h2>
                <p className="mt-4 text-pretty text-[15px] leading-relaxed text-ivory/65">
                  Preencha o formulário de orçamento com os detalhes da viagem e receba uma proposta personalizada, sem
                  compromisso. Se preferir, fale connosco directamente pelo WhatsApp.
                </p>

                <div className="mt-8 flex flex-col gap-3">
                  <Link href="/orcamento" className="btn btn-primary btn-lg group w-full">
                    Pedir orçamento
                    <ArrowRight
                      className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-light btn-lg w-full"
                  >
                    <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />
                    Falar no WhatsApp
                  </a>
                </div>

                <dl className="mt-auto grid gap-4 border-t border-white/10 pt-8 text-[14px] sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-ivory/40">Telefone</dt>
                    <dd className="mt-1 font-semibold text-ivory">
                      <a href={telHref} className="hover:text-brand-amber">
                        {contact.phone_display}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-ivory/40">Localização</dt>
                    <dd className="mt-1 text-ivory/80">
                      {contact.address}, {contact.city}
                    </dd>
                  </div>
                </dl>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
