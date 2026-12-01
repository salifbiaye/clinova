import { Suspense } from "react";
import { listCabinets } from "@/features/super-admin/queries";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { ListLayout } from "@/components/ui/list-layout";
import { SearchInput } from "@/components/ui/search-input";
import { CabinetsList } from "@/features/super-admin/components/cabinets-list";
import { AddCabinetButton } from "@/features/super-admin/components/add-cabinet-button";

export default async function CabinetsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const { page, q } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <PageHeader eyebrow="Multi-cabinet" title="Cabinets" subtitle="Créez un cabinet et son médecin." />
        <AddCabinetButton />
      </div>
      <div className="mt-5">
        <SearchInput placeholder="Rechercher un cabinet, une ville, un médecin…" />
      </div>
      <div className="mt-4">
        <Suspense fallback={<CabinetsSkeleton />}>
          <CabinetsLoader page={currentPage} search={q} />
        </Suspense>
      </div>
    </div>
  );
}

async function CabinetsLoader({ page, search }: { page: number; search?: string }) {
  const { items, total, totalPages } = await listCabinets(page, search);
  const buildHref = (p: number) => {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return `/super-admin/cabinets${qs ? `?${qs}` : ""}`;
  };
  return (
    <ListLayout
      total={total}
      label={total > 1 ? "cabinets" : "cabinet"}
      note="Chaque cabinet a ses propres données, chiffrées séparément."
    >
      <CabinetsList cabinets={items} />
      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </ListLayout>
  );
}

function CabinetsSkeleton() {
  return (
    <div className="flex flex-col gap-2.5">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-[68px] animate-pulse rounded-xl border border-line bg-paper-dim" />
      ))}
    </div>
  );
}
