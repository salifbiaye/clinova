import { cn } from "@/lib/cn";

/** Loader de marque : quatre barres violettes qui montent et descendent en cascade. */
export function Loader({ label, className }: { label?: string; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={cn("flex flex-col items-center justify-center gap-4", className)}>
      <div className="flex h-11 items-end gap-1.5" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={cn("loader-bar block h-full w-2.5", i % 2 === 0 ? "bg-brand" : "bg-brand/55")}
            style={{ animationDelay: `${i * 0.12}s` }}
          />
        ))}
      </div>
      {label ? <p className="text-sm text-ink-600">{label}</p> : <span className="sr-only">Chargement…</span>}
    </div>
  );
}
