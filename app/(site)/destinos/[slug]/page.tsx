import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, MessageCircle, Plane } from "lucide-react";
import { DestinationCard } from "@/components/cards/destination-card";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { WHATSAPP_DEFAULT_MESSAGE, whatsappUrl } from "@/lib/constants";
import { getDestinationBySlug, getPublishedDestinations, getPublishedServices, getSettings } from "@/lib/data/content";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

interface DestinationPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: DestinationPageProps): Promise<Metadata> {
  const { slug } = await params;
  const destination = await getDestinationBySlug(slug);
  if (!destination) {
    return buildPageMetadata({
      title: "Destino não encontrado",
      description: "O destino que procura não está disponível.",
      path: `/destinos/${slug}`,
      noIndex: true,
    });
  }
  return buildPageMetadata({
    title: `${destination.name} — Destino`,
    description: destination.description.slice(0, 160),
    path: `/destinos/${destination.slug}`,
    image: destination.image_url,
  });
}

const INCLUDED = [
  "Transporte até ao destino, com a melhor ligação e horários",
  "Reserva de hotéis, guesthouses e lodges seleccionados",
  "Guias locais e experiências à medida do seu ritmo",
  "Roteiros desenhados ao detalhe, com dias e paragens a definir",
  "Seguro de viagem e assistência antes e durante a partida",
];

export default async function DestinationDetailPage({ params }: DestinationPageProps) {
  const { slug } = await params;
  const [destination, destinations, services, settings] = await Promise.all([
    getDestinationBySlug(slug),
    getPublishedDestinations(),
    getPublishedServices(),
    getSettings(),
  ]);

  if (!destination) notFound();

  const contact = settings.site_contact;
  const others = destinations.filter((item) => item.id !== destination.id).slice(0, 3);
  const budgetHref = `/orcamento?destino=${encodeURIComponent(destination.name)}`;
  const whatsappHref = whatsappUrl(
    contact.whatsapp,
    `Olá, Okwenda! Gostaria de um orçamento para uma viagem para ${destination.name}.`,
  );

  return (
    <>
      <PageHero
        eyebrow={destination.country}
        title={destination.name}
        description={destination.description}
        image={destination.image_url}
        crumbs={[
          { label: "Início", href: "/" },
          { label: "Destinos", href: "/destinos" },
          { label: destination.name },
        ]}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link href={budgetHref} className="btn btn-primary btn-lg group">
            Pedir orçamento para {destination.name}
            <ArrowRight
              className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline-light btn-lg"
          >
            <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />
            Falar no WhatsApp
          </a>
        </div>
      </PageHero>

      <section className="bg-ivory-50 py-20 sm:py-28" aria-label={`Informações sobre ${destination.name}`}>
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow text-brand-blue">
                <span aria-hidden="true" className="h-px w-8 bg-brand-blue" />
                Descubra {destination.name}
              </p>
              <h2 className="mt-5 font-display text-[clamp(2.2rem,4.2vw,3.5rem)] font-medium leading-[0.98] tracking-[-0.02em] text-ink-950">
                A sua viagem a {destination.name},{" "}
                <span className="block font-normal italic text-brand-navy sm:inline">planeada ao detalhe.</span>
              </h2>
              <p className="mt-6 text-pretty text-[17px] leading-relaxed text-ink-800">{destination.description}</p>
              <p className="mt-4 text-pretty text-[15.5px] leading-relaxed text-slateink">
                Da escolha do transporte às reservas de alojamento e às experiências no destino, a Okwenda acompanha-o
                em cada etapa. Diga-nos as datas, o número de pessoas e o estilo de viagem — nós tratamos de transformar
                o plano num itinerário real, claro e sem surpresas.
              </p>
            </Reveal>

            <Reveal delay={120} className="mt-10">
              <div className="rounded-[1.75rem] border border-ink-900/[0.07] bg-white p-7 shadow-card sm:p-9">
                <h3 className="font-display text-[1.9rem] font-medium leading-tight text-ink-950">
                  O que podemos organizar para si
                </h3>
                <ul className="mt-6 space-y-4">
                  {INCLUDED.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-[15px] leading-relaxed text-ink-800">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-col gap-3 border-t border-ink-900/10 pt-7 sm:flex-row">
                  <Link href={budgetHref} className="btn btn-navy group flex-1">
                    Planear a minha viagem
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline flex-1"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Tirar dúvidas
                  </a>
                </div>
              </div>
            </Reveal>
          </div>

          <aside className="lg:col-span-5 lg:col-start-8">
            <Reveal delay={80}>
              <div className="lg:sticky lg:top-28">
                <div className="relative overflow-hidden rounded-[1.75rem] bg-ink-950 p-8 text-ivory shadow-soft">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-amber/15 blur-2xl"
                  />
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-amber text-ink-950">
                    <Plane className="h-[22px] w-[22px]" aria-hidden="true" />
                  </span>
                  <p className="mt-6 font-display text-[2rem] font-medium leading-[1.05]">
                    Pronto para partir para {destination.name}?
                  </p>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-ivory/65">
                    Envie-nos o seu pedido e receba uma proposta personalizada, sem compromisso.
                  </p>
                  <Link href={budgetHref} className="btn btn-primary btn-lg group mt-7 w-full">
                    Pedir orçamento
                    <ArrowRight
                      className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                  <div className="mt-6 space-y-1 border-t border-white/10 pt-6 text-[14px] text-ivory/70">
                    <p>
                      <span className="text-ivory/45">Telefone:</span>{" "}
                      <a
                        href={`tel:${contact.phone.replace(/\s/g, "")}`}
                        className="font-semibold text-ivory hover:text-brand-amber"
                      >
                        {contact.phone_display}
                      </a>
                    </p>
                    <p>
                      <span className="text-ivory/45">Horário:</span> {contact.hours}
                    </p>
                  </div>
                </div>

                {services.length > 0 ? (
                  <div className="mt-5 rounded-[1.75rem] border border-ink-900/[0.07] bg-white p-7 shadow-card">
                    <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-slateink/70">
                      Serviços que pode incluir
                    </p>
                    <ul className="mt-4 space-y-2.5">
                      {services.slice(0, 5).map((service) => (
                        <li key={service.id}>
                          <Link
                            href={`/servicos#${service.id}`}
                            className="group inline-flex items-center gap-2 text-[14.5px] font-semibold text-ink-800 transition-colors hover:text-brand-blue"
                          >
                            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-brand-amber" />
                            {service.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </Reveal>
          </aside>
        </div>
      </section>

      {others.length > 0 ? (
        <section className="bg-ivory-100 py-20 sm:py-24" aria-labelledby="outros-destinos">
          <div className="container-x">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow text-brand-blue">
                  <span aria-hidden="true" className="h-px w-8 bg-brand-blue" />
                  Continue a sonhar
                </p>
                <h2
                  id="outros-destinos"
                  className="mt-4 font-display text-[clamp(2rem,3.8vw,3rem)] font-medium leading-none tracking-[-0.02em] text-ink-950"
                >
                  Outros destinos para explorar
                </h2>
              </div>
              <Link href="/destinos" className="link-underline text-[14px] font-bold">
                Ver todos os destinos
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((other, index) => (
                <Reveal key={other.id} delay={index * 80}>
                  <DestinationCard destination={other} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
