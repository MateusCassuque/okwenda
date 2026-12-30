import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LeadEditForm } from "@/components/admin/lead-edit-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { getLeadDetail } from "@/lib/data/leads";
import { listProfiles } from "@/lib/data/users";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Editar lead" };

export default async function AdminLeadEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [detail, profiles] = await Promise.all([getLeadDetail(id), listProfiles()]);

  if (!detail) notFound();

  return (
    <>
      <AdminPageHeader
        eyebrow="Editar pedido"
        title={`Editar lead de ${detail.lead.full_name}`}
        description="Corrija os dados do pedido sempre que necessário. As alterações ficam registadas no histórico da lead."
        backHref={`/admin/leads/${detail.lead.id}`}
        backLabel="Voltar ao detalhe da lead"
      />
      <LeadEditForm
        lead={detail.lead}
        profiles={profiles.map((profile) => ({ id: profile.id, full_name: profile.full_name, role: profile.role }))}
      />
    </>
  );
}
