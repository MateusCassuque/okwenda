import type { Metadata } from "next";
import { AccessDenied } from "@/components/admin/access-denied";
import { AdminPageHeader } from "@/components/admin/page-header";
import { UsersManager } from "@/components/admin/users-manager";
import { getCurrentUser, isAdmin } from "@/lib/auth/session";
import { listProfiles } from "@/lib/data/users";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Utilizadores" };

export default async function AdminUsersPage() {
  const user = await getCurrentUser();
  if (!user || !isAdmin(user)) return <AccessDenied area="Utilizadores" />;

  const users = await listProfiles();

  return (
    <>
      <AdminPageHeader
        eyebrow="Equipa e acessos"
        title="Utilizadores"
        description="Crie contas para a equipa e controle quem pode aceder ao painel. Administradores gerem tudo; agentes trabalham as leads e o pipeline."
      />
      <UsersManager initialUsers={users} currentUserId={user.id} />
    </>
  );
}
