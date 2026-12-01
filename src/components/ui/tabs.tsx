"use client";

import { cn } from "@/lib/cn";

/** Onglets soulignés (style maquette) — navigation locale d'un formulaire ou d'un panneau. */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  return (
    <div role="tablist" className={cn("flex gap-1 overflow-x-auto overflow-y-hidden border-b border-line [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", className)}>
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              "-mb-px shrink-0 cursor-pointer border-b-2 px-4 py-2.5 text-[13px] font-medium transition-colors duration-150",
              active ? "border-brand text-brand-ink" : "border-transparent text-ink-600 hover:text-ink-900"
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
