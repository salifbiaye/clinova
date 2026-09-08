import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Phone, MapPin, Droplet, FileText, Stamp, CalendarDays } from "lucide-react";
import { requireCabinetSession } from "@/lib/session";
import { getPatientDetail, getPatientConsultations } from "@/features/patients/queries";
import { listUpcomingRendezVousForPatient } from "@/features/rendez-vous/queries";
import { StatutBadge } from "@/features/rendez-vous/components/statut-badge";
import { listAttachments } from "@/features/attachments/queries";
import { AttachmentList } from "@/features/attachments/components/attachment-list";
import { Avatar, initials } from "@/components/ui/avatar";
import { InfoCard, Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { SectionTitle } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { fmtDate, age } from "@/lib/format";
import { PatientDetailActions } from "@/features/patients/components/patient-detail-actions";
import { AddConsultationButton } from "@/features/patients/components/add-consultation-button";

export default async function PatientDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { id } = await params;
  const { page } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);
  const session = await requireCabinetSession();
  const patient = await getPatientDetail(session, id);
  if (!patient) notFound();

  const canManage = session.user.role === "MEDECIN";
  // Seul un MEDECIN peut émettre une ordonnance ou un certificat (cahier des charges §3.3/§3.4).
  const canPrescribe = session.user.role === "MEDECIN";

  return (
    <div>
      <Link
        href="/patients"
        className="mb-4 inline-flex items-center gap-1 text-[13px] text-ink-600 hover:text-ink-900"
      >
        <ChevronLeft size={15} /> Patients
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <Avatar label={initials(patient.nom, patient.prenom)} src={patient.avatarImage} size="lg" />
          <div>
            <div className="font-display text-xl font-semibold text-ink-900 sm:text-2xl">
              {patient.prenom} {patient.nom}
            </div>
            <div className="mt-0.5 text-[13px] text-ink-600">
              {patient.dateNaissance
                ? `${fmtDate(patient.dateNaissance)} · ${age(patient.dateNaissance)} ans`
                : "Date de naissance non renseignée"}
            </div>
          </div>
        </div>
        <div className="sm:ml-auto">
          <PatientDetailActions patient={patient} canDelete={canManage} />
        </div>
      </div>

      {canPrescribe && (
        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link href={`/ordonnances?patient=${patient.id}`}>
            <Button>
              <FileText size={16} /> Faire une ordonnance
            </Button>
          </Link>
          <Link href={`/certificats?patient=${patient.id}`}>
            <Button variant="ghost">
              <Stamp size={16} /> Faire un certificat
            </Button>
          </Link>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <InfoCard label="Contact">
          <div className="flex items-center gap-2 text-[13.5px] text-ink-700">
            <Phone size={14} className="text-ink-400" /> {patient.telephone || "Non renseigné"}
          </div>
          <div className="mt-1 flex items-center gap-2 text-[13.5px] text-ink-700">
            <MapPin size={14} className="text-ink-400" /> {patient.adresse || "Non renseignée"}
          </div>
          <div className="mt-1 flex items-center gap-2 text-[13.5px] text-ink-700">
            <Droplet size={14} className="text-ink-400" /> {patient.groupeSanguin || "Groupe sanguin inconnu"}
          </div>
        </InfoCard>
        <InfoCard label="Contact d'urgence">
          {patient.contactUrgenceNom || patient.contactUrgenceTelephone ? (
            <>
              <div className="text-[13.5px] text-ink-700">{patient.contactUrgenceNom || "—"}</div>
              <div className="mt-1 flex items-center gap-2 text-[13.5px] text-ink-700">
                <Phone size={14} className="text-ink-400" /> {patient.contactUrgenceTelephone || "—"}
              </div>
            </>
          ) : (
            <div className="text-[13.5px] text-ink-600">Non renseigné</div>
          )}
        </InfoCard>
        <InfoCard label="Allergies">
          <div className={`text-[13.5px] ${patient.allergies ? "font-medium text-danger" : "text-ink-600"}`}>
            {patient.allergies || "Aucune allergie connue"}
          </div>
        </InfoCard>
        <InfoCard label="Antécédents médicaux">
          <div className="whitespace-pre-wrap text-[13.5px] text-ink-700">{patient.antecedents || "—"}</div>
        </InfoCard>
        <InfoCard label="Traitements en cours">
          <div className="whitespace-pre-wrap text-[13.5px] text-ink-700">
            {patient.traitementsEnCours || "—"}
          </div>
        </InfoCard>
      </div>

      <div className="mt-7 flex items-center justify-between">
        <SectionTitle>Prochains rendez-vous</SectionTitle>
        <Link href={`/agenda?date=${new Date().toISOString().slice(0, 10)}`}>
          <Button variant="ghost" size="sm">
            <CalendarDays size={15} /> Planifier
          </Button>
        </Link>
      </div>
      <div className="mt-3.5">
        <Suspense fallback={null}>
          <UpcomingRendezVousLoader session={session} patientId={patient.id} />
        </Suspense>
      </div>

      <div className="mt-7">
        <SectionTitle>Pièces jointes</SectionTitle>
        <div className="mt-3.5">
          <Suspense fallback={null}>
            <AttachmentsLoader session={session} patientId={patient.id} canManage={canManage} />
          </Suspense>
        </div>
      </div>

      <div className="mt-7 flex items-center justify-between">
        <SectionTitle>Historique des consultations</SectionTitle>
        <AddConsultationButton patientId={patient.id} />
      </div>

      <div className="mt-3.5">
        <Suspense fallback={<ConsultationsSkeleton />}>
          <ConsultationsLoader session={session} patientId={patient.id} page={currentPage} />
        </Suspense>
      </div>
    </div>
  );
}

async function UpcomingRendezVousLoader({
  session,
  patientId,
}: {
  session: Awaited<ReturnType<typeof requireCabinetSession>>;
  patientId: string;
}) {
  const items = await listUpcomingRendezVousForPatient(session, patientId);
  if (items.length === 0) {
    return <Empty title="Aucun rendez-vous à venir" />;
  }
  return (
    <div className="flex flex-col gap-2.5">
      {items.map((rdv) => (
        <Card key={rdv.id}>
          <div className="flex items-center justify-between gap-3">
            <div className="text-[14px] font-semibold text-ink-900">
              {rdv.date.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })} ·{" "}
              {rdv.date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
            </div>
            <StatutBadge statut={rdv.statut} />
          </div>
          <div className="mt-1 text-[13px] text-ink-600">{rdv.motif}</div>
        </Card>
      ))}
    </div>
  );
}

async function AttachmentsLoader({
  session,
  patientId,
  canManage,
}: {
  session: Awaited<ReturnType<typeof requireCabinetSession>>;
  patientId: string;
  canManage: boolean;
}) {
  const items = await listAttachments(session, patientId);
  return <AttachmentList patientId={patientId} items={items} canDelete={canManage} />;
}

async function ConsultationsLoader({
  session,
  patientId,
  page,
}: {
  session: Awaited<ReturnType<typeof requireCabinetSession>>;
  patientId: string;
  page: number;
}) {
  const { items, totalPages } = await getPatientConsultations(session, patientId, page);
  const buildHref = (p: number) =>
    p > 1 ? `/patients/${patientId}?page=${p}` : `/patients/${patientId}`;

  if (items.length === 0) {
    return <Empty title="Aucune consultation enregistrée" />;
  }

  return (
    <div>
      <div className="flex flex-col gap-2.5">
        {items.map((c) => (
          <Card key={c.id}>
            <div className="flex items-baseline justify-between gap-3">
              <div className="text-[14px] font-semibold text-ink-900">{c.motif || "Consultation"}</div>
              <div className="shrink-0 font-mono text-xs text-ink-600">{fmtDate(c.date)}</div>
            </div>
            {(c.poids || c.taille) && (
              <div className="mt-1 text-[12.5px] text-ink-500">
                {[c.poids ? `${c.poids} kg` : null, c.taille ? `${c.taille} cm` : null]
                  .filter(Boolean)
                  .join(" · ")}
              </div>
            )}
            {c.notes && (
              <div className="mt-1.5 whitespace-pre-wrap text-[13.5px] text-ink-700">{c.notes}</div>
            )}
          </Card>
        ))}
      </div>
      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </div>
  );
}

function ConsultationsSkeleton() {
  return (
    <div className="flex flex-col gap-2.5">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-2xl border border-line bg-paper-dim" />
      ))}
    </div>
  );
}
