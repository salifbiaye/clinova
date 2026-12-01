import { Suspense } from "react";
import { listAllUsers } from "@/features/super-admin/queries";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { ListLayout } from "@/components/ui/list-layout";
import { SearchInput } from "@/components/ui/search-input";
import { GlobalUsersList } from "@/features/super-admin/components/global-users-list";
import { RoleFilterSelect } from "@/features/super-admin/components/role-filter-select";

export default async function SuperAdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; role?: string }>;
}) {
  const { page, q, role } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);

  return (
    <div>
      <PageHeader
        eyebrow="Vue globale"
        title="Utilisateurs"
        subtitle="Lecture seule — la gestion des utilisateurs reste au niveau de chaque cabinet."
      />
      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
        <SearchInput placeholder="Rechercher un nom, un email, un cabinet…" />
        <RoleFilterSelect />
      </div>
      <div className="mt-4">
        <Suspense fallback={<UsersSkeleton />}>
          <UsersLoader page={currentPage} search={q} role={role} />
        </Suspense>
      </div>
    </div>
  );
}

async function UsersLoader({ page, search, role }: { page: number; search?: string; role?: string }) {
  const { items, total, totalPages } = await listAllUsers(page, search, role);
  const buildHref = (p: number) => {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (role) params.set("role", role);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return `/super-admin/users${qs ? `?${qs}` : ""}`;
  };
  return (
    <ListLayout
      total={total}
      label={total > 1 ? "utilisateurs" : "utilisateur"}
      note="Médecins et secrétaires de tous les cabinets."
    >
      <GlobalUsersList users={items} />
      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </ListLayout>
  );
}

function UsersSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-xl border border-line bg-paper-dim" />
      ))}
    </div>
  );
}
