"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Indicateur d'étapes d'un formulaire : étapes passées cochées, étape courante mise en avant, cliquable.
 * Le trait entre deux étapes se remplit progressivement et la pastille qui devient active "pop".
 */
export function Stepper({
  steps,
  current,
  onSelect,
}: {
  steps: { id: string; label: string }[];
  current: number;
  onSelect: (index: number) => void;
}) {
  return (
    <ol className="flex items-center">
      {steps.map((step, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={step.id} className={cn("flex items-center", i < steps.length - 1 && "flex-1")}>
            <button
              type="button"
              onClick={() => onSelect(i)}
              aria-current={active ? "step" : undefined}
              className="group flex cursor-pointer items-center gap-2.5"
            >
              {/* `key` change avec l'état : l'animation "pop" rejoue à chaque activation / validation. */}
              <span
                key={done ? "done" : active ? "active" : "todo"}
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold transition-[background-color,color,box-shadow] duration-300",
                  done || active ? "bg-brand text-white" : "bg-paper-dim text-ink-600 group-hover:bg-brand-soft",
                  active ? "stepper-pop ring-4 ring-brand-soft" : "ring-0 ring-transparent",
                  done && "stepper-pop"
                )}
              >
                {done ? <Check size={15} strokeWidth={3} /> : i + 1}
              </span>
              <span
                className={cn(
                  "hidden text-[13px] font-medium transition-colors duration-300 sm:block",
                  active || done ? "text-ink-900" : "text-ink-600"
                )}
              >
                {step.label}
              </span>
            </button>
            {i < steps.length - 1 && (
              <span className="relative mx-3 h-0.5 flex-1 overflow-hidden bg-line" aria-hidden="true">
                <span
                  className="absolute inset-y-0 left-0 w-full origin-left bg-brand transition-transform duration-500 ease-out"
                  style={{ transform: `scaleX(${done ? 1 : 0})` }}
                />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
