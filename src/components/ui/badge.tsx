import { cn } from "@/lib/cn";

const roleLabels: Record<string, string> = {
  SUPER_ADMIN: "Super admin",
  MEDECIN: "Médecin",
  SECRETAIRE: "Secrétaire",
};

export function RoleBadge({ role }: { role: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-amber-soft px-2.5 py-1 text-[11px] font-semibold text-[#7A5624] dark:text-amber">
      {roleLabels[role] ?? role}
    </span>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "danger" | "sage";
  className?: string;
}) {
  const tones = {
    neutral: "bg-paper-dim text-ink-700",
    danger: "bg-danger-soft text-danger",
    sage: "bg-sage/15 text-pine-light",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
