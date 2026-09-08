import { Suspense } from "react";
import { requireCabinetSession } from "@/lib/session";
import { listPatientsForSelect } from "@/features/patients/queries";
import { listCertificats } from "@/features/certificats/queries";
import { PageHeader, SectionTitle } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { CertificatForm } from "@/features/certificats/components/certificat-form";
import { CertificatsHistory } from "@/features/certificats/components/history-list";
import { Empty } from "@/components/ui/empty";

export default async function CertificatsPage({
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
        eyebrow="Document officiel"
        title="Certificats"
        subtitle="Complétez le document puis générez le PDF."
      />

      <div className="mt-6">
        {canPrescribe ? (
          <Suspense fallback={null}>
            <CertificatFormLoader session={session} initialPatientId={patient} />
          </Suspense>
        ) : (
          <Empty
            title="Réservé aux médecins"
            note="Seul un utilisateur avec le rôle Médecin peut émettre un certificat."
          />
        )}
      </div>

      <div className="mt-10">
        <SectionTitle>Historique</SectionTitle>
        <div className="mt-3">
          <Suspense fallback={null}>
            <CertificatsHistoryLoader session={session} page={currentPage} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

async function CertificatFormLoader({
  session,
  initialPatientId,
}: {
  session: Awaited<ReturnType<typeof requireCabinetSession>>;
  initialPatientId?: string;
}) {
  const patients = await listPatientsForSelect(session);
  return <CertificatForm patients={patients} initialPatientId={initialPatientId} />;
}

async function CertificatsHistoryLoader({
  session,
  page,
}: {
  session: Awaited<ReturnType<typeof requireCabinetSession>>;
  page: number;
}) {
  const { items, totalPages } = await listCertificats(session, page);
  const buildHref = (p: number) => (p > 1 ? `/certificats?page=${p}` : "/certificats");
  return (
    <div>
      <CertificatsHistory items={items} />
      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </div>
  );
}
