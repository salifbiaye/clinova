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
import { PatientRow } from "@/features/patients/components/patient-row";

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

      <div className="mt-4 flex flex-wrap gap-2.5">
        <Link href="/patients">
          <Button>
            <Plus size={16} /> Nouveau patient
          </Button>
        </Link>
        <Link href="/agenda">
          <Button variant="ghost">
            <CalendarDays size={16} /> Nouveau rendez-vous
          </Button>
        </Link>
        {session.user.role === "MEDECIN" && (
          <>
            <Link href="/ordonnances">
              <Button variant="ghost">
                <FileText size={16} /> Nouvelle ordonnance
              </Button>
            </Link>
            <Link href="/certificats">
              <Button variant="ghost">
                <Stamp size={16} /> Nouveau certificat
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
    <div className="flex flex-col gap-2.5">
      {patients.map((p) => (
        <PatientRow key={p.id} patient={p} />
      ))}
    </div>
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
