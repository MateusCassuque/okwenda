import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SmartImage } from "@/components/ui/smart-image";

interface Crumb {
  label: string;
  href?: string;
}

interface PageHeroProps {
  eyebrow: string;
  title: string;
  highlight?: string;
  description?: string;
  image: string;
  crumbs?: Crumb[];
  children?: React.ReactNode;
}

export function PageHero({ eyebrow, title, highlight, description, image, crumbs, children }: PageHeroProps) {
  return (
    <section className="relative isolate flex min-h-[62svh] items-end overflow-hidden bg-ink-950 text-ivory sm:min-h-[68svh]">
      <SmartImage src={image} alt="" fill priority sizes="100vw" className="object-cover object-center" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/80 to-ink-950/30" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/20 to-ink-950/55" />
      <div className="absolute inset-0 bg-grain opacity-[0.05] mix-blend-overlay" aria-hidden="true" />

      <div className="container-x relative z-10 pb-16 pt-36 sm:pb-20 sm:pt-44">
        {crumbs && crumbs.length > 0 ? (
          <nav aria-label="Caminho de navegação" className="mb-7">
            <ol className="flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-ivory/55">
              {crumbs.map((crumb, index) => (
                <li key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1.5">
                  {index > 0 ? <ChevronRight className="h-3.5 w-3.5 text-ivory/30" aria-hidden="true" /> : null}
                  {crumb.href ? (
                    <Link href={crumb.href} className="transition-colors hover:text-brand-amber">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-ivory/85">
                      {crumb.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        <p className="eyebrow text-brand-amber">
          <span aria-hidden="true" className="h-px w-8 bg-brand-amber" />
          {eyebrow}
        </p>
        <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.6rem,6.2vw,5.2rem)] font-medium leading-[0.94] tracking-[-0.025em] text-ivory">
          {title}
          {highlight ? (
            <>
              {" "}
              <span className="block font-normal italic text-brand-amber sm:inline">{highlight}</span>
            </>
          ) : null}
        </h1>
        {description ? (
          <p className="mt-5 max-w-2xl text-pretty text-[15.5px] leading-relaxed text-ivory/75 sm:text-[17px]">
            {description}
          </p>
        ) : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </section>
  );
}
