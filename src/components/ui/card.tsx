import { type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Panneau blanc à bordure fine, sans ombre ni arrondi (style maquette). */
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("border border-line bg-card p-5 sm:p-6", className)}>{children}</div>;
}

export function InfoCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Card>
      <div className="mb-3 text-[11px] font-medium uppercase tracking-wider text-ink-400">{label}</div>
      {children}
    </Card>
  );
}
