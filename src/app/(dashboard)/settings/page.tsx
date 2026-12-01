import { Suspense } from "react";
import { requireCabinetSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { listUsers } from "@/features/users/queries";
import { listCliniques } from "@/features/cliniques/queries";
import { CliniquesManager } from "@/features/cliniques/components/cliniques-manager";
import { PageHeader } from "@/components/ui/page-header";
import { AccessDenied } from "@/components/ui/access-denied";
import { Pagination } from "@/components/ui/pagination";
import { ListLayout } from "@/components/ui/list-layout";
import { SearchInput } from "@/components/ui/search-input";
import { TabLinks } from "@/components/ui/tab-links";
import { CabinetSettingsForm } from "@/features/cabinet/components/cabinet-settings-form";
import { UsersList } from "@/features/users/components/users-list";
import { AddUserButton } from "@/features/users/components/add-user-button";
import { AuditLogSheet } from "@/features/audit/components/audit-log-sheet";

type Session = Awaited<ReturnType<typeof requireCabinetSession>>;

const TABS = [
  { id: "cabinet", label: "Cabinet", href: "/settings" },
  { id: "cliniques", label: "Cliniques", href: "/settings?tab=cliniques" },
  { id: "utilisateurs", label: "Utilisateurs", href: "/settings?tab=utilisateurs" },
];

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; usersPage?: string; usersQ?: string }>;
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

  const { tab, usersPage, usersQ } = await searchParams;
  const active = TABS.some((t) => t.id === tab) ? (tab as string) : "cabinet";
  const currentUsersPage = Math.max(1, Number(usersPage) || 1);

  return (
    <div>
      <PageHeader
        eyebrow="Paramètres"
        title="Cabinet"
        subtitle="Ces informations apparaissent sur les ordonnances et certificats."
      />

      <div className="mt-6">
        <TabLinks tabs={TABS} active={active} />
      </div>

      <div className="mt-6">
        {active === "cabinet" && (
          <Suspense fallback={null}>
            <CabinetSettingsLoader session={session} />
          </Suspense>
        )}

        {active === "cliniques" && (
          <div>
            <p className="mb-4 text-sm text-ink-600">
              Les lieux où vous consultez — pour retrouver vos patients par clinique.
            </p>
            <Suspense fallback={null}>
              <CliniquesLoader session={session} />
            </Suspense>
          </div>
        )}

        {active === "utilisateurs" && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-ink-600">Les comptes qui ont accès à votre cabinet.</p>
              <div className="flex items-center gap-2">
                <AuditLogSheet />
                <AddUserButton />
              </div>
            </div>
            <div className="mt-4">
              <SearchInput placeholder="Rechercher un utilisateur…" paramName="usersQ" pageParamName="usersPage" />
            </div>
            <div className="mt-3">
              <Suspense fallback={null}>
                <UsersLoader session={session} page={currentUsersPage} search={usersQ} />
              </Suspense>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

async function CliniquesLoader({ session }: { session: Session }) {
  const cliniques = await listCliniques(session);
  return <CliniquesManager cliniques={cliniques} />;
}

async function CabinetSettingsLoader({ session }: { session: Session }) {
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
        moduleObstetrique: cabinet.moduleObstetrique,
      }}
    />
  );
}

async function UsersLoader({ session, page, search }: { session: Session; page: number; search?: string }) {
  const { items, total, totalPages } = await listUsers(session, page, search);
  const buildHref = (p: number) => {
    const params = new URLSearchParams({ tab: "utilisateurs" });
    if (search) params.set("usersQ", search);
    if (p > 1) params.set("usersPage", String(p));
    return `/settings?${params.toString()}`;
  };
  return (
    <ListLayout
      total={total}
      label={total > 1 ? "utilisateurs" : "utilisateur"}
      note="Comptes ayant accès à votre cabinet."
    >
      <UsersList users={items} currentUserId={session.user.id} />
      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </ListLayout>
  );
}
