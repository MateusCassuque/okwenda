import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface AdminPageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: React.ReactNode;
  backHref?: string;
  backLabel?: string;
}

export function AdminPageHeader({
  title,
  description,
  eyebrow,
  actions,
  backHref,
  backLabel = "Voltar",
}: AdminPageHeaderProps) {
  return (
    <div className="mb-7">
      {backHref ? (
        <Link
          href={backHref}
          className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-slateink transition-colors hover:text-brand-blue"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {backLabel}
        </Link>
      ) : null}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {eyebrow ? (
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.22em] text-brand-blue">{eyebrow}</p>
          ) : null}
          <h1 className="font-display text-[clamp(2rem,3.6vw,2.9rem)] font-medium leading-[1.02] tracking-[-0.02em] text-ink-950">
            {title}
          </h1>
          {description ? (
            <p className="mt-2 max-w-2xl text-pretty text-[14.5px] leading-relaxed text-slateink">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div> : null}
      </div>
    </div>
  );
}
