import type { Metadata } from "next";
import { AccessDenied } from "@/components/admin/access-denied";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SettingsEditor } from "@/components/admin/settings-editor";
import { getCurrentUser, isAdmin } from "@/lib/auth/session";
import { getSettings } from "@/lib/data/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Configurações" };

export default async function AdminSettingsPage() {
  const user = await getCurrentUser();
  if (!isAdmin(user)) return <AccessDenied area="Configurações" />;

  const settings = await getSettings();

  return (
    <>
      <AdminPageHeader
        eyebrow="Website"
        title="Configurações do site"
        description="Edite textos, imagens, botões, contactos e SEO do website sem tocar em código. Cada secção é guardada individualmente e fica visível de imediato."
      />
      <SettingsEditor initialSettings={settings} />
    </>
  );
}
