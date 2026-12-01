import { notFound } from "next/navigation";
import { requireCabinetSession } from "@/lib/session";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { PageHeader } from "@/components/ui/page-header";
import { UserCreateForm } from "@/features/users/components/user-create-form";

export default async function NewUserPage() {
  const session = await requireCabinetSession();
  if (session.user.role !== "MEDECIN") notFound();

  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Paramètres", href: "/settings" },
          { label: "Utilisateurs", href: "/settings?tab=utilisateurs" },
          { label: "Nouvelle secrétaire" },
        ]}
      />
      <PageHeader
        eyebrow="Paramètres"
        title="Nouvelle secrétaire"
        subtitle="Le compte est créé avec un mot de passe temporaire envoyé par email."
      />
      <div className="mt-6">
        <UserCreateForm />
      </div>
    </div>
  );
}
