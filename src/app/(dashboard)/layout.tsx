import { requireCabinetSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/nav/sidebar";
import { BottomNav } from "@/components/nav/bottom-nav";
import { Topbar } from "@/components/nav/topbar";
import { TopbarHeightCssVar } from "@/components/nav/topbar-height-css-var";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireCabinetSession();
  const cabinet = await prisma.cabinet.findUniqueOrThrow({
    where: { id: session.user.cabinetId },
    select: { nom: true, medecin: true },
  });

  return (
    <div className="flex min-h-screen flex-1 bg-paper">
      <Sidebar cabinetNom={cabinet.nom} medecin={cabinet.medecin} role={session.user.role} />
      <div className="flex min-h-screen flex-1 flex-col">
        <TopbarHeightCssVar />
        <Topbar
          userId={session.user.id}
          name={session.user.name}
          email={session.user.email}
          role={session.user.role}
          image={session.user.image}
        />
        <main className="flex-1 px-4 pb-24 pt-6 sm:px-8 sm:pb-8">{children}</main>
      </div>
      <BottomNav role={session.user.role} />
    </div>
  );
}
