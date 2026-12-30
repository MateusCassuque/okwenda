import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/admin/login-form";
import { getCurrentUser } from "@/lib/auth/session";
import { safeNextPath } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Entrar no painel",
  robots: { index: false, follow: false },
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string | string[] }>;
}

export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const nextPath = safeNextPath(rawNext);
  const user = await getCurrentUser();
  if (user) redirect(nextPath);

  return (
    <main className="grid min-h-screen bg-ivory-50 lg:grid-cols-12">
      {/* Painel visual */}
      <section className="relative isolate hidden overflow-hidden bg-ink-950 p-12 text-ivory lg:col-span-6 lg:flex lg:flex-col xl:col-span-7 xl:p-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 top-[-10%] h-[520px] w-[520px] rounded-full bg-brand-blue/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -left-24 h-[460px] w-[460px] rounded-full bg-brand-amber/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grain opacity-[0.05] mix-blend-overlay"
        />

        <Link
          href="/"
          className="relative inline-flex w-fit items-center gap-3 rounded-xl focus-visible:ring-2 focus-visible:ring-brand-amber focus-visible:ring-offset-4 focus-visible:ring-offset-ink-950"
          aria-label="Okwenda — página inicial"
        >
          <span className="relative block h-[60px] w-[66px]">
            <Image
              src="/images/logo-okwenda-branco.png"
              alt="Okwenda — Agência de Turismo"
              fill
              priority
              sizes="66px"
              className="object-contain"
            />
          </span>
        </Link>

        <div className="relative mt-auto max-w-xl">
          <p className="eyebrow text-brand-amber">
            <span aria-hidden="true" className="h-px w-8 bg-brand-amber" />
            Painel interno
          </p>
          <h1 className="mt-6 font-display text-[clamp(2.8rem,4.6vw,4.4rem)] font-medium leading-[0.96] tracking-[-0.02em] text-ivory">
            Cada pedido de viagem,{" "}
            <span className="block font-normal italic text-brand-amber">bem acompanhado.</span>
          </h1>
          <p className="mt-6 max-w-md text-pretty text-[15.5px] leading-relaxed text-ivory/65">
            Aceda ao painel Okwenda para gerir leads, acompanhar o pipeline comercial e manter o website atualizado.
          </p>
        </div>

        <p className="relative mt-12 flex items-center gap-2 text-[12px] text-ivory/40">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Acesso reservado à equipa Okwenda. Todas as ações ficam registadas.
        </p>
      </section>

      {/* Formulário */}
      <section className="flex flex-col justify-center px-5 py-12 sm:px-10 lg:col-span-6 xl:col-span-5 xl:px-16">
        <div className="mx-auto w-full max-w-[420px]">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-1.5 rounded-lg text-[13px] font-semibold text-slateink transition-colors hover:text-brand-blue focus-visible:ring-2 focus-visible:ring-brand-blue lg:hidden"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Voltar ao website
          </Link>

          <span className="relative block h-[64px] w-[70px] lg:hidden">
            <Image
              src="/images/logo-okwenda.png"
              alt="Okwenda — Agência de Turismo"
              fill
              priority
              sizes="70px"
              className="object-contain object-left"
            />
          </span>

          <p className="mt-8 text-[11px] font-bold uppercase tracking-[0.24em] text-brand-blue lg:mt-0">Okwenda Admin</p>
          <h2 className="mt-3 font-display text-[clamp(2.2rem,4vw,2.9rem)] font-medium leading-[1.02] tracking-[-0.02em] text-ink-950">
            Bem-vindo de volta
          </h2>
          <p className="mt-3 text-[14.5px] leading-relaxed text-slateink">
            Introduza as suas credenciais para aceder ao painel de gestão.
          </p>

          <LoginForm nextPath={nextPath} />
        </div>
      </section>
    </main>
  );
}
