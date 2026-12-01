import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { navIconAnim } from "./nav-icon-anim";

/** Classes de la barre flottante (style "dock" d'app mobile) — partagées par les deux barres de nav. */
export const BOTTOM_NAV_CLASS =
  "fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 flex gap-1 rounded-full border border-line bg-card/90 p-1.5 shadow-[0_10px_30px_-8px_rgba(0,0,0,0.35)] backdrop-blur-xl md:hidden";

/** Onglet de la barre flottante : pastille pleine autour de l'icône + libellé quand il est actif. */
export function BottomNavItem({
  icon: Icon,
  label,
  active,
  href,
  onClick,
  anim,
}: {
  /** Nom de l'animation (voir nav-icon-anim.ts) ; déduit de `href` à défaut. */
  anim?: string;
  icon: LucideIcon;
  label: string;
  active: boolean;
  href?: string;
  onClick?: () => void;
}) {
  const className = cn(
    "group flex min-h-[54px] min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full px-1 transition-colors duration-200",
    active ? "bg-brand-soft text-brand-ink" : "text-ink-600 hover:text-ink-900"
  );
  const content = (
    <>
      <span key={active ? "on" : "off"} className="nav-icon" data-anim={anim ?? navIconAnim(href ?? "")} data-active={active}>
        <Icon size={20} strokeWidth={active ? 2.4 : 2} />
      </span>
      <span className={cn("max-w-full truncate text-[10.5px] leading-none", active ? "font-semibold" : "font-medium")}>
        {label}
      </span>
    </>
  );

  if (href) {
    return (
      <Link href={href} aria-current={active ? "page" : undefined} className={className}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  );
}
