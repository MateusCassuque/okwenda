import type { Metadata } from "next";
import { CheckCircle2, Clock, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { LeadForm } from "@/components/forms/lead-form";
import { PageHero } from "@/components/site/page-hero";
import { WHATSAPP_DEFAULT_MESSAGE, whatsappUrl } from "@/lib/constants";
import { getPublishedDestinations, getSettings } from "@/lib/data/content";
import { createFormToken } from "@/lib/security/form-token";
import { buildPageMetadata } from "@/lib/seo";
import { toDateInputValue } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Pedir orçamento de viagem",
  description:
    "Peça à Okwenda um orçamento sem compromisso para roteiros nacionais, hotéis, transporte, guias ou viagens de negócios. Respondemos rapidamente.",
  path: "/orcamento",
});

const STEPS = [
  {
    title: "Partilhe os seus planos",
    text: "Preencha o formulário com o destino, as datas e o número de passageiros.",
  },
  {
    title: "Receba uma proposta à medida",
    text: "A nossa equipa estuda as melhores opções e apresenta-lhe um orçamento claro.",
  },
  {
    title: "Confirme e só tenha de viajar",
    text: "Tratamos das reservas, do transporte e de todos os detalhes, e acompanhamos cada etapa até ao seu regresso.",
  },
];

const GUARANTEES = [
  "Pedido sem compromisso",
  "Proposta personalizada para o seu caso",
  "Apoio de uma equipa que fala a sua língua",
];

export default async function OrcamentoPage({
  searchParams,
}: {
  searchParams: Promise<{ destino?: string | string[]; servico?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawDestination = Array.isArray(params.destino) ? params.destino[0] : params.destino;
  const rawService = Array.isArray(params.servico) ? params.servico[0] : params.servico;
  const defaultDestination = (rawDestination ?? "").trim().slice(0, 120);
  const defaultService = (rawService ?? "").trim().slice(0, 120);

  const [settings, destinations] = await Promise.all([getSettings(), getPublishedDestinations()]);
  const contact = settings.site_contact;
  const token = createFormToken("lead");
  const minDate = toDateInputValue(new Date());
  const destinationNames = destinations.map((destination) => destination.name);

  return (
    <>
      <PageHero
        eyebrow="Orçamento"
        title="Peça o seu orçamento"
        highlight="sem compromisso."
        description="Diga-nos para onde quer ir e com quem viaja. Preparamos uma proposta clara e personalizada, com todo o acompanhamento da Okwenda."
        image="/images/cta-viagem.jpg"
        crumbs={[{ label: "Início", href: "/" }, { label: "Orçamento" }]}
      />

      <section className="relative bg-ivory-50 py-20 sm:py-28" aria-label="Formulário de pedido de orçamento">
        <div className="container-x grid items-start gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <p className="eyebrow text-brand-blue">
              <span aria-hidden="true" className="h-px w-8 bg-brand-blue" />
              Vamos planear juntos
            </p>
            <h2 className="mt-5 font-display text-[clamp(2.2rem,4.2vw,3.5rem)] font-medium leading-[0.98] tracking-[-0.02em] text-ink-950">
              A sua viagem começa com{" "}
              <span className="block font-normal italic text-brand-navy sm:inline">uma conversa.</span>
            </h2>
            <p className="mt-5 max-w-md text-pretty text-[15.5px] leading-relaxed text-slateink">
              Não há duas viagens iguais. Por isso, ouvimos primeiro o que procura e só depois desenhamos a solução —
              simples, transparente e ajustada ao seu ritmo.
            </p>

            <ol className="mt-9 space-y-6">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink-950 font-display text-lg italic text-brand-amber">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-[15.5px] font-bold text-ink-950">{step.title}</h3>
                    <p className="mt-1 text-[14px] leading-relaxed text-slateink">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <ul className="mt-9 space-y-3 border-t border-ink-900/10 pt-8">
              {GUARANTEES.map((item) => (
                <li key={item} className="flex items-center gap-3 text-[14px] font-semibold text-ink-800">
                  <CheckCircle2 className="h-[18px] w-[18px] shrink-0 text-brand-blue" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-9 rounded-[1.75rem] border border-ink-900/[0.07] bg-white p-6 shadow-card">
              <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-slateink/70">
                Prefere falar directamente?
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <a
                  href={whatsappUrl(contact.whatsapp, WHATSAPP_DEFAULT_MESSAGE)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn flex-1 bg-[#1FA855] text-white hover:bg-[#178f47]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  WhatsApp
                </a>
                <a
                  href={`tel:${contact.phone.replace(/\s/g, "")}`}
                  className="btn btn-outline flex-1"
                  aria-label={`Ligar para ${contact.phone_display}`}
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  {contact.phone_display}
                </a>
              </div>
              <p className="mt-4 flex items-center gap-2 text-[13px] text-slateink">
                <Clock className="h-4 w-4 text-brand-blue" aria-hidden="true" />
                {contact.hours}
              </p>
            </div>

            <p className="mt-5 flex items-start gap-2.5 text-[12.5px] leading-relaxed text-slateink">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" aria-hidden="true" />
              Os dados que partilhar são utilizados exclusivamente para responder ao seu pedido e nunca são vendidos a
              terceiros.
            </p>
          </div>

          <div id="formulario" className="scroll-mt-28 lg:col-span-7">
            <LeadForm
              initialToken={token}
              destinations={destinationNames}
              whatsapp={contact.whatsapp}
              phoneDisplay={contact.phone_display}
              defaultDestination={defaultDestination}
              defaultService={defaultService}
              minDate={minDate}
            />
          </div>
        </div>
      </section>
    </>
  );
}
