import { Suspense } from "react";
import { requireCabinetSession } from "@/lib/session";
import { listRendezVousForDay, listRendezVousForWeek } from "@/features/rendez-vous/queries";
import { mondayOf, todayStr } from "@/features/rendez-vous/date-utils";
import { PageHeader } from "@/components/ui/page-header";
import { AgendaView } from "@/features/rendez-vous/components/agenda-view";

export default async function AgendaPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; view?: string }>;
}) {
  const { date, view } = await searchParams;
  const dateStr = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : todayStr();
  const viewMode: "day" | "week" = view === "week" ? "week" : "day";
  const session = await requireCabinetSession();

  return (
    <div>
      <PageHeader
        eyebrow="Planning"
        title="Agenda"
        subtitle="Rendez-vous du cabinet, jour par jour ou semaine par semaine."
      />
      <div className="mt-6">
        <Suspense fallback={null}>
          <AgendaLoader session={session} dateStr={dateStr} viewMode={viewMode} />
        </Suspense>
      </div>
    </div>
  );
}

async function AgendaLoader({
  session,
  dateStr,
  viewMode,
}: {
  session: Awaited<ReturnType<typeof requireCabinetSession>>;
  dateStr: string;
  viewMode: "day" | "week";
}) {
  const items =
    viewMode === "week"
      ? await listRendezVousForWeek(session, mondayOf(dateStr))
      : await listRendezVousForDay(session, dateStr);
  return <AgendaView dateStr={dateStr} viewMode={viewMode} items={items} />;
}
