import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/utils";
import type { Destination } from "@/types";

interface DestinationCardProps {
  destination: Destination;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

export function DestinationCard({
  destination,
  className,
  priority = false,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
}: DestinationCardProps) {
  return (
    <Link
      href={`/destinos/${destination.slug}`}
      className={cn(
        "group relative block aspect-[3/4] overflow-hidden rounded-[1.75rem] bg-ink-950 text-ivory shadow-card outline-none ring-offset-4 ring-offset-ivory-50 transition-shadow duration-500 hover:shadow-[0_36px_80px_-36px_rgba(7,28,51,0.6)] focus-visible:ring-2 focus-visible:ring-brand-blue",
        className,
      )}
      aria-label={`Descobrir ${destination.name}, ${destination.country}`}
    >
      <SmartImage
        src={destination.image_url}
        alt={`${destination.name} — ${destination.country}`}
        fill
        priority={priority}
        sizes={sizes}
        className="object-cover transition-transform duration-[1.2s] ease-premium group-hover:scale-[1.07]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/35 to-ink-950/5" />
      <div className="absolute inset-0 bg-gradient-to-br from-ink-950/20 via-transparent to-transparent" />

      <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-ink-950/35 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-ivory/90 backdrop-blur-md">
        <MapPin className="h-3 w-3 text-brand-amber" aria-hidden="true" />
        {destination.country}
      </span>

      <span
        aria-hidden="true"
        className="absolute right-5 top-5 inline-flex h-10 w-10 translate-y-1 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white opacity-0 backdrop-blur-md transition-all duration-500 ease-premium group-hover:translate-y-0 group-hover:opacity-100"
      >
        <ArrowUpRight className="h-[18px] w-[18px]" />
      </span>

      <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
        <h3 className="font-display text-[2.1rem] font-medium leading-[1.02] tracking-[-0.015em] text-white sm:text-[2.35rem]">
          {destination.name}
        </h3>
        <p className="mt-2 line-clamp-2 max-w-[30ch] text-[13.5px] leading-relaxed text-ivory/70">
          {destination.description}
        </p>
        <span className="mt-4 inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-brand-amber">
          Explorar destino
          <span
            aria-hidden="true"
            className="h-px w-6 bg-brand-amber transition-all duration-500 ease-premium group-hover:w-10"
          />
        </span>
      </div>
    </Link>
  );
}
