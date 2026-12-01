import { notFound } from "next/navigation";
import { requireCabinetSession } from "@/lib/session";
import { getPatientDetail } from "@/features/patients/queries";
import { isObstetriqueEnabled } from "@/features/obstetrique/queries";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { PageHeader } from "@/components/ui/page-header";
import { GrossesseForm } from "@/features/obstetrique/components/grossesse-form";

export default async function NewGrossessePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireCabinetSession();
  // Dossier obstétrical : réservé au médecin, et seulement si le module est activé pour le cabinet.
  if (session.user.role !== "MEDECIN" || !(await isObstetriqueEnabled(session))) notFound();
  const patient = await getPatientDetail(session, id);
  if (!patient) notFound();

  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Patients", href: "/patients" },
          { label: `${patient.prenom} ${patient.nom}`, href: `/patients/${patient.id}` },
          { label: "Dossier obstétrical", href: `/patients/${patient.id}?tab=obstetrique` },
          { label: "Nouvelle grossesse" },
        ]}
      />
      <PageHeader
        eyebrow="Dossier obstétrical"
        title="Nouvelle grossesse"
        subtitle={`${patient.prenom} ${patient.nom} — renseignez le dossier en quatre étapes.`}
      />
      <div className="mt-6">
        <GrossesseForm patientId={patient.id} />
      </div>
    </div>
  );
}
