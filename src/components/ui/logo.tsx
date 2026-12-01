import { cn } from "@/lib/cn";

const RATIO = 640 / 589; // proportions de public/logo.png

/**
 * Logo ObstetiCare. Le PNG ne sert que de masque (son canal alpha) : la couleur vient du fond
 * (`bg-brand-ink`), donc le logo s'adapte tout seul au thème — violet profond en clair, violet
 * lumineux en sombre — ou à n'importe quelle couleur passée via `className` (ex. `bg-white`
 * sur un fond violet). La bicolore du logo est conservée par la transparence du masque.
 */
export function Logo({ height = 40, className }: { height?: number; className?: string }) {
  return (
    <span
      role="img"
      aria-label="ObstetiCare"
      className={cn("inline-block shrink-0 bg-brand-ink", className)}
      style={{
        height,
        width: Math.round(height * RATIO),
        WebkitMaskImage: "url(/logo.png)",
        maskImage: "url(/logo.png)",
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
      }}
    />
  );
}

/** Logo + nom de l'application, pour les en-têtes. */
export function LogoLockup({ height = 32, className }: { height?: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Logo height={height} />
      <span className="text-base font-bold tracking-tight text-ink-900">ObstetiCare</span>
    </span>
  );
}
