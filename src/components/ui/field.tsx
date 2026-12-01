import { type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const inputClass =
  "w-full rounded-lg border border-line bg-card px-3 py-2.5 text-base text-ink-900 sm:text-[15px] transition-colors duration-200 outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25 disabled:opacity-50 disabled:bg-paper-dim aria-[invalid=true]:border-danger aria-[invalid=true]:focus-visible:ring-danger/25";

export function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label?: ReactNode;
  hint?: ReactNode;
  /** Message d'erreur de validation : affiché sous le champ, en rouge (à coupler avec `aria-invalid` sur le contrôle). */
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("mb-4 block", className)}>
      {label && <div className="mb-2 text-xs font-medium text-ink-600">{label}</div>}
      {children}
      {error ? (
        <div role="alert" className="mt-1 text-xs font-medium text-danger">
          {error}
        </div>
      ) : (
        hint && <div className="mt-1 text-xs text-ink-400">{hint}</div>
      )}
    </label>
  );
}

export function Input(props: ComponentProps<"input">) {
  return <input {...props} className={cn(inputClass, props.className)} />;
}

export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea {...props} className={cn(inputClass, "min-h-24 resize-y", props.className)} />;
}

// Sélecteur à l'apparence de l'application (liste déroulante personnalisée) : voir select.tsx.
export { Select } from "./select";
