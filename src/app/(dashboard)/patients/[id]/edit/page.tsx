import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireCabinetSession } from "@/lib/session";
import { getPatientDetail } from "@/features/patients/queries";
import { listCliniques } from "@/features/cliniques/queries";
import { isObstetriqueEnabled } from "@/features/obstetrique/queries";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { PageHeader } from "@/components/ui/page-header";
import { PatientForm } from "@/features/patients/components/patient-form";

export default async function EditPatientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireCabinetSession();
  const patient = await getPatientDetail(session, id);
  if (!patient) notFound();

  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Patients", href: "/patients" },
          { label: `${patient.prenom} ${patient.nom}`, href: `/patients/${patient.id}` },
          { label: "Modifier" },
        ]}
      />
      <PageHeader eyebrow="Patients" title="Modifier le dossier" subtitle={`${patient.prenom} ${patient.nom}`} />
      <div className="mt-6">
        <Suspense fallback={<div className="h-64 animate-pulse border border-line bg-paper-dim" />}>
          <FormLoader session={session} patient={patient} />
        </Suspense>
      </div>
    </div>
  );
}

async function FormLoader({
  session,
  patient,
}: {
  session: Awaited<ReturnType<typeof requireCabinetSession>>;
  patient: NonNullable<Awaited<ReturnType<typeof getPatientDetail>>>;
}) {
  const [cliniques, moduleObstetrique] = await Promise.all([listCliniques(session), isObstetriqueEnabled(session)]);
  return <PatientForm initial={patient} cliniques={cliniques} moduleObstetrique={moduleObstetrique} />;
}
