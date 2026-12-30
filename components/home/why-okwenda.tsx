import Link from "next/link";
import { ArrowRight, Clock, Globe2, HeartHandshake, Layers } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

const REASONS = [
  {
    icon: HeartHandshake,
    title: "Atendimento próximo e personalizado",
    description:
      "Ouvimos o que procura antes de apresentar qualquer proposta. Cada viagem é pensada à sua medida, com uma pessoa de referência a acompanhar todo o processo.",
  },
  {
    icon: Layers,
    title: "Todos os serviços num só lugar",
    description:
      "Roteiros, hotéis, transporte, guias e seguros: encontra tudo na Okwenda, sem andar de balcão em balcão nem perder horas em pesquisas.",
  },
  {
    icon: Globe2,
    title: "Conhecimento local, de porta a porta",
    description:
      "Estamos em Lubango e conhecemos as estradas, as praias, os miradouros e os hotéis do país — é esse conhecimento que coloca ao seu serviço.",
  },
  {
    icon: Clock,
    title: "Disponíveis quando precisar",
    description:
      "Imprevistos não avisam. Por isso, mantemo-nos contactáveis 24 horas por dia, todos os dias, antes, durante e depois da sua viagem.",
  },
];

export function WhyOkwenda() {
  return (
    <section className="relative overflow-hidden bg-ivory-50 py-24 sm:py-32" aria-labelledby="porque-titulo">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Reveal>
              <p className="eyebrow text-brand-blue">
                <span aria-hidden="true" className="h-px w-8 bg-brand-blue" />
                Porquê a Okwenda?
              </p>
              <h2
                id="porque-titulo"
                className="mt-5 font-display text-[clamp(2.35rem,4.4vw,3.9rem)] font-medium leading-[0.98] tracking-[-0.02em] text-ink-950"
              >
                Viajar bem começa com{" "}
                <span className="block font-normal italic text-brand-navy sm:inline">boas escolhas.</span>
              </h2>
              <p className="mt-6 max-w-md text-pretty text-[15.5px] leading-relaxed text-slateink">
                Escolher uma agência é confiar-lhe algo precioso: o seu tempo, o seu dinheiro e os seus planos. É por
                isso que fazemos questão de estar presentes em cada detalhe.
              </p>
              <Link href="/sobre" className="btn btn-navy group mt-8">
                Conheça-nos melhor
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </Reveal>

            <Reveal delay={160} className="mt-10 hidden lg:block">
              <div className="relative overflow-hidden rounded-[1.75rem] bg-ink-950 p-7 text-ivory">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-brand-amber/15 blur-2xl"
                />
                <p className="font-display text-[1.7rem] leading-snug text-ivory">
                  “Okwenda” significa{" "}
                  <span className="font-normal italic text-brand-amber">caminhar</span>, em Umbundu.
                </p>
                <p className="mt-3 text-[14px] leading-relaxed text-ivory/60">
                  É esse o convite que fazemos a quem entra em contacto connosco: dar o próximo passo, com alguém ao
                  lado.
                </p>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <ul className="border-t border-ink-900/10">
            {REASONS.map((reason, index) => {
              const Icon = reason.icon;
              return (
                <Reveal as="li" key={reason.title} delay={index * 80} className="border-b border-ink-900/10">
                  <div className="group relative -mx-4 grid grid-cols-[auto_1fr] gap-5 rounded-2xl px-4 py-8 transition-colors duration-300 hover:bg-white/70 sm:gap-7 sm:py-9">
                    <div className="flex flex-col items-center gap-3">
                      <span className="font-display text-[1.35rem] italic leading-none text-brand-blue/70">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ink-950 text-brand-amber transition duration-500 group-hover:bg-brand-blue group-hover:text-white">
                        <Icon className="h-[20px] w-[20px]" aria-hidden="true" />
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display text-[1.65rem] font-medium leading-[1.1] tracking-[-0.01em] text-ink-950 sm:text-[1.85rem]">
                        {reason.title}
                      </h3>
                      <p className="mt-2.5 text-pretty text-[14.5px] leading-relaxed text-slateink">
                        {reason.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
