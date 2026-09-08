import { requireSession } from "@/lib/session";
import { AccessDenied } from "@/components/ui/access-denied";
import { SuperAdminSidebar } from "./_components/super-admin-sidebar";
import { SuperAdminBottomNav } from "./_components/super-admin-bottom-nav";
import { SuperAdminTopbar } from "./_components/super-admin-topbar";

export default async function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();

  if (session.user.role !== "SUPER_ADMIN") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-4">
        <AccessDenied message="Cet espace est réservé au super administrateur de la plateforme." />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-1 bg-paper">
      <SuperAdminSidebar />
      <div className="flex min-h-screen flex-1 flex-col">
        <SuperAdminTopbar name={session.user.name} />
        <main className="flex-1 px-4 pb-24 pt-6 sm:px-8 sm:pb-8">{children}</main>
      </div>
      <SuperAdminBottomNav />
    </div>
  );
}
