import { LogoLockup } from "@/components/ui/logo";
import { RoleBadge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { UserMenu } from "@/components/nav/user-menu";

export function SuperAdminTopbar({
  userId,
  name,
  email,
  image,
}: {
  userId: string;
  name: string;
  email: string;
  image?: string | null;
}) {
  return (
    <header
      id="app-topbar"
      className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-card/95 px-4 py-3 backdrop-blur sm:px-8"
      style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}
    >
      <div className="group/left flex min-w-0 items-center">
        <LogoLockup height={30} className="md:hidden" />
        <div data-crumb-slot className="min-w-0" />
        <div className="hidden items-center gap-2 group-has-[[data-crumb-slot]:not(:empty)]/left:hidden md:flex">
          <RoleBadge role="SUPER_ADMIN" />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <UserMenu userId={userId} name={name} email={email} role="SUPER_ADMIN" image={image} canEditProfile={false} />
      </div>
    </header>
  );
}
