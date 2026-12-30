import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { AccessDenied } from "@/components/admin/access-denied";
import { ContentManager } from "@/components/admin/content-manager";
import { AdminPageHeader } from "@/components/admin/page-header";
import { getCurrentUser, isAdmin } from "@/lib/auth/session";
import { getAllTestimonials } from "@/lib/data/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Testemunhos" };

export default async function AdminTestimonialsPage() {
  const user = await getCurrentUser();
  if (!isAdmin(user)) return <AccessDenied area="Testemunhos" />;

  const testimonials = await getAllTestimonials();

  return (
    <>
      <AdminPageHeader
        eyebrow="Conteúdos do site"
        title="Testemunhos"
        description="Gestão dos depoimentos de clientes. Publique apenas testemunhos reais, recolhidos com autorização. Sem testemunhos publicados, a secção não aparece no website."
        actions={
          <Link href="/#testemunhos" target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Ver no website
          </Link>
        }
      />

      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-[13.5px] leading-relaxed text-amber-900">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400/30 text-[12px] font-extrabold">
          !
        </span>
        <p>
          <strong className="font-bold">Apenas testemunhos reais.</strong> Confirme que tem autorização do cliente
          para publicar o nome, o texto e, se aplicável, a fotografia. A secção de testemunhos só é apresentada no
          website quando existe pelo menos um testemunho publicado.
        </p>
      </div>

      <ContentManager kind="testimonials" initialItems={testimonials} />
    </>
  );
}
