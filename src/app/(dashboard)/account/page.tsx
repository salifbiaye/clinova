import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireSession } from "@/lib/session";
import { PageHeader } from "@/components/ui/page-header";
import { AccountMenu } from "@/features/account/components/account-menu";
import { AccountDangerZone } from "@/features/account/components/account-danger-zone";
import { getMyClosureRequest } from "@/features/account/actions";

export default async function AccountPage() {
  const session = await requireSession();
  const demande = session.user.role === "MEDECIN" ? await getMyClosureRequest() : null;

  return (
    <div>
      <Link
        href="/dashboard"
        className="mb-4 inline-flex items-center gap-1 text-[13px] text-ink-600 hover:text-ink-900 md:hidden"
      >
        <ChevronLeft size={15} /> Tableau de bord
      </Link>
      <PageHeader eyebrow="Compte" title="Mon compte" subtitle="Votre profil, votre sécurité et vos préférences." />
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <AccountMenu
          userId={session.user.id}
          name={session.user.name}
          email={session.user.email}
          role={session.user.role}
          image={session.user.image}
        />
        <AccountDangerZone role={session.user.role} demande={demande} />
      </div>
    </div>
  );
}
