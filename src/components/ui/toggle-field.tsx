"use client";

import { cn } from "@/lib/cn";

/** Interrupteur oui/non avec libellé (clic sur toute la ligne), utilisable dans un formulaire. */
export function ToggleField({
  label,
  hint,
  checked,
  onChange,
  className,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
}) {
  return (
    <label className={cn("flex cursor-pointer items-center gap-3 py-1.5 text-[14px] text-ink-900", className)}>
      <span className="relative inline-flex h-[22px] w-10 shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span className="absolute inset-0 rounded-full bg-ink-400/40 transition-colors duration-200 peer-checked:bg-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand" />
        <span className="absolute left-0.5 top-0.5 h-[18px] w-[18px] rounded-full bg-white transition-transform duration-200 peer-checked:translate-x-[18px]" />
      </span>
      <span>
        {label}
        {hint && <span className="block text-xs text-ink-600">{hint}</span>}
      </span>
    </label>
  );
}
