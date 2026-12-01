import { notFound } from "next/navigation";
import { requireCabinetSession } from "@/lib/session";
import { getPatientDetail } from "@/features/patients/queries";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { PageHeader } from "@/components/ui/page-header";
import { ConsultationForm } from "@/features/patients/components/consultation-form";

export default async function NewConsultationPage({ params }: { params: Promise<{ id: string }> }) {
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
          { label: "Consultations", href: `/patients/${patient.id}?tab=consultations` },
          { label: "Nouvelle consultation" },
        ]}
      />
      <PageHeader eyebrow="Consultations" title="Nouvelle consultation" subtitle={`${patient.prenom} ${patient.nom}`} />
      <div className="mt-6">
        <ConsultationForm patientId={patient.id} />
      </div>
    </div>
  );
}
