import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireSession } from "@/lib/session";
import { PageHeader } from "@/components/ui/page-header";
import { AccountMenu } from "@/features/account/components/account-menu";

export default async function AccountPage() {
  const session = await requireSession();

  return (
    <div>
      <Link
        href="/dashboard"
        className="mb-4 inline-flex items-center gap-1 text-[13px] text-ink-600 hover:text-ink-900"
      >
        <ChevronLeft size={15} /> Tableau de bord
      </Link>
      <PageHeader eyebrow="Compte" title="Mon compte" />
      <div className="mt-6 max-w-md">
        <AccountMenu
          userId={session.user.id}
          name={session.user.name}
          email={session.user.email}
          role={session.user.role}
          image={session.user.image}
        />
      </div>
    </div>
  );
}
