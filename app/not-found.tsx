import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, Home } from "lucide-react";

export const metadata = {
  title: "Página não encontrada",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ink-950 px-5 py-20 text-center text-ivory">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-brand-blue/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-brand-amber/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none text-center font-display text-[38vw] font-medium italic leading-none text-white/[0.035]"
      >
        404
      </div>

      <div className="relative">
        <Link href="/" aria-label="Okwenda — página inicial" className="relative mx-auto block h-[88px] w-[96px]">
          <Image
            src="/images/logo-okwenda-branco.png"
            alt="Okwenda — Agência de Turismo"
            fill
            priority
            sizes="96px"
            className="object-contain"
          />
        </Link>
        <p className="eyebrow mt-8 justify-center text-brand-amber">
          <span aria-hidden="true" className="h-px w-8 bg-brand-amber" />
          Erro 404
          <span aria-hidden="true" className="h-px w-8 bg-brand-amber" />
        </p>
        <h1 className="mt-5 font-display text-[clamp(2.6rem,7vw,5rem)] font-medium leading-[0.95] tracking-[-0.02em]">
          Este destino ainda não{" "}
          <span className="block font-normal italic text-brand-amber">está no nosso mapa.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-md text-pretty text-[15.5px] leading-relaxed text-ivory/65">
          A página que procura pode ter sido movida ou já não existe. Mas há muitos destinos à sua espera — deixe-nos
          ajudá-lo a encontrar o próximo.
        </p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="btn btn-primary btn-lg group">
            <Home className="h-[18px] w-[18px]" aria-hidden="true" />
            Voltar ao início
            <ArrowRight
              className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
          <Link href="/destinos" className="btn btn-outline-light btn-lg">
            <Compass className="h-[18px] w-[18px] text-brand-amber" aria-hidden="true" />
            Explorar destinos
          </Link>
        </div>
      </div>
    </main>
  );
}
