import Link from "next/link";
import { cn } from "@/lib/cn";

/** Onglets soulignés sous forme de liens (l'onglet actif vit dans l'URL) — utilisable côté serveur. */
export function TabLinks({
  tabs,
  active,
  scroll,
}: {
  tabs: { id: string; label: string; href: string }[];
  active: string;
  /** `false` : garde la position de défilement au changement d'onglet (les onglets sont sous un en-tête). */
  scroll?: boolean;
}) {
  return (
    <div role="tablist" className="flex overflow-x-auto overflow-y-hidden border-b border-line [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            scroll={scroll}
            role="tab"
            aria-selected={isActive}
            className={cn(
              "-mb-px shrink-0 border-b-2 px-4 py-2.5 text-[13px] font-medium transition-colors duration-150",
              isActive ? "border-brand text-brand-ink" : "border-transparent text-ink-600 hover:text-ink-900"
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
