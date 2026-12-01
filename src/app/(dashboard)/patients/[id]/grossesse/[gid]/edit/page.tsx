import { notFound } from "next/navigation";
import { requireCabinetSession } from "@/lib/session";
import { getPatientDetail } from "@/features/patients/queries";
import { isObstetriqueEnabled, listGrossesses } from "@/features/obstetrique/queries";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { PageHeader } from "@/components/ui/page-header";
import { GrossesseForm } from "@/features/obstetrique/components/grossesse-form";

export default async function EditGrossessePage({ params }: { params: Promise<{ id: string; gid: string }> }) {
  const { id, gid } = await params;
  const session = await requireCabinetSession();
  if (session.user.role !== "MEDECIN" || !(await isObstetriqueEnabled(session))) notFound();
  const patient = await getPatientDetail(session, id);
  if (!patient) notFound();

  const grossesses = await listGrossesses(session, patient.id);
  const grossesse = grossesses.find((g) => g.id === gid);
  if (!grossesse) notFound();
  // Numéro d'ordre : la plus ancienne grossesse est la n° 1 (la liste est triée récent → ancien).
  const numero = grossesses.length - grossesses.findIndex((g) => g.id === gid);

  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Patients", href: "/patients" },
          { label: `${patient.prenom} ${patient.nom}`, href: `/patients/${patient.id}` },
          { label: "Dossier obstétrical", href: `/patients/${patient.id}?tab=obstetrique` },
          { label: `Grossesse n° ${numero}` },
        ]}
      />
      <PageHeader
        eyebrow="Dossier obstétrical"
        title={`Modifier la grossesse n° ${numero}`}
        subtitle={`${patient.prenom} ${patient.nom}`}
      />
      <div className="mt-6">
        <GrossesseForm patientId={patient.id} initial={grossesse} />
      </div>
    </div>
  );
}
