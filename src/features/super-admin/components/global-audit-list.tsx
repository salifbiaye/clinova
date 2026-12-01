import { Empty } from "@/components/ui/empty";
import { DataList, DataRow } from "@/components/ui/data-list";
import { ACTION_LABELS } from "@/features/audit/schema";

const COLS = "grid-cols-1 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1.7fr)_minmax(0,1.2fr)_150px]";

type AuditRow = { id: string; action: string; userName: string; cabinetNom: string; createdAt: Date };

function fmtDateTime(d: Date) {
  return new Date(d).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function GlobalAuditList({ logs }: { logs: AuditRow[] }) {
  if (logs.length === 0) return <Empty title="Aucune activité enregistrée" />;

  return (
    <DataList cols={COLS} headers={["Utilisateur", "Action", "Cabinet", "Date"]}>
      {logs.map((log) => (
        <DataRow key={log.id} cols={COLS}>
          <div className="truncate font-medium">{log.userName}</div>
          <div className="text-ink-700">{ACTION_LABELS[log.action] ?? log.action}</div>
          <div className="truncate text-[12.5px] text-ink-600 sm:text-[13.5px] sm:text-ink-700">{log.cabinetNom}</div>
          <div className="font-mono text-[11.5px] text-ink-600">{fmtDateTime(log.createdAt)}</div>
        </DataRow>
      ))}
    </DataList>
  );
}
