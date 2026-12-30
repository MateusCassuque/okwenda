import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { DestinationCard } from "@/components/cards/destination-card";
import { CtaBand } from "@/components/site/cta-band";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { getPublishedDestinations, getSettings } from "@/lib/data/content";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Destinos",
  description:
    "Descubra os destinos nacionais que a Okwenda pode ajudar a planear: Lubango, Namibe, Lobito, Benguela, Luanda, Malanje, Huambo e M'banza Kongo.",
  path: "/destinos",
});

export default async function DestinosPage() {
  const [destinations, settings] = await Promise.all([getPublishedDestinations(), getSettings()]);

  return (
    <>
      <PageHero
        eyebrow="Destinos nacionais"
        title="Onde quer ir"
        highlight="a seguir?"
        description="Escolha o destino e nós tratamos do resto. Estas são algumas das paragens que podemos organizar consigo — e há sempre espaço para novas ideias."
        image="/images/hero-lubango.jpg"
        crumbs={[{ label: "Início", href: "/" }, { label: "Destinos" }]}
      />

      <section className="bg-ivory-50 py-20 sm:py-28" aria-label="Lista de destinos">
        <div className="container-x">
          <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-brand-blue">
                <span aria-hidden="true" className="h-px w-8 bg-brand-blue" />
                Inspiração para a sua próxima viagem
              </p>
              <h2 className="mt-4 max-w-xl font-display text-[clamp(2.1rem,4vw,3.2rem)] font-medium leading-[1] tracking-[-0.02em] text-ink-950">
                Destinos para todos os sonhos
              </h2>
            </div>
            <p className="max-w-sm text-[14.5px] leading-relaxed text-slateink">
              Não encontra o destino que procura? Diga-nos o que quer ver e criamos um roteiro à medida, seja no sul,
              no litoral ou no centro do país.
            </p>
          </div>

          {destinations.length === 0 ? (
            <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-ink-900/15 bg-white px-6 py-20 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
                <Compass className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-display text-3xl text-ink-950">Novos destinos em breve</h3>
              <p className="mt-2 max-w-md text-[14.5px] leading-relaxed text-slateink">
                Estamos a preparar as próximas sugestões. Entretanto, fale connosco: o lugar que procura pode ser o
                próximo a ser adicionado.
              </p>
              <Link href="/orcamento" className="btn btn-navy mt-7 group">
                Pedir orçamento
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {destinations.map((destination, index) => (
                <Reveal key={destination.id} delay={(index % 3) * 80}>
                  <DestinationCard destination={destination} priority={index < 3} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <CtaBand
        title="Não encontrou o seu destino?"
        highlight="Nós levamo-lo lá."
        text="Conte-nos aonde gostaria de ir. Procuramos as melhores opções de transporte, alojamento e experiências para esse destino."
        primaryLabel="Pedir proposta de viagem"
        primaryHref="/orcamento"
        secondaryLabel="Falar connosco"
        secondaryHref="/contactos"
        contact={settings.site_contact}
      />
    </>
  );
}
