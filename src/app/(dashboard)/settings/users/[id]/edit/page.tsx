import { notFound } from "next/navigation";
import { requireCabinetSession } from "@/lib/session";
import { getUserById } from "@/features/users/queries";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { PageHeader } from "@/components/ui/page-header";
import { UserEditForm } from "@/features/users/components/user-edit-form";

export default async function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireCabinetSession();
  if (session.user.role !== "MEDECIN") notFound();
  const user = await getUserById(session, id);
  if (!user) notFound();

  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Paramètres", href: "/settings" },
          { label: "Utilisateurs", href: "/settings?tab=utilisateurs" },
          { label: user.name },
        ]}
      />
      <PageHeader eyebrow="Paramètres" title="Modifier l'utilisateur" subtitle={user.email} />
      <div className="mt-6">
        <UserEditForm user={user} />
      </div>
    </div>
  );
}
