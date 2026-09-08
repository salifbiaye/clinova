import { type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const inputClass =
  "w-full rounded-lg border border-line bg-card px-3 py-2.5 text-[15px] text-ink-900 transition-colors duration-200 outline-none focus-visible:border-pine-light focus-visible:ring-2 focus-visible:ring-pine-light/35 disabled:opacity-50 disabled:bg-paper-dim";

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label?: ReactNode;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      {label && <div className="mb-2 text-xs font-medium text-ink-600">{label}</div>}
      {children}
      {hint && <div className="mt-1 text-xs text-ink-400">{hint}</div>}
    </label>
  );
}

export function Input(props: ComponentProps<"input">) {
  return <input {...props} className={cn(inputClass, props.className)} />;
}

export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea {...props} className={cn(inputClass, "min-h-24 resize-y", props.className)} />;
}

export function Select(props: ComponentProps<"select">) {
  return <select {...props} className={cn(inputClass, "cursor-pointer", props.className)} />;
}
