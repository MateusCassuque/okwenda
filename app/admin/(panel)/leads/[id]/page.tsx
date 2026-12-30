import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LeadDetailClient } from "@/components/admin/lead-detail";
import { getCurrentUser } from "@/lib/auth/session";
import { getLeadDetail } from "@/lib/data/leads";
import { listProfiles } from "@/lib/data/users";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Detalhe da lead" };

export default async function AdminLeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [detail, profiles, user] = await Promise.all([getLeadDetail(id), listProfiles(), getCurrentUser()]);

  if (!detail || !user) notFound();

  return (
    <LeadDetailClient
      initialDetail={detail}
      profiles={profiles.map((profile) => ({ id: profile.id, full_name: profile.full_name, role: profile.role }))}
      currentUser={{ id: user.id, email: user.email, full_name: user.full_name, role: user.role }}
    />
  );
}
