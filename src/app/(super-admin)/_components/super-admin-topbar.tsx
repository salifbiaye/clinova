import { Avatar, initials } from "@/components/ui/avatar";
import { RoleBadge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { ChangePasswordButton } from "@/features/account/components/change-password-modal";
import { LogoutButton } from "@/components/nav/logout-button";

export function SuperAdminTopbar({ name }: { name: string }) {
  const [prenom, ...rest] = name.split(" ");
  return (
    <header
      className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-paper/95 px-4 py-3 backdrop-blur sm:px-8 sm:py-4"
      style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}
    >
      <div className="font-display text-base font-semibold text-ink-900 md:hidden">Clinova</div>
      <div className="hidden items-center gap-2 md:flex">
        <RoleBadge role="SUPER_ADMIN" />
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <div className="text-sm font-medium text-ink-900">{name}</div>
        </div>
        <Avatar label={initials(rest.join(" ") || prenom, prenom)} size="sm" />
        <ThemeToggle />
        <ChangePasswordButton />
        <LogoutButton />
      </div>
    </header>
  );
}
