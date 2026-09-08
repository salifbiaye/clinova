import { Suspense } from "react";
import { requireCabinetSession } from "@/lib/session";
import { listPatientsForSelect } from "@/features/patients/queries";
import { listOrdonnances } from "@/features/ordonnances/queries";
import { PageHeader, SectionTitle } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { OrdonnanceForm } from "@/features/ordonnances/components/ordonnance-form";
import { OrdonnancesHistory } from "@/features/ordonnances/components/history-list";
import { Empty } from "@/components/ui/empty";

export default async function OrdonnancesPage({
  searchParams,
}: {
  searchParams: Promise<{ patient?: string; page?: string }>;
}) {
  const { patient, page } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);
  const session = await requireCabinetSession();
  const canPrescribe = session.user.role === "MEDECIN";

  return (
    <div>
      <PageHeader
        eyebrow="Prescription"
        title="Ordonnances"
        subtitle="Complétez le document puis générez le PDF."
      />

      <div className="mt-6">
        {canPrescribe ? (
          <Suspense fallback={null}>
            <OrdonnanceFormLoader session={session} initialPatientId={patient} />
          </Suspense>
        ) : (
          <Empty
            title="Réservé aux médecins"
            note="Seul un utilisateur avec le rôle Médecin peut émettre une ordonnance."
          />
        )}
      </div>

      <div className="mt-10">
        <SectionTitle>Historique</SectionTitle>
        <div className="mt-3">
          <Suspense fallback={null}>
            <OrdonnancesHistoryLoader session={session} page={currentPage} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

async function OrdonnanceFormLoader({
  session,
  initialPatientId,
}: {
  session: Awaited<ReturnType<typeof requireCabinetSession>>;
  initialPatientId?: string;
}) {
  const patients = await listPatientsForSelect(session);
  return <OrdonnanceForm patients={patients} initialPatientId={initialPatientId} />;
}

async function OrdonnancesHistoryLoader({
  session,
  page,
}: {
  session: Awaited<ReturnType<typeof requireCabinetSession>>;
  page: number;
}) {
  const { items, totalPages } = await listOrdonnances(session, page);
  const buildHref = (p: number) => (p > 1 ? `/ordonnances?page=${p}` : "/ordonnances");
  return (
    <div>
      <OrdonnancesHistory items={items} />
      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </div>
  );
}
