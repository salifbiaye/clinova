import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

export function Pagination({
  page,
  totalPages,
  buildHref,
}: {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  const linkClass = (disabled: boolean) =>
    cn(
      "flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-700 transition-colors duration-200",
      disabled ? "pointer-events-none opacity-40" : "hover:bg-paper-dim"
    );

  return (
    <div className="mt-4 flex items-center justify-center gap-3">
      <Link href={buildHref(page - 1)} aria-label="Page précédente" className={linkClass(page <= 1)}>
        <ChevronLeft size={16} />
      </Link>
      <span className="text-[13px] text-ink-600">
        Page {page} / {totalPages}
      </span>
      <Link
        href={buildHref(page + 1)}
        aria-label="Page suivante"
        className={linkClass(page >= totalPages)}
      >
        <ChevronRight size={16} />
      </Link>
    </div>
  );
}
