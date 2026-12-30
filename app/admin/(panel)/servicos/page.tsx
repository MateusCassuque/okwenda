import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { AccessDenied } from "@/components/admin/access-denied";
import { ContentManager } from "@/components/admin/content-manager";
import { AdminPageHeader } from "@/components/admin/page-header";
import { getCurrentUser, isAdmin } from "@/lib/auth/session";
import { getAllServices } from "@/lib/data/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Serviços" };

export default async function AdminServicesPage() {
  const user = await getCurrentUser();
  if (!isAdmin(user)) return <AccessDenied area="Serviços" />;

  const services = await getAllServices();

  return (
    <>
      <AdminPageHeader
        eyebrow="Conteúdos do site"
        title="Serviços"
        description="Editar os serviços da agência apresentados na página inicial e na página de serviços. A ordem define a posição no website."
        actions={
          <Link href="/servicos" target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Ver página pública
          </Link>
        }
      />
      <ContentManager kind="services" initialItems={services} />
    </>
  );
}
