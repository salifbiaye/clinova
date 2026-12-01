import { Suspense } from "react";
import { requireCabinetSession } from "@/lib/session";
import { listPatientsForSelect } from "@/features/patients/queries";
import { listOrdonnances } from "@/features/ordonnances/queries";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { ListLayout } from "@/components/ui/list-layout";
import { TabLinks } from "@/components/ui/tab-links";
import { OrdonnanceForm } from "@/features/ordonnances/components/ordonnance-form";
import { OrdonnancesHistory } from "@/features/ordonnances/components/history-list";
import { Empty } from "@/components/ui/empty";

type Session = Awaited<ReturnType<typeof requireCabinetSession>>;

export default async function OrdonnancesPage({
  searchParams,
}: {
  searchParams: Promise<{ patient?: string; page?: string; tab?: string }>;
}) {
  const { patient, page, tab } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);
  const session = await requireCabinetSession();
  const canPrescribe = session.user.role === "MEDECIN";

  // Le médecin arrive sur la rédaction ; la secrétaire (lecture seule) directement sur l'historique.
  const active = tab === "historique" || (!canPrescribe && tab !== "nouvelle") ? "historique" : "nouvelle";

  const tabs = [
    { id: "nouvelle", label: "Nouvelle ordonnance", href: patient ? `/ordonnances?patient=${patient}` : "/ordonnances?tab=nouvelle" },
    { id: "historique", label: "Historique", href: "/ordonnances?tab=historique" },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Prescription"
        title="Ordonnances"
        subtitle="Rédigez une ordonnance et générez le PDF, ou retrouvez celles déjà émises."
      />

      <div className="mt-6">
        <TabLinks tabs={tabs} active={active} />
      </div>

      <div className="mt-6">
        {active === "nouvelle" &&
          (canPrescribe ? (
            <Suspense fallback={null}>
              <OrdonnanceFormLoader session={session} initialPatientId={patient} />
            </Suspense>
          ) : (
            <Empty
              title="Réservé aux médecins"
              note="Seul un utilisateur avec le rôle Médecin peut émettre une ordonnance."
            />
          ))}

        {active === "historique" && (
          <Suspense fallback={null}>
            <OrdonnancesHistoryLoader session={session} page={currentPage} />
          </Suspense>
        )}
      </div>
    </div>
  );
}

async function OrdonnanceFormLoader({
  session,
  initialPatientId,
}: {
  session: Session;
  initialPatientId?: string;
}) {
  const patients = await listPatientsForSelect(session);
  return <OrdonnanceForm patients={patients} initialPatientId={initialPatientId} />;
}

async function OrdonnancesHistoryLoader({ session, page }: { session: Session; page: number }) {
  const { items, total, totalPages } = await listOrdonnances(session, page);
  const buildHref = (p: number) =>
    p > 1 ? `/ordonnances?tab=historique&page=${p}` : "/ordonnances?tab=historique";
  return (
    <ListLayout
      total={total}
      label={total > 1 ? "ordonnances émises" : "ordonnance émise"}
      note="Cliquez sur une ligne pour télécharger le PDF."
    >
      <OrdonnancesHistory items={items} />
      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </ListLayout>
  );
}
