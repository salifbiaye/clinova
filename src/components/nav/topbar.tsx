import Link from "next/link";
import { Avatar, initials } from "@/components/ui/avatar";
import { LogoLockup } from "@/components/ui/logo";
import { RoleBadge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { UserMenu } from "./user-menu";

export function Topbar({
  userId,
  name,
  email,
  role,
  image,
}: {
  userId: string;
  name: string;
  email: string;
  role: string;
  image?: string | null;
}) {
  const [prenom, ...rest] = name.split(" ");
  return (
    <header
      id="app-topbar"
      className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-card/95 px-4 py-3 backdrop-blur sm:px-8"
      style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}
    >
      <div className="group/left flex min-w-0 items-center">
        <LogoLockup height={30} className="md:hidden" />
        {/* Emplacement du fil d'Ariane (voir ui/breadcrumb.tsx) ; le badge de rôle s'efface quand il est occupé. */}
        <div data-crumb-slot className="min-w-0" />
        <div className="hidden items-center gap-2 group-has-[[data-crumb-slot]:not(:empty)]/left:hidden md:flex">
          <RoleBadge role={role} />
        </div>
      </div>

      {/* Mobile : l'avatar mène à /account (page qui regroupe profil, signature, mot de passe, thème,
          déconnexion). Desktop : l'avatar ouvre directement une carte flottante avec les mêmes actions. */}
      <Link href="/account" aria-label="Mon compte" className="sm:hidden">
        <Avatar label={initials(rest.join(" ") || prenom, prenom)} src={image} size="sm" />
      </Link>
      <div className="hidden items-center gap-2 sm:flex">
        <ThemeToggle />
        <UserMenu userId={userId} name={name} email={email} role={role} image={image} />
      </div>
    </header>
  );
}
