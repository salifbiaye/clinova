"use client";

import { useEffect, useState, useTransition } from "react";
import { ChevronLeft, ChevronRight, ScrollText } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { AuditLogList } from "./audit-log-list";
import { getAuditLogPage } from "../actions";
import { ACTION_LABELS } from "../schema";

type AuditItem = { id: string; action: string; userName: string; createdAt: Date };

export function AuditLogSheet() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        aria-label="Voir le journal d'audit"
      >
        <ScrollText size={15} /> <span className="hidden sm:inline">Voir le journal d&apos;audit</span>
      </Button>
      {open && <SheetContent onClose={() => setOpen(false)} />}
    </>
  );
}

function SheetContent({ onClose }: { onClose: () => void }) {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState("");
  const [items, setItems] = useState<AuditItem[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    startTransition(async () => {
      const result = await getAuditLogPage(page, action || undefined);
      setItems(result.items);
      setTotalPages(result.totalPages);
    });
  }, [page, action]);

  return (
    <Sheet title="Journal d'audit" onClose={onClose}>
      <Select
        value={action}
        onChange={(e) => {
          setAction(e.target.value);
          setPage(1);
        }}
        className="mb-3"
      >
        <option value="">Tous les types d&apos;action</option>
        {Object.entries(ACTION_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>

      {isPending && items.length === 0 ? (
        <div className="flex flex-col gap-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-14 animate-pulse rounded-xl border border-line bg-paper-dim" />
          ))}
        </div>
      ) : (
        <AuditLogList logs={items} />
      )}

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1 || isPending}
            aria-label="Page précédente"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-700 disabled:opacity-40"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-[13px] text-ink-600">
            Page {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages || isPending}
            aria-label="Page suivante"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-700 disabled:opacity-40"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </Sheet>
  );
}
