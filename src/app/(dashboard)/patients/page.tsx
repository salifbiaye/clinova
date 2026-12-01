import { Suspense } from "react";
import { requireCabinetSession } from "@/lib/session";
import { listPatients } from "@/features/patients/queries";
import { listCliniques } from "@/features/cliniques/queries";
import { scopedPatients } from "@/lib/scoped-prisma";
import { PageHeader } from "@/components/ui/page-header";
import { Empty } from "@/components/ui/empty";
import { Pagination } from "@/components/ui/pagination";
import { ListLayout } from "@/components/ui/list-layout";
import { PatientTable } from "@/features/patients/components/patient-row";
import { PatientsToolbar } from "@/features/patients/components/patients-toolbar";
import { CliniqueTabs } from "@/features/cliniques/components/clinique-tabs";

type Session = Awaited<ReturnType<typeof requireCabinetSession>>;

export default async function PatientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; clinique?: string }>;
}) {
  const { q, page, clinique } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);
  const session = await requireCabinetSession();

  return (
    <div>
      <PageHeader eyebrow="Patients" title="Patients" subtitle="Recherchez ou ajoutez un dossier patient." />
      <div className="mt-5">
        <Suspense fallback={null}>
          <ToolbarAndTabs session={session} search={q} clinique={clinique} />
        </Suspense>
      </div>
      <div className="mt-5">
        <Suspense fallback={<PatientsListSkeleton />}>
          <PatientsList session={session} search={q} page={currentPage} clinique={clinique} />
        </Suspense>
      </div>
    </div>
  );
}

async function ToolbarAndTabs({ session, search, clinique }: { session: Session; search?: string; clinique?: string }) {
  const [cliniques, total] = await Promise.all([
    listCliniques(session),
    scopedPatients(session.user.cabinetId).count(),
  ]);

  return (
    <div className="flex flex-col gap-4">
      {cliniques.length > 0 && (
        <CliniqueTabs cliniques={cliniques} total={total} active={clinique} search={search} />
      )}
      <PatientsToolbar />
    </div>
  );
}

async function PatientsList({
  session,
  search,
  page,
  clinique,
}: {
  session: Session;
  search?: string;
  page: number;
  clinique?: string;
}) {
  const [{ items, total, totalPages }, cliniques] = await Promise.all([
    listPatients(session, search, page, clinique),
    listCliniques(session),
  ]);

  if (items.length === 0) {
    return (
      <Empty
        title="Aucun résultat"
        note={search ? "Essayez un autre nom, ou ajoutez ce patient." : "Ajoutez votre premier patient."}
      />
    );
  }

  const buildHref = (p: number) => {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (clinique) params.set("clinique", clinique);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return `/patients${qs ? `?${qs}` : ""}`;
  };

  return (
    <ListLayout
      total={total}
      label={total > 1 ? "patients" : "patient"}
      note={search ? "Résultats correspondant à votre recherche." : "Dossiers actifs de votre cabinet."}
    >
      <PatientTable patients={items} showClinique={cliniques.length > 0} />
      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </ListLayout>
  );
}

function PatientsListSkeleton() {
  return (
    <div className="border border-line bg-card">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-14 animate-pulse border-b border-line bg-paper-dim last:border-b-0" />
      ))}
    </div>
  );
}
