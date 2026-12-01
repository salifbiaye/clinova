import { Suspense } from "react";
import { requireCabinetSession } from "@/lib/session";
import { listPatientsForSelect } from "@/features/patients/queries";
import { todayStr } from "@/features/rendez-vous/date-utils";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { PageHeader } from "@/components/ui/page-header";
import { RendezVousForm } from "@/features/rendez-vous/components/rendez-vous-form";

export default async function NewRendezVousPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; patient?: string }>;
}) {
  const { date, patient } = await searchParams;
  const dateStr = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : todayStr();
  const session = await requireCabinetSession();

  return (
    <div>
      <Breadcrumb items={[{ label: "Agenda", href: `/agenda?date=${dateStr}` }, { label: "Nouveau rendez-vous" }]} />
      <PageHeader eyebrow="Planning" title="Nouveau rendez-vous" subtitle="Planifiez un rendez-vous en deux étapes." />
      <div className="mt-6">
        <Suspense fallback={<div className="h-64 animate-pulse border border-line bg-paper-dim" />}>
          <FormLoader session={session} dateStr={dateStr} patientId={patient} />
        </Suspense>
      </div>
    </div>
  );
}

async function FormLoader({
  session,
  dateStr,
  patientId,
}: {
  session: Awaited<ReturnType<typeof requireCabinetSession>>;
  dateStr: string;
  patientId?: string;
}) {
  const patients = await listPatientsForSelect(session);
  // Lancé depuis la fiche d'un patient : on y revient après enregistrement (onglet Rendez-vous).
  const known = patientId && patients.some((p) => p.id === patientId) ? patientId : undefined;
  return (
    <RendezVousForm
      patients={patients}
      defaultDate={dateStr}
      defaultPatientId={known}
      returnHref={known ? `/patients/${known}?tab=rendez-vous` : undefined}
      lockPatient={Boolean(known)}
    />
  );
}
