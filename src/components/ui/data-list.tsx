import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Liste en "tableau" façon maquette : conteneur à bordure fine, en-têtes en petites capitales
 * (desktop), lignes séparées par un filet et surlignées au survol. Les colonnes sont décrites par
 * une classe de grille Tailwind (ex. "sm:grid-cols-[minmax(0,2fr)_120px]") passée à la liste ET à
 * chaque ligne pour qu'en-têtes et cellules restent alignés. En mobile, les lignes se replient.
 */
export function DataList({
  headers,
  cols,
  children,
  className,
}: {
  headers?: string[];
  cols: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("border border-line bg-card", className)}>
      {headers && (
        <div
          className={cn(
            "hidden gap-x-4 border-b border-line px-5 py-3 text-[10px] font-medium uppercase tracking-wider text-ink-400 sm:grid",
            cols
          )}
        >
          {headers.map((label, i) => (
            <div key={i}>{label}</div>
          ))}
        </div>
      )}
      <div className="divide-y divide-line">{children}</div>
    </div>
  );
}

export function DataRow({
  cols,
  href,
  onClick,
  disabled,
  children,
  className,
}: {
  cols: string;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const classes = cn(
    "grid items-center gap-x-4 gap-y-1 px-4 py-3.5 text-[13.5px] sm:px-5 text-ink-900",
    cols,
    (href || onClick) && "cursor-pointer text-left transition-colors duration-150 hover:bg-paper-dim",
    className
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} disabled={disabled} className={cn(classes, "w-full disabled:opacity-60")}>
        {children}
      </button>
    );
  }
  return <div className={classes}>{children}</div>;
}
