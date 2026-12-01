import { cn } from "@/lib/cn";

const roleLabels: Record<string, string> = {
  SUPER_ADMIN: "Super admin",
  MEDECIN: "Médecin",
  SECRETAIRE: "Secrétaire",
};

const TONES = {
  neutral: "bg-paper-dim text-ink-600",
  info: "bg-brand-soft text-brand-ink",
  ok: "bg-ok-soft text-ok",
  warn: "bg-amber-soft text-amber",
  danger: "bg-danger-soft text-danger",
};

export type BadgeTone = keyof typeof TONES;

/** Pastille de statut — carrée, comme dans la maquette (jamais arrondie). */
export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn("inline-flex items-center px-2.5 py-1 text-[11px] font-medium", TONES[tone], className)}
    >
      {children}
    </span>
  );
}

export function RoleBadge({ role }: { role: string }) {
  const tone: BadgeTone = role === "MEDECIN" ? "info" : role === "SUPER_ADMIN" ? "warn" : "neutral";
  return <Badge tone={tone}>{roleLabels[role] ?? role}</Badge>;
}
