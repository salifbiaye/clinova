import { notFound } from "next/navigation";
import { requireCabinetSession } from "@/lib/session";
import { listPatientsForSelect } from "@/features/patients/queries";
import { getRendezVousById } from "@/features/rendez-vous/queries";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { PageHeader } from "@/components/ui/page-header";
import { RendezVousForm } from "@/features/rendez-vous/components/rendez-vous-form";

export default async function EditRendezVousPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireCabinetSession();
  const [rdv, patients] = await Promise.all([getRendezVousById(session, id), listPatientsForSelect(session)]);
  if (!rdv) notFound();

  const dateStr = rdv.date.toISOString().slice(0, 10);
  const heure = rdv.date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

  return (
    <div>
      <Breadcrumb
        items={[{ label: "Agenda", href: `/agenda?date=${dateStr}` }, { label: "Modifier le rendez-vous" }]}
      />
      <PageHeader
        eyebrow="Planning"
        title="Modifier le rendez-vous"
        subtitle={`${rdv.patient.prenom} ${rdv.patient.nom}`}
      />
      <div className="mt-6">
        <RendezVousForm
          patients={patients}
          defaultDate={dateStr}
          initial={{
            id: rdv.id,
            patientId: rdv.patient.id,
            date: dateStr,
            heure,
            duree: rdv.duree,
            motif: rdv.motif,
            notes: rdv.notes ?? "",
          }}
        />
      </div>
    </div>
  );
}
