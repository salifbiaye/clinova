import { Suspense } from "react";
import { requireCabinetSession } from "@/lib/session";
import { listPatientsForSelect } from "@/features/patients/queries";
import { listCertificats } from "@/features/certificats/queries";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { ListLayout } from "@/components/ui/list-layout";
import { TabLinks } from "@/components/ui/tab-links";
import { CertificatForm } from "@/features/certificats/components/certificat-form";
import { CertificatsHistory } from "@/features/certificats/components/history-list";
import { Empty } from "@/components/ui/empty";

type Session = Awaited<ReturnType<typeof requireCabinetSession>>;

export default async function CertificatsPage({
  searchParams,
}: {
  searchParams: Promise<{ patient?: string; page?: string; tab?: string }>;
}) {
  const { patient, page, tab } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);
  const session = await requireCabinetSession();
  const canPrescribe = session.user.role === "MEDECIN";

  // Le médecin arrive sur la rédaction ; la secrétaire (lecture seule) directement sur l'historique.
  const active = tab === "historique" || (!canPrescribe && tab !== "nouveau") ? "historique" : "nouveau";

  const tabs = [
    { id: "nouveau", label: "Nouveau certificat", href: patient ? `/certificats?patient=${patient}` : "/certificats?tab=nouveau" },
    { id: "historique", label: "Historique", href: "/certificats?tab=historique" },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Document officiel"
        title="Certificats"
        subtitle="Rédigez un certificat et générez le PDF, ou retrouvez ceux déjà émis."
      />

      <div className="mt-6">
        <TabLinks tabs={tabs} active={active} />
      </div>

      <div className="mt-6">
        {active === "nouveau" &&
          (canPrescribe ? (
            <Suspense fallback={null}>
              <CertificatFormLoader session={session} initialPatientId={patient} />
            </Suspense>
          ) : (
            <Empty
              title="Réservé aux médecins"
              note="Seul un utilisateur avec le rôle Médecin peut émettre un certificat."
            />
          ))}

        {active === "historique" && (
          <Suspense fallback={null}>
            <CertificatsHistoryLoader session={session} page={currentPage} />
          </Suspense>
        )}
      </div>
    </div>
  );
}

async function CertificatFormLoader({
  session,
  initialPatientId,
}: {
  session: Session;
  initialPatientId?: string;
}) {
  const patients = await listPatientsForSelect(session);
  return <CertificatForm patients={patients} initialPatientId={initialPatientId} />;
}

async function CertificatsHistoryLoader({ session, page }: { session: Session; page: number }) {
  const { items, total, totalPages } = await listCertificats(session, page);
  const buildHref = (p: number) =>
    p > 1 ? `/certificats?tab=historique&page=${p}` : "/certificats?tab=historique";
  return (
    <ListLayout
      total={total}
      label={total > 1 ? "certificats émis" : "certificat émis"}
      note="Cliquez sur une ligne pour télécharger le PDF."
    >
      <CertificatsHistory items={items} />
      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </ListLayout>
  );
}
