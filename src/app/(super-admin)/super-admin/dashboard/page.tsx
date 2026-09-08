import { Suspense } from "react";
import { getGlobalStats, getGlobalActivity } from "@/features/super-admin/queries";
import { PageHeader } from "@/components/ui/page-header";
import { GlobalStatCards } from "@/features/super-admin/components/global-stat-cards";
import { ActivityChart } from "@/features/dashboard/components/activity-chart";

export default function SuperAdminDashboardPage() {
  return (
    <div>
      <PageHeader
        eyebrow={new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}
        title="Vue d'ensemble"
        subtitle="Activité agrégée sur l'ensemble des cabinets."
      />

      <div className="mt-6">
        <Suspense fallback={<StatsSkeleton />}>
          <StatsLoader />
        </Suspense>
      </div>

      <div className="mt-8">
        <Suspense fallback={<div className="h-[280px] animate-pulse rounded-2xl border border-line bg-paper-dim" />}>
          <ActivityLoader />
        </Suspense>
      </div>
    </div>
  );
}

async function StatsLoader() {
  const stats = await getGlobalStats();
  return <GlobalStatCards {...stats} />;
}

async function ActivityLoader() {
  const data = await getGlobalActivity();
  return <ActivityChart data={data} />;
}

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-24 animate-pulse rounded-2xl border border-line bg-paper-dim" />
      ))}
    </div>
  );
}
