import type { Metadata } from "next";
import { Compass, HeartHandshake, Route, ShieldCheck, Sparkles } from "lucide-react";
import { CtaBand } from "@/components/site/cta-band";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { SmartImage } from "@/components/ui/smart-image";
import { getSettings } from "@/lib/data/content";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Sobre nós",
  description:
    "Conheça a Okwenda, agência de turismo em Lubango, Huíla. Em Umbundu, okwenda significa caminhar — e é isso que fazemos consigo, em cada viagem.",
  path: "/sobre",
});

const VALUES = [
  {
    icon: HeartHandshake,
    title: "Proximidade",
    text: "Atendemos cada pessoa como se fosse a única. Ouvimos, esclarecemos dúvidas e mantemo-nos disponíveis antes, durante e depois da viagem.",
  },
  {
    icon: ShieldCheck,
    title: "Confiança",
    text: "Explicamos cada passo com clareza, sem letras pequenas. Sabe sempre o que está incluído, quanto custa e o que pode esperar.",
  },
  {
    icon: Sparkles,
    title: "Atenção ao detalhe",
    text: "Uma partida a horas, um hotel à altura do momento, um guia que conhece o caminho: são os detalhes que transformam uma viagem em memória.",
  },
];

const PROCESS = [
  {
    title: "Escutamos",
    text: "Começamos por perceber o que procura: destino, datas, companhia, orçamento e expectativas.",
  },
  {
    title: "Desenhamos",
    text: "Estudamos as opções disponíveis e montamos uma proposta personalizada, clara e comparável.",
  },
  {
    title: "Organizamos",
    text: "Tratamos de reservas, documentação e todos os detalhes logísticos para que nada falhe.",
  },
  {
    title: "Acompanhamos",
    text: "Partimos consigo. Do check-in ao regresso, tem alguém a quem ligar se precisar.",
  },
];

export default async function SobrePage() {
  const settings = await getSettings();
  const about = settings.home_about;
  const contact = settings.site_contact;

  return (
    <>
      <PageHero
        eyebrow="Sobre a Okwenda"
        title="Caminhamos consigo,"
        highlight="em cada viagem."
        description="Nascemos em Lubango com um propósito simples: tornar Angola mais próxima de quem sonha viajar — com cuidado, clareza e acompanhamento verdadeiro."
        image="/images/sobre-principal.jpg"
        crumbs={[{ label: "Início", href: "/" }, { label: "Sobre nós" }]}
      />

      {/* História */}
      <section className="relative overflow-hidden bg-ivory-50 py-24 sm:py-32" aria-labelledby="historia-titulo">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow text-brand-blue">
              <span aria-hidden="true" className="h-px w-8 bg-brand-blue" />
              Quem somos
            </p>
            <h2
              id="historia-titulo"
              className="mt-5 font-display text-[clamp(2.35rem,4.5vw,3.9rem)] font-medium leading-[0.98] tracking-[-0.02em] text-ink-950"
            >
              Uma agência de Lubango,{" "}
              <span className="block font-normal italic text-brand-navy">com Angola em mente.</span>
            </h2>

            <div className="relative mt-10 rounded-[1.75rem] bg-ink-950 p-7 text-ivory shadow-soft sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-brand-amber/15 blur-2xl"
              />
              <Compass className="h-7 w-7 text-brand-amber" aria-hidden="true" />
              <p className="mt-5 font-display text-[1.9rem] leading-[1.12] text-ivory">
                Em Umbundu, <span className="font-normal italic text-brand-amber">okwenda</span> significa caminhar.
              </p>
              <p className="mt-3 text-[14.5px] leading-relaxed text-ivory/65">
                É o que fazemos: ajudamos a dar o próximo passo, seja a primeira viagem pelo país ou a escapadinha
                há muito sonhada.
              </p>
            </div>
          </Reveal>

          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal>
              <div className="space-y-5">
                {about.paragraphs.map((paragraph, index) => (
                  <p
                    key={index}
                    className={
                      index === 0
                        ? "text-pretty text-[18px] leading-relaxed text-ink-800"
                        : "text-pretty text-[15.5px] leading-relaxed text-slateink"
                    }
                  >
                    {paragraph}
                  </p>
                ))}
                <p className="text-pretty text-[15.5px] leading-relaxed text-slateink">
                  Estamos em {contact.address}, em {contact.city.split("—")[0].trim()}, e trabalhamos com quem viaja
                  dentro de Angola. Seja um transporte, um hotel, um guia ou um roteiro completo, o nosso
                  compromisso é o mesmo: que viaje informado e tranquilo.
                </p>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-5 sm:grid-cols-5">
              <Reveal className="sm:col-span-3">
                <div className="relative aspect-[4/3.2] overflow-hidden rounded-[1.75rem] bg-ink-900 shadow-card">
                  <SmartImage
                    src={about.image_secondary}
                    alt="Planeamento de viagem com a Okwenda"
                    fill
                    sizes="(min-width: 1024px) 34vw, 90vw"
                    className="object-cover"
                  />
                </div>
              </Reveal>
              <Reveal delay={120} className="sm:col-span-2">
                <div className="relative aspect-[4/3.2] overflow-hidden rounded-[1.75rem] bg-ink-900 shadow-card sm:aspect-auto sm:h-full">
                  <SmartImage
                    src="/images/experiencia-memorias.jpg"
                    alt="Viagem inesquecível"
                    fill
                    sizes="(min-width: 1024px) 22vw, 90vw"
                    className="object-cover"
                  />
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Valores */}
      <section className="relative overflow-hidden bg-ink-950 py-24 text-ivory sm:py-28" aria-labelledby="valores-titulo">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 top-10 h-[420px] w-[420px] rounded-full bg-brand-blue/10 blur-3xl"
        />
        <div className="container-x relative">
          <Reveal className="max-w-2xl">
            <p className="eyebrow text-brand-amber">
              <span aria-hidden="true" className="h-px w-8 bg-brand-amber" />
              O que nos move
            </p>
            <h2
              id="valores-titulo"
              className="mt-5 font-display text-[clamp(2.3rem,4.5vw,3.8rem)] font-medium leading-[0.98] tracking-[-0.02em] text-ivory"
            >
              Três princípios,{" "}
              <span className="font-normal italic text-brand-amber">uma só promessa.</span>
            </h2>
          </Reveal>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {VALUES.map((value, index) => {
              const Icon = value.icon;
              return (
                <Reveal key={value.title} delay={index * 100} className="h-full">
                  <div className="flex h-full flex-col rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-7 transition duration-500 hover:border-brand-amber/35 hover:bg-white/[0.07]">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-amber text-ink-950">
                      <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
                    </span>
                    <h3 className="mt-6 font-display text-[1.9rem] font-medium leading-none text-ivory">{value.title}</h3>
                    <p className="mt-3 text-pretty text-[14.5px] leading-relaxed text-ivory/62">{value.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Processo */}
      <section className="bg-ivory-50 py-24 sm:py-32" aria-labelledby="processo-titulo">
        <div className="container-x">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <Reveal className="max-w-2xl">
              <p className="eyebrow text-brand-blue">
                <span aria-hidden="true" className="h-px w-8 bg-brand-blue" />
                Como trabalhamos
              </p>
              <h2
                id="processo-titulo"
                className="mt-5 font-display text-[clamp(2.3rem,4.5vw,3.8rem)] font-medium leading-[0.98] tracking-[-0.02em] text-ink-950"
              >
                Do primeiro “olá” ao{" "}
                <span className="font-normal italic text-brand-navy">regresso a casa.</span>
              </h2>
            </Reveal>
            <Reveal delay={120}>
              <p className="max-w-sm text-pretty text-[15px] leading-relaxed text-slateink lg:text-right">
                Um processo simples e transparente, pensado para que saiba sempre em que ponto está a sua viagem.
              </p>
            </Reveal>
          </div>

          <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS.map((step, index) => (
              <Reveal as="li" key={step.title} delay={index * 80} className="h-full">
                <div className="relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-ink-900/[0.07] bg-white p-7 shadow-card">
                  <span className="font-display text-[3.4rem] font-medium italic leading-none text-brand-blue/20">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-5 font-display text-[1.85rem] font-medium leading-none text-ink-950">{step.title}</h3>
                  <p className="mt-3 text-pretty text-[14.5px] leading-relaxed text-slateink">{step.text}</p>
                  <span
                    aria-hidden="true"
                    className="mt-auto block pt-7"
                  >
                    <span className="flex items-center gap-1.5 text-brand-amber">
                      <span className="h-px w-5 bg-brand-amber" />
                      <Route className="h-4 w-4" />
                    </span>
                  </span>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <CtaBand
        title="Quer conhecer-nos melhor?"
        highlight="Fale connosco."
        text="Teremos todo o gosto em ouvir os seus planos e mostrar-lhe como podemos ajudar."
        primaryLabel="Pedir orçamento"
        primaryHref="/orcamento"
        secondaryLabel="Ver contactos"
        secondaryHref="/contactos"
        contact={contact}
      />
    </>
  );
}
