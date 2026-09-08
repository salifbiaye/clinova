import { Suspense } from "react";
import { requireCabinetSession } from "@/lib/session";
import { listPatients } from "@/features/patients/queries";
import { PageHeader } from "@/components/ui/page-header";
import { Empty } from "@/components/ui/empty";
import { Pagination } from "@/components/ui/pagination";
import { PatientRow } from "@/features/patients/components/patient-row";
import { PatientsToolbar } from "@/features/patients/components/patients-toolbar";

export default async function PatientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q, page } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);

  return (
    <div>
      <PageHeader eyebrow="Patients" title="Patients" subtitle="Recherchez ou ajoutez un dossier patient." />
      <div className="mt-5">
        <Suspense fallback={null}>
          <PatientsToolbar />
        </Suspense>
      </div>
      <div className="mt-5">
        <Suspense fallback={<PatientsListSkeleton />}>
          <PatientsList search={q} page={currentPage} />
        </Suspense>
      </div>
    </div>
  );
}

async function PatientsList({ search, page }: { search?: string; page: number }) {
  const session = await requireCabinetSession();
  const { items, totalPages } = await listPatients(session, search, page);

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
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return `/patients${qs ? `?${qs}` : ""}`;
  };

  return (
    <div>
      <div className="flex flex-col gap-2.5">
        {items.map((p) => (
          <PatientRow key={p.id} patient={p} />
        ))}
      </div>
      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </div>
  );
}

function PatientsListSkeleton() {
  return (
    <div className="flex flex-col gap-2.5">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-2xl border border-line bg-paper-dim" />
      ))}
    </div>
  );
}
