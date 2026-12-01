import { fmtBytes } from "@/lib/format";
import { DataList, DataRow } from "@/components/ui/data-list";

const COLS = "grid-cols-1 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,2fr)_150px]";

type TableRow = { name: string; label: string; bytes: number; rows: number };

export function StorageTableList({ tables }: { tables: TableRow[] }) {
  const totalBytes = tables.reduce((sum, t) => sum + t.bytes, 0) || 1;

  return (
    <DataList cols={COLS} headers={["Table", "Part de la base", "Taille · lignes"]}>
      {tables.map((t) => {
        const pct = Math.round((t.bytes / totalBytes) * 100);
        return (
          <DataRow key={t.name} cols={COLS}>
            <div className="font-medium">{t.label}</div>
            <div className="flex items-center gap-3">
              <div className="h-2 flex-1 bg-paper-dim">
                <div className="h-full bg-brand transition-[width] duration-300" style={{ width: `${Math.max(pct, 1)}%` }} />
              </div>
              <span className="w-9 shrink-0 text-right text-[12px] text-ink-600">{pct}%</span>
            </div>
            <div className="text-[12.5px] text-ink-600 sm:text-right">
              {fmtBytes(t.bytes)} · {t.rows.toLocaleString("fr-FR")} ligne{t.rows > 1 ? "s" : ""}
            </div>
          </DataRow>
        );
      })}
    </DataList>
  );
}
