import { Suspense } from "react";
import { Database, Paperclip, ScrollText } from "lucide-react";
import {
  getTableSizes,
  getAttachmentsSummary,
  getAuditLogSummary,
  listInactiveUsers,
} from "@/features/super-admin/storage-queries";
import { PageHeader, SectionTitle } from "@/components/ui/page-header";
import { StorageTableList } from "@/features/super-admin/components/storage-table-list";
import { InactiveUsersList } from "@/features/super-admin/components/inactive-users-list";
import { AuditPurgeControl } from "@/features/super-admin/components/audit-purge-control";
import { fmtBytes, fmtDate } from "@/lib/format";

export default function StoragePage() {
  return (
    <div>
      <PageHeader
        eyebrow="Maintenance"
        title="Gestion du stockage"
        subtitle="Vue d'ensemble de l'espace occupé et outils de nettoyage, tous cabinets confondus."
      />

      <div className="mt-6">
        <Suspense fallback={<CardsSkeleton />}>
          <SummaryCards />
        </Suspense>
      </div>

      <div className="mt-8">
        <SectionTitle>Taille par table</SectionTitle>
        <p className="mt-1 text-xs text-ink-500">
          Approximatif — les compteurs de lignes se stabilisent après les opérations de maintenance
          automatiques de Postgres (VACUUM/ANALYZE).
        </p>
        <div className="mt-3">
          <Suspense fallback={<ListSkeleton />}>
            <TableList />
          </Suspense>
        </div>
      </div>

      <div className="mt-8">
        <SectionTitle>Journal d&apos;audit</SectionTitle>
        <div className="mt-3">
          <Suspense fallback={<div className="h-32 animate-pulse rounded-xl border border-line bg-paper-dim" />}>
            <AuditSection />
          </Suspense>
        </div>
      </div>

      <div className="mt-8">
        <SectionTitle>Utilisateurs inactifs</SectionTitle>
        <p className="mt-1 text-xs text-ink-500">Aucune connexion depuis plus de 90 jours (ou jamais connecté).</p>
        <div className="mt-3">
          <Suspense fallback={<ListSkeleton />}>
            <InactiveUsersSection />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

async function SummaryCards() {
  const [tables, attachments, audit] = await Promise.all([
    getTableSizes(),
    getAttachmentsSummary(),
    getAuditLogSummary(),
  ]);
  const dbBytes = tables.reduce((sum, t) => sum + t.bytes, 0);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <SummaryCard icon={Database} label="Base de données" value={fmtBytes(dbBytes)} />
      <SummaryCard
        icon={Paperclip}
        label="Pièces jointes"
        value={`${fmtBytes(attachments.bytes)} · ${attachments.count} fichier(s)`}
      />
      <SummaryCard
        icon={ScrollText}
        label="Journal d'audit"
        value={`${audit.count} entrée(s)${audit.oldest ? ` · depuis le ${fmtDate(audit.oldest)}` : ""}`}
      />
    </div>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Database;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-line bg-card p-4 sm:p-5">
      <Icon size={18} className="text-pine-light" />
      <div className="mt-2.5 font-display text-lg font-semibold text-ink-900">{value}</div>
      <div className="mt-0.5 text-[13px] text-ink-600">{label}</div>
    </div>
  );
}

async function TableList() {
  const tables = await getTableSizes();
  return <StorageTableList tables={tables} />;
}

async function AuditSection() {
  const audit = await getAuditLogSummary();
  return <AuditPurgeControl totalCount={audit.count} />;
}

async function InactiveUsersSection() {
  const users = await listInactiveUsers(90);
  return <InactiveUsersList users={users} />;
}

function CardsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-24 animate-pulse rounded-2xl border border-line bg-paper-dim" />
      ))}
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-14 animate-pulse rounded-xl border border-line bg-paper-dim" />
      ))}
    </div>
  );
}
