import { Suspense } from "react";
import { requireCabinetSession } from "@/lib/session";
import { listCliniques } from "@/features/cliniques/queries";
import { isObstetriqueEnabled } from "@/features/obstetrique/queries";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { PageHeader } from "@/components/ui/page-header";
import { PatientForm } from "@/features/patients/components/patient-form";

export default async function NewPatientPage() {
  const session = await requireCabinetSession();

  return (
    <div>
      <Breadcrumb items={[{ label: "Patients", href: "/patients" }, { label: "Nouveau patient" }]} />
      <PageHeader eyebrow="Patients" title="Nouveau patient" subtitle="Renseignez le dossier en trois étapes." />
      <div className="mt-6">
        <Suspense fallback={<div className="h-64 animate-pulse border border-line bg-paper-dim" />}>
          <FormLoader session={session} />
        </Suspense>
      </div>
    </div>
  );
}

async function FormLoader({ session }: { session: Awaited<ReturnType<typeof requireCabinetSession>> }) {
  const [cliniques, moduleObstetrique] = await Promise.all([listCliniques(session), isObstetriqueEnabled(session)]);
  return <PatientForm cliniques={cliniques} moduleObstetrique={moduleObstetrique} />;
}
