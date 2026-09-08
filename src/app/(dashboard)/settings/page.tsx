import { Suspense } from "react";
import { requireCabinetSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { listUsers } from "@/features/users/queries";
import { PageHeader, SectionTitle } from "@/components/ui/page-header";
import { AccessDenied } from "@/components/ui/access-denied";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { CabinetSettingsForm } from "@/features/cabinet/components/cabinet-settings-form";
import { UsersList } from "@/features/users/components/users-list";
import { AddUserButton } from "@/features/users/components/add-user-button";
import { AuditLogSheet } from "@/features/audit/components/audit-log-sheet";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ usersPage?: string; usersQ?: string }>;
}) {
  const session = await requireCabinetSession();
  if (session.user.role !== "MEDECIN") {
    return (
      <div>
        <PageHeader eyebrow="Paramètres" title="Cabinet" />
        <div className="mt-6">
          <AccessDenied message="Les paramètres du cabinet sont réservés au médecin." />
        </div>
      </div>
    );
  }

  const { usersPage, usersQ } = await searchParams;
  const currentUsersPage = Math.max(1, Number(usersPage) || 1);

  return (
    <div>
      <PageHeader
        eyebrow="Paramètres"
        title="Cabinet"
        subtitle="Ces informations apparaissent sur les ordonnances et certificats."
      />

      <div className="mt-6">
        <Suspense fallback={null}>
          <CabinetSettingsLoader session={session} />
        </Suspense>
      </div>

      <div className="mt-10 flex items-center justify-between">
        <SectionTitle>Utilisateurs</SectionTitle>
        <div className="flex items-center gap-2">
          <AuditLogSheet />
          <AddUserButton />
        </div>
      </div>
      <div className="mt-3">
        <SearchInput placeholder="Rechercher un utilisateur…" paramName="usersQ" pageParamName="usersPage" />
      </div>
      <div className="mt-3">
        <Suspense fallback={null}>
          <UsersLoader session={session} page={currentUsersPage} search={usersQ} />
        </Suspense>
      </div>
    </div>
  );
}

async function CabinetSettingsLoader({ session }: { session: Awaited<ReturnType<typeof requireCabinetSession>> }) {
  const cabinet = await prisma.cabinet.findUniqueOrThrow({ where: { id: session.user.cabinetId } });
  return (
    <CabinetSettingsForm
      cabinet={{
        nom: cabinet.nom,
        medecin: cabinet.medecin,
        specialite: cabinet.specialite,
        adresse: cabinet.adresse,
        ville: cabinet.ville,
        telephone: cabinet.telephone,
        ordreNum: cabinet.ordreNum ?? "",
        autorisationNum: cabinet.autorisationNum ?? "",
      }}
    />
  );
}

async function UsersLoader({
  session,
  page,
  search,
}: {
  session: Awaited<ReturnType<typeof requireCabinetSession>>;
  page: number;
  search?: string;
}) {
  const { items, totalPages } = await listUsers(session, page, search);
  const buildHref = (p: number) => {
    const params = new URLSearchParams();
    if (search) params.set("usersQ", search);
    if (p > 1) params.set("usersPage", String(p));
    const qs = params.toString();
    return `/settings${qs ? `?${qs}` : ""}`;
  };
  return (
    <div>
      <UsersList users={items} currentUserId={session.user.id} />
      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </div>
  );
}
