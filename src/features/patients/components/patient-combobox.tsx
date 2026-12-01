"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { cn } from "@/lib/cn";

type PatientOption = { id: string; nom: string; prenom: string };

const inputClass =
  "w-full rounded-lg border border-line bg-card py-2.5 pl-9 pr-8 text-base text-ink-900 sm:text-[15px] transition-colors duration-200 outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25";

export function PatientCombobox<T extends PatientOption>({
  patients,
  value,
  onChange,
}: {
  patients: T[];
  value: string;
  onChange: (id: string) => void;
}) {
  const listboxId = useId();
  const selected = patients.find((p) => p.id === value);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const filtered = query.trim()
    ? patients.filter((p) =>
        `${p.prenom} ${p.nom}`.toLowerCase().includes(query.trim().toLowerCase())
      )
    : patients;

  function select(p: T) {
    onChange(p.id);
    setOpen(false);
    setQuery("");
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter") setOpen(true);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[activeIndex]) select(filtered[activeIndex]);
    } else if (e.key === "Escape") {
      setOpen(false);
      setQuery("");
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
      <input
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        aria-controls={listboxId}
        className={inputClass}
        placeholder="Rechercher un patient…"
        value={open ? query : selected ? `${selected.prenom} ${selected.nom}` : ""}
        onFocus={() => {
          setOpen(true);
          setQuery("");
          setActiveIndex(0);
        }}
        onChange={(e) => {
          setQuery(e.target.value);
          setActiveIndex(0);
        }}
        onKeyDown={handleKeyDown}
      />
      {selected && !open ? (
        <button
          type="button"
          aria-label="Effacer la sélection"
          onClick={() => onChange("")}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-0.5 text-ink-400 hover:text-ink-700"
        >
          <X size={15} />
        </button>
      ) : (
        <ChevronDown size={15} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-400" />
      )}

      {open && (
        <div id={listboxId} role="listbox" className="absolute z-20 mt-1.5 max-h-64 w-full overflow-y-auto rounded-lg border border-line bg-card py-1 shadow-lg">
          {filtered.length === 0 ? (
            <div className="px-3.5 py-2.5 text-sm text-ink-500">Aucun patient trouvé</div>
          ) : (
            filtered.map((p, i) => (
              <button
                key={p.id}
                type="button"
                role="option"
                aria-selected={p.id === value}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => select(p)}
                className={cn(
                  "block w-full cursor-pointer px-3.5 py-2 text-left text-[14px] transition-colors duration-150",
                  i === activeIndex ? "bg-paper-dim text-ink-900" : "text-ink-700 hover:bg-paper-dim"
                )}
              >
                {p.prenom} {p.nom}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
