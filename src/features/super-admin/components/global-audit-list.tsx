import { Empty } from "@/components/ui/empty";
import { ACTION_LABELS } from "@/features/audit/schema";

type AuditRow = { id: string; action: string; userName: string; cabinetNom: string; createdAt: Date };

export function GlobalAuditList({ logs }: { logs: AuditRow[] }) {
  if (logs.length === 0) return <Empty title="Aucune activité enregistrée" />;

  return (
    <div className="flex flex-col gap-2">
      {logs.map((log) => (
        <div key={log.id} className="rounded-xl border border-line bg-card px-3.5 py-2.5 text-[13px]">
          <div className="flex items-center justify-between gap-2">
            <div className="font-medium text-ink-900">{log.userName}</div>
            <div className="shrink-0 text-[11.5px] text-ink-500">{log.cabinetNom}</div>
          </div>
          <div className="text-ink-600">{ACTION_LABELS[log.action] ?? log.action}</div>
          <div className="mt-1 font-mono text-[11px] text-ink-500">
            {new Date(log.createdAt).toLocaleString("fr-FR", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
