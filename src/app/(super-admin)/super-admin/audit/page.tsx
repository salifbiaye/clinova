import { Suspense } from "react";
import { listAllAuditLogs } from "@/features/super-admin/queries";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { ListLayout } from "@/components/ui/list-layout";
import { GlobalAuditList } from "@/features/super-admin/components/global-audit-list";
import { ActionFilterSelect } from "@/features/super-admin/components/action-filter-select";

export default async function SuperAdminAuditPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; action?: string }>;
}) {
  const { page, action } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);

  return (
    <div>
      <PageHeader
        eyebrow="Vue globale"
        title="Journal d'audit"
        subtitle="Activité de tous les cabinets, tous rôles confondus."
      />
      <div className="mt-5 max-w-xs">
        <ActionFilterSelect />
      </div>
      <div className="mt-4">
        <Suspense fallback={<AuditSkeleton />}>
          <AuditLoader page={currentPage} action={action} />
        </Suspense>
      </div>
    </div>
  );
}

async function AuditLoader({ page, action }: { page: number; action?: string }) {
  const { items, total, totalPages } = await listAllAuditLogs(page, action);
  const buildHref = (p: number) => {
    const params = new URLSearchParams();
    if (action) params.set("action", action);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return `/super-admin/audit${qs ? `?${qs}` : ""}`;
  };
  return (
    <ListLayout
      total={total}
      label={total > 1 ? "événements" : "événement"}
      note="Activité de tous les cabinets, du plus récent au plus ancien."
    >
      <GlobalAuditList logs={items} />
      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </ListLayout>
  );
}

function AuditSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-xl border border-line bg-paper-dim" />
      ))}
    </div>
  );
}
