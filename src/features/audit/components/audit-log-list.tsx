import { Empty } from "@/components/ui/empty";
import { ACTION_LABELS } from "../schema";

export function AuditLogList({
  logs,
}: {
  logs: { id: string; action: string; userName: string; createdAt: Date }[];
}) {
  if (logs.length === 0) return <Empty title="Aucune activité enregistrée" />;

  return (
    <div className="divide-y divide-line border border-line bg-card">
      {logs.map((log) => (
        <div key={log.id} className="px-4 py-3 text-[13px]">
          <div className="flex items-baseline justify-between gap-3">
            <div className="truncate font-medium text-ink-900">{log.userName}</div>
            <div className="shrink-0 font-mono text-[11px] text-ink-600">
              {new Date(log.createdAt).toLocaleString("fr-FR", {
                day: "2-digit",
                month: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
          <div className="mt-0.5 text-ink-600">{ACTION_LABELS[log.action] ?? log.action}</div>
        </div>
      ))}
    </div>
  );
}
