import { AdminPageHeader } from "@/components/admin/page-header";
import { PipelineBoard } from "@/components/admin/pipeline-board";
import { getCurrentUser } from "@/lib/auth/session";
import { getAllLeadsWithAssignee } from "@/lib/data/leads";

export const dynamic = "force-dynamic";

export const metadata = { title: "Pipeline" };

export default async function AdminPipelinePage() {
  const [leads, user] = await Promise.all([getAllLeadsWithAssignee(), getCurrentUser()]);

  return (
    <>
      <AdminPageHeader
        eyebrow="Funil comercial"
        title="Pipeline de vendas"
        description="Arraste cada pedido entre as etapas do processo — ou use o seletor no cartão — para manter o funil sempre actualizado. As alterações são guardadas automaticamente."
        actions={
          <span className="hidden items-center gap-2 rounded-full border border-ink-900/10 bg-white px-4 py-2 text-[12.5px] font-semibold text-slateink sm:inline-flex">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" aria-hidden="true" />
            {user?.role === "admin" ? "Administrador" : "Agente comercial"}
          </span>
        }
      />
      <PipelineBoard initialLeads={leads} currentUserId={user?.id ?? ""} />
    </>
  );
}
