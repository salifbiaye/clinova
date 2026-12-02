"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

type Item = { label: string; href?: string };

const noopSubscribe = () => () => {};

function Crumbs({ items, className }: { items: Item[]; className?: string }) {
  return (
    <nav aria-label="Fil d'Ariane" className={cn("flex min-w-0 items-center gap-0.5 text-[13px]", className)}>
      {items.map((item, i) => {
        const last = i === items.length - 1;
        return (
          <span key={`${item.label}-${i}`} className={cn("flex items-center gap-0.5", last ? "min-w-0" : "shrink-0")}>
            {item.href && !last ? (
              <Link
                href={item.href}
                className="px-2 py-1 font-medium text-ink-600 transition-colors duration-150 hover:bg-paper-dim hover:text-ink-900"
              >
                {item.label}
              </Link>
            ) : (
              // Page courante : pastille violette douce, pour la distinguer d'un coup d'œil des liens de retour.
              <span
                className={cn(
                  "truncate px-2.5 py-1 font-semibold",
                  last ? "bg-brand-soft text-brand-ink" : "text-ink-600"
                )}
                aria-current={last ? "page" : undefined}
              >
                {item.label}
              </span>
            )}
            {!last && <ChevronRight size={14} className="shrink-0 text-ink-400/70" />}
          </span>
        );
      })}
    </nav>
  );
}

/**
 * Fil d'Ariane : chaque élément avec `href` est un lien de retour, le dernier est la page courante.
 *
 * Sur ordinateur il s'affiche dans la barre du haut (qui reste fixe quand on fait défiler la page),
 * via un portail vers l'emplacement `[data-crumb-slot]` de la topbar — il ne défile donc pas avec le
 * formulaire. Sur mobile, la barre du haut est occupée par le logo : le fil reste alors dans la page.
 */
export function Breadcrumb({ items }: { items: Item[] }) {
  // undefined côté serveur (pas encore cherché) ; null = pas de topbar sur cette page (on garde le fil dans la page).
  const slot = useSyncExternalStore<Element | null | undefined>(
    noopSubscribe,
    () => document.querySelector("[data-crumb-slot]"),
    () => undefined
  );

  return (
    <>
      <Crumbs items={items} className={cn("mb-4 flex-wrap", slot !== null && "md:hidden")} />
      {slot && createPortal(<Crumbs items={items} className="hidden md:flex" />, slot)}
    </>
  );
}
