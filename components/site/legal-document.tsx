import { PageHero } from "@/components/site/page-hero";

interface LegalDocumentProps {
  title: string;
  highlight: string;
  description: string;
  crumbLabel: string;
  children: React.ReactNode;
}

export function LegalDocument({ title, highlight, description, crumbLabel, children }: LegalDocumentProps) {
  return (
    <>
      <PageHero
        eyebrow="Informação legal"
        title={title}
        highlight={highlight}
        description={description}
        image="/images/sobre-secundaria.jpg"
        crumbs={[{ label: "Início", href: "/" }, { label: crumbLabel }]}
      />
      <section className="bg-ivory-50 py-16 sm:py-24">
        <div className="container-x">
          <article className="mx-auto max-w-3xl rounded-[2rem] border border-ink-900/[0.07] bg-white p-7 shadow-card sm:p-12">
            <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-slateink/65">
              Última atualização: dezembro de 2026
            </p>
            <div className="legal-prose mt-8">{children}</div>
          </article>
        </div>
      </section>
    </>
  );
}
