import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";

export function AccessDenied({ area }: { area: string }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center rounded-[2rem] border border-ink-900/[0.07] bg-white px-6 py-16 text-center shadow-card">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-brand-red">
        <ShieldAlert className="h-6 w-6" aria-hidden="true" />
      </span>
      <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.22em] text-brand-red">Acesso restrito</p>
      <h1 className="mt-3 font-display text-[2.2rem] font-medium leading-tight tracking-[-0.015em] text-ink-950">
        Apenas administradores
      </h1>
      <p className="mt-3 text-pretty text-[14.5px] leading-relaxed text-slateink">
        A área <strong className="font-semibold text-ink-900">{area}</strong> está reservada a administradores. Se
        precisa de acesso, peça a um administrador para alterar o seu perfil na área de Utilizadores.
      </p>
      <Link href="/admin" className="btn btn-navy mt-7">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Voltar ao dashboard
      </Link>
    </div>
  );
}
