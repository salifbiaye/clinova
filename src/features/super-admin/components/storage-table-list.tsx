import { fmtBytes } from "@/lib/format";

type TableRow = { name: string; label: string; bytes: number; rows: number };

export function StorageTableList({ tables }: { tables: TableRow[] }) {
  const totalBytes = tables.reduce((sum, t) => sum + t.bytes, 0) || 1;

  return (
    <div className="flex flex-col gap-2">
      {tables.map((t) => {
        const pct = Math.round((t.bytes / totalBytes) * 100);
        return (
          <div key={t.name} className="rounded-xl border border-line bg-card px-4 py-3">
            <div className="flex items-baseline justify-between gap-3">
              <div className="text-[13.5px] font-medium text-ink-900">{t.label}</div>
              <div className="shrink-0 text-xs text-ink-500">
                {fmtBytes(t.bytes)} · {t.rows.toLocaleString("fr-FR")} ligne{t.rows > 1 ? "s" : ""}
              </div>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper-dim">
              <div
                className="h-full rounded-full bg-pine-light transition-[width] duration-300"
                style={{ width: `${Math.max(pct, 1)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
