import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { AccessDenied } from "@/components/admin/access-denied";
import { ContentManager } from "@/components/admin/content-manager";
import { AdminPageHeader } from "@/components/admin/page-header";
import { getCurrentUser, isAdmin } from "@/lib/auth/session";
import { getAllDestinations } from "@/lib/data/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Destinos" };

export default async function AdminDestinationsPage() {
  const user = await getCurrentUser();
  if (!isAdmin(user)) return <AccessDenied area="Destinos" />;

  const destinations = await getAllDestinations();

  return (
    <>
      <AdminPageHeader
        eyebrow="Conteúdos do site"
        title="Destinos"
        description="Gerir os destinos apresentados no carrossel da página inicial e na página de destinos. Publique, oculte, destaque ou edite cada destino."
        actions={
          <Link href="/destinos" target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Ver página pública
          </Link>
        }
      />
      <ContentManager kind="destinations" initialItems={destinations} />
    </>
  );
}
