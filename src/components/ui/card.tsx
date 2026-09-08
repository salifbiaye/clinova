import { type ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-line bg-card p-4 sm:p-5", className)}>
      {children}
    </div>
  );
}

export function InfoCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Card>
      <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-400">
        {label}
      </div>
      {children}
    </Card>
  );
}
