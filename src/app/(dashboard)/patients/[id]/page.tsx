import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Phone, MapPin, Droplet, FileText, Stamp, Mail, Briefcase, CalendarDays } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { TabLinks } from "@/components/ui/tab-links";
import { requireCabinetSession } from "@/lib/session";
import { getPatientDetail, getPatientConsultations } from "@/features/patients/queries";
import { listUpcomingRendezVousForPatient } from "@/features/rendez-vous/queries";
import { StatutBadge } from "@/features/rendez-vous/components/statut-badge";
import { listAttachments } from "@/features/attachments/queries";
import { AttachmentList } from "@/features/attachments/components/attachment-list";
import { listCliniques } from "@/features/cliniques/queries";
import { isObstetriqueEnabled, listGrossesses } from "@/features/obstetrique/queries";
import { GrossesseSection } from "@/features/obstetrique/components/grossesse-section";
import { Avatar, initials } from "@/components/ui/avatar";
import { InfoCard } from "@/components/ui/card";
import { DataList, DataRow } from "@/components/ui/data-list";
import { Empty } from "@/components/ui/empty";
import { Pagination } from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { fmtDate, age } from "@/lib/format";
import { PatientDetailActions } from "@/features/patients/components/patient-detail-actions";
import { PlanifierRendezVousButton } from "@/features/rendez-vous/components/planifier-rendez-vous-button";
import { ConsultationsTable } from "@/features/patients/components/consultations-table";
import { AddConsultationButton } from "@/features/patients/components/add-consultation-button";

export default async function PatientDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string; tab?: string }>;
}) {
  const { id } = await params;
  const { page, tab } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);
  const session = await requireCabinetSession();
  const patient = await getPatientDetail(session, id);
  if (!patient) notFound();

  const canManage = session.user.role === "MEDECIN";
  // Seul un MEDECIN peut émettre une ordonnance ou un certificat (cahier des charges §3.3/§3.4).
  const canPrescribe = session.user.role === "MEDECIN";

  const [cliniques, moduleObstetrique] = await Promise.all([listCliniques(session), isObstetriqueEnabled(session)]);
  const clinique = cliniques.find((c) => c.id === patient.cliniqueId);
  // Le dossier obstétrical contient des données cliniques : visible et modifiable par le médecin uniquement.
  const showObstetrique = moduleObstetrique && canManage;

  // Le dossier est découpé en onglets (l'onglet actif vit dans l'URL) : une seule section à la fois,
  // donc plus de longue page à faire défiler, et seules les données de l'onglet affiché sont chargées.
  const tabs = [
    { id: "infos", label: "Informations" },
    ...(showObstetrique ? [{ id: "obstetrique", label: "Dossier obstétrical" }] : []),
    { id: "consultations", label: "Consultations" },
    { id: "rendez-vous", label: "Rendez-vous" },
    { id: "pieces", label: "Pièces jointes" },
  ].map((t) => ({ ...t, href: `/patients/${patient.id}?tab=${t.id}` }));
  const activeTab = tabs.find((t) => t.id === tab)?.id ?? "infos";

  return (
    <div>
      <Breadcrumb items={[{ label: "Patients", href: "/patients" }, { label: `${patient.prenom} ${patient.nom}` }]} />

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

      <div className="mt-6">
        <TabLinks tabs={tabs} active={activeTab} scroll={false} />
      </div>

      {activeTab === "infos" && (
      <div className="tab-panel mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <InfoCard label="Contact">
          <div className="flex items-center gap-2 text-[13.5px] text-ink-700">
            <Phone size={14} className="text-ink-400" /> {patient.telephone || "Non renseigné"}
          </div>
          {patient.email && (
            <div className="mt-1 flex items-center gap-2 text-[13.5px] text-ink-700">
              <Mail size={14} className="text-ink-400" /> {patient.email}
            </div>
          )}
          <div className="mt-1 flex items-center gap-2 text-[13.5px] text-ink-700">
            <MapPin size={14} className="text-ink-400" /> {patient.adresse || "Non renseignée"}
          </div>
          <div className="mt-1 flex items-center gap-2 text-[13.5px] text-ink-700">
            <Droplet size={14} className="text-ink-400" /> {patient.groupeSanguin || "Groupe sanguin inconnu"}
          </div>
          {(patient.profession || patient.situationMatrimoniale) && (
            <div className="mt-1 flex items-center gap-2 text-[13.5px] text-ink-700">
              <Briefcase size={14} className="text-ink-400" />{" "}
              {[patient.profession, patient.situationMatrimoniale].filter(Boolean).join(" · ")}
            </div>
          )}
          {clinique && (
            <div className="mt-2.5 inline-flex items-center gap-2 bg-paper-dim px-2.5 py-1 text-[12px] font-medium text-ink-700">
              <span className="h-2 w-2 rounded-full" style={{ background: clinique.couleur }} />
              {clinique.nom}
            </div>
          )}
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
        <InfoCard label="Antécédents chirurgicaux">
          <div className="whitespace-pre-wrap text-[13.5px] text-ink-700">
            {patient.antecedentsChirurgicaux || "—"}
          </div>
        </InfoCard>
        {moduleObstetrique && (
          <InfoCard label="Antécédents obstétricaux">
            <div className="whitespace-pre-wrap text-[13.5px] text-ink-700">
              {patient.antecedentsObstetricaux || "—"}
            </div>
          </InfoCard>
        )}
        <InfoCard label="Traitements en cours">
          <div className="whitespace-pre-wrap text-[13.5px] text-ink-700">
            {patient.traitementsEnCours || "—"}
          </div>
        </InfoCard>
      </div>

      )}

      {activeTab === "obstetrique" && showObstetrique && (
        <div className="tab-panel mt-5">
          <Suspense key="obstetrique" fallback={<div className="h-24 animate-pulse border border-line bg-paper-dim" />}>
            <GrossessesLoader session={session} patientId={patient.id} />
          </Suspense>
        </div>
      )}

      {activeTab === "consultations" && (
        <div className="tab-panel mt-5">
          <div className="mb-3.5 flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold tracking-tight text-ink-900 sm:text-lg">
              Historique des consultations
            </h2>
            <AddConsultationButton patientId={patient.id} />
          </div>
          <Suspense key={`consultations-${currentPage}`} fallback={<ConsultationsSkeleton />}>
            <ConsultationsLoader session={session} patientId={patient.id} page={currentPage} />
          </Suspense>
        </div>
      )}

      {activeTab === "rendez-vous" && (
        <div className="tab-panel mt-5">
          <div className="mb-3.5 flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold tracking-tight text-ink-900 sm:text-lg">Prochains rendez-vous</h2>
            <PlanifierRendezVousButton patientId={patient.id} />
          </div>
          <Suspense key="rendez-vous" fallback={<ConsultationsSkeleton />}>
            <UpcomingRendezVousLoader session={session} patientId={patient.id} />
          </Suspense>
        </div>
      )}

      {activeTab === "pieces" && (
        <div className="tab-panel mt-5">
          <h2 className="mb-3.5 text-base font-semibold tracking-tight text-ink-900 sm:text-lg">Pièces jointes</h2>
          <Suspense key="pieces" fallback={<ConsultationsSkeleton />}>
            <AttachmentsLoader session={session} patientId={patient.id} canManage={canManage} />
          </Suspense>
        </div>
      )}
    </div>
  );
}

async function GrossessesLoader({
  session,
  patientId,
}: {
  session: Awaited<ReturnType<typeof requireCabinetSession>>;
  patientId: string;
}) {
  const grossesses = await listGrossesses(session, patientId);
  return <GrossesseSection patientId={patientId} grossesses={grossesses} />;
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
  const COLS = "grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,2fr)_150px_80px_80px_120px]";
  return (
    <DataList cols={COLS} headers={["Rendez-vous", "Date", "Heure", "Durée", "Statut"]}>
      {items.map((rdv) => {
        const jour = rdv.date.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
        const heure = rdv.date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
        return (
          <DataRow key={rdv.id} cols={COLS} href={`/agenda/${rdv.id}/edit`}>
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center bg-brand-soft text-brand-ink">
                <CalendarDays size={18} />
              </span>
              <div className="min-w-0">
                <div className="truncate font-semibold">{rdv.motif}</div>
                <div className="text-[12px] capitalize text-ink-600 sm:hidden">
                  {jour} · {heure}
                </div>
              </div>
            </div>
            <div className="hidden capitalize text-ink-700 sm:block">{jour}</div>
            <div className="hidden font-mono text-[12.5px] text-ink-700 sm:block">{heure}</div>
            <div className="hidden text-ink-700 sm:block">{rdv.duree} min</div>
            <div className="justify-self-end sm:justify-self-start">
              <StatutBadge statut={rdv.statut} />
            </div>
          </DataRow>
        );
      })}
    </DataList>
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
    p > 1
      ? `/patients/${patientId}?tab=consultations&page=${p}`
      : `/patients/${patientId}?tab=consultations`;

  if (items.length === 0) {
    return <Empty title="Aucune consultation enregistrée" />;
  }

  return (
    <div>
      <ConsultationsTable items={items} />
      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </div>
  );
}

function ConsultationsSkeleton() {
  return (
    <div className="border border-line bg-card">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-[52px] animate-pulse border-b border-line bg-paper-dim/60 last:border-b-0" />
      ))}
    </div>
  );
}
