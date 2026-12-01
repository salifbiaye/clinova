import { Suspense } from "react";
import Link from "next/link";
import { Plus, FileText, Stamp, CalendarDays } from "lucide-react";
import { requireCabinetSession } from "@/lib/session";
import { getDashboardStats, getRecentPatients, getWeeklyActivity } from "@/features/dashboard/queries";
import { PageHeader, SectionTitle } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { StatCards } from "@/features/dashboard/components/stat-cards";
import { ActivityChart } from "@/features/dashboard/components/activity-chart";
import { PatientTable } from "@/features/patients/components/patient-row";

export default async function DashboardPage() {
  const session = await requireCabinetSession();

  return (
    <div>
      <PageHeader
        eyebrow={new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}
        title={`Bonjour, ${session.user.name}`}
        subtitle="Voici l'activité du cabinet."
      />

      <div className="mt-6">
        <Suspense fallback={<StatsSkeleton />}>
          <StatsLoader session={session} />
        </Suspense>
      </div>

      {/* Mobile : grille 2 colonnes (action principale pleine largeur) ; desktop : rangée. */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
        <Link href="/patients/new" className="col-span-2 block sm:col-span-1">
          <Button className="w-full sm:w-auto">
            <Plus size={16} /> Nouveau patient
          </Button>
        </Link>
        <Link href="/agenda" className={session.user.role === "MEDECIN" ? "block" : "col-span-2 block sm:col-span-1"}>
          <Button variant="ghost" className="w-full px-3 text-[13px] sm:w-auto sm:px-5 sm:text-sm">
            <CalendarDays size={16} className="shrink-0" /> <span className="sm:hidden">Rendez-vous</span><span className="hidden sm:inline">Nouveau rendez-vous</span>
          </Button>
        </Link>
        {session.user.role === "MEDECIN" && (
          <>
            <Link href="/ordonnances" className="block">
              <Button variant="ghost" className="w-full px-3 text-[13px] sm:w-auto sm:px-5 sm:text-sm">
                <FileText size={16} className="shrink-0" /> <span className="sm:hidden">Ordonnance</span><span className="hidden sm:inline">Nouvelle ordonnance</span>
              </Button>
            </Link>
            <Link href="/certificats" className="col-span-2 block sm:col-span-1">
              <Button variant="ghost" className="w-full px-3 text-[13px] sm:w-auto sm:px-5 sm:text-sm">
                <Stamp size={16} className="shrink-0" /> <span className="sm:hidden">Certificat</span><span className="hidden sm:inline">Nouveau certificat</span>
              </Button>
            </Link>
          </>
        )}
      </div>

      <div className="mt-8">
        <Suspense fallback={<div className="h-[280px] animate-pulse rounded-2xl border border-line bg-paper-dim" />}>
          <ActivityLoader session={session} />
        </Suspense>
      </div>

      <div className="mt-8">
        <SectionTitle>Patients récents</SectionTitle>
        <div className="mt-3">
          <Suspense fallback={null}>
            <RecentPatientsLoader session={session} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

async function StatsLoader({ session }: { session: Awaited<ReturnType<typeof requireCabinetSession>> }) {
  const stats = await getDashboardStats(session);
  return <StatCards {...stats} />;
}

async function ActivityLoader({ session }: { session: Awaited<ReturnType<typeof requireCabinetSession>> }) {
  const data = await getWeeklyActivity(session);
  return <ActivityChart data={data} />;
}

async function RecentPatientsLoader({ session }: { session: Awaited<ReturnType<typeof requireCabinetSession>> }) {
  const patients = await getRecentPatients(session);
  if (patients.length === 0) {
    return <Empty title="Aucun patient pour l'instant" note="Ajoutez votre premier patient depuis l'onglet Patients." />;
  }
  return (
    <PatientTable patients={patients} />
  );
}

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-24 animate-pulse rounded-2xl border border-line bg-paper-dim" />
      ))}
    </div>
  );
}
