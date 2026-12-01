import type { ReactNode } from "react";
import { PaperIllustration } from "./paper-illustration";

/**
 * Mise en page d'une liste paginée : un panneau à gauche (illustration, total, courte description)
 * et la liste à droite. Le panneau reste visible pendant le défilement et disparaît sous lg pour
 * laisser toute la largeur au tableau.
 */
export function ListLayout({
  total,
  label,
  note,
  children,
}: {
  total: number;
  /** Libellé du total, au singulier/pluriel déjà accordé (ex. « ordonnances émises »). */
  label: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
      <aside className="hidden lg:block">
        <div className="sticky top-[calc(var(--topbar-h,64px)+24px)] border border-line bg-card px-5 py-6 text-center">
          <PaperIllustration className="mx-auto h-24 w-auto" />
          <div className="mt-4 text-3xl font-semibold tracking-tight text-ink-900">{total.toLocaleString("fr-FR")}</div>
          <div className="mt-0.5 text-[13px] font-medium text-ink-700">{label}</div>
          {note && <p className="mt-2 text-xs leading-relaxed text-ink-600">{note}</p>}
        </div>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
