import Link from "next/link";
import { Avatar, initials } from "@/components/ui/avatar";
import { RoleBadge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { ChangePasswordButton } from "@/features/account/components/change-password-modal";
import { SignatureButton } from "@/features/account/components/signature-modal";
import { EditProfileButton } from "@/features/account/components/edit-profile-modal";
import { LogoutButton } from "./logout-button";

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
      className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-paper/95 px-4 py-3 backdrop-blur sm:px-8 sm:py-4"
      style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}
    >
      <div className="font-display text-base font-semibold text-ink-900 md:hidden">
        Clinova
      </div>
      <div className="hidden items-center gap-2 md:flex">
        <RoleBadge role={role} />
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <div className="text-sm font-medium text-ink-900">{name}</div>
        </div>
        {/* Sur mobile, l'avatar est le seul point d'entrée : il mène à /account qui regroupe
            signature, mot de passe, thème et déconnexion — plus simple qu'une rangée d'icônes. */}
        <Link href="/account" aria-label="Mon compte" className="sm:pointer-events-none">
          <Avatar label={initials(rest.join(" ") || prenom, prenom)} src={image} size="sm" />
        </Link>
        <ThemeToggle />
        <div className="hidden items-center gap-3 sm:flex">
          <EditProfileButton userId={userId} name={name} email={email} image={image} />
          {role === "MEDECIN" && <SignatureButton />}
          <ChangePasswordButton />
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
