import { Quote, Star } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SmartImage } from "@/components/ui/smart-image";
import type { Testimonial } from "@/types";

/**
 * Só é apresentada quando existem testemunhos reais publicados no painel.
 * Nunca são inventados depoimentos.
 */
export function TestimonialsSection({ testimonials }: { testimonials: Testimonial[] }) {
  if (testimonials.length === 0) return null;

  return (
    <section className="bg-ivory-100 py-24 sm:py-32" aria-labelledby="testemunhos-titulo">
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow justify-center text-brand-blue">
            <span aria-hidden="true" className="h-px w-8 bg-brand-blue" />
            Testemunhos
            <span aria-hidden="true" className="h-px w-8 bg-brand-blue" />
          </p>
          <h2
            id="testemunhos-titulo"
            className="mt-5 font-display text-[clamp(2.35rem,4.6vw,3.9rem)] font-medium leading-[0.98] tracking-[-0.02em] text-ink-950"
          >
            Histórias de quem{" "}
            <span className="font-normal italic text-brand-navy">já partiu connosco.</span>
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.slice(0, 6).map((testimonial, index) => (
            <Reveal key={testimonial.id} delay={(index % 3) * 90} className="h-full">
              <figure className="relative flex h-full flex-col rounded-[1.75rem] border border-ink-900/[0.06] bg-ivory-50 p-7 shadow-card">
                <Quote className="h-8 w-8 text-brand-amber" aria-hidden="true" />
                <div className="mt-4 flex items-center gap-1" aria-label={`Avaliação: ${testimonial.rating} de 5`}>
                  {Array.from({ length: 5 }).map((_, starIndex) => (
                    <Star
                      key={starIndex}
                      className={
                        starIndex < testimonial.rating ? "h-4 w-4 fill-brand-amber text-brand-amber" : "h-4 w-4 text-ink-900/15"
                      }
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-pretty text-[15.5px] leading-relaxed text-ink-800">
                  {testimonial.testimonial}
                </blockquote>
                <figcaption className="mt-7 flex items-center gap-3 border-t border-ink-900/10 pt-5">
                  {testimonial.image_url ? (
                    <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-ink-900/10">
                      <SmartImage
                        src={testimonial.image_url}
                        alt=""
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </span>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-navy font-display text-lg font-semibold text-white"
                    >
                      {testimonial.client_name.trim().charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="text-[14px] font-bold text-ink-950">{testimonial.client_name}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
