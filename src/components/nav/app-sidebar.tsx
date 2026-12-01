"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen, type LucideIcon } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { navIconAnim } from "./nav-icon-anim";
import { useSidebarCollapsed } from "@/lib/use-sidebar-collapsed";
import { cn } from "@/lib/cn";

export type SidebarItem = { href: string; label: string; icon: LucideIcon };

/**
 * Sidebar blanche à pastilles-icônes rondes (pastille pleine = page active), partagée par l'espace
 * cabinet et l'espace super-admin. Repliable en rail d'icônes (desktop uniquement).
 */
export function AppSidebar({
  title,
  subtitle,
  items,
  footer,
}: {
  title: string;
  subtitle: string;
  items: SidebarItem[];
  footer?: string;
}) {
  const pathname = usePathname();
  const [collapsed, toggle] = useSidebarCollapsed();

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-card py-5 transition-[width] duration-200 md:flex",
        collapsed ? "w-[76px] px-3" : "w-64 px-4"
      )}
    >
      <div
        className={cn(
          "flex pb-6",
          collapsed ? "flex-col items-center gap-3" : "items-center justify-between gap-2 px-2"
        )}
      >
        {collapsed ? (
          <Logo height={28} />
        ) : (
          <div className="flex min-w-0 items-center gap-2.5">
            <Logo height={30} />
            <div className="min-w-0">
              <div className="truncate text-lg font-bold leading-tight tracking-tight text-ink-900">{title}</div>
              <div className="mt-0.5 truncate text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-400">
                {subtitle}
              </div>
            </div>
          </div>
        )}
        <button
          onClick={toggle}
          aria-label={collapsed ? "Déplier le menu" : "Replier le menu"}
          title={collapsed ? "Déplier le menu" : "Replier le menu"}
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-600 transition-colors duration-200 hover:bg-paper-dim"
        >
          {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
        </button>
      </div>

      <nav className="flex flex-col gap-1">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                "group flex items-center gap-3 py-1.5 text-[14px] transition-colors duration-200",
                collapsed ? "justify-center" : "px-2",
                active ? "font-semibold text-ink-900" : "font-medium text-ink-600 hover:text-ink-900"
              )}
            >
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors duration-200",
                  active
                    ? "bg-brand text-white"
                    : "bg-paper-dim text-ink-600 group-hover:bg-brand-soft group-hover:text-brand-ink"
                )}
              >
                {/* `key` lié à l'état : l'animation rejoue quand l'entrée devient active. */}
                <span key={active ? "on" : "off"} className="nav-icon" data-anim={navIconAnim(item.href)} data-active={active}>
                  <Icon size={17} strokeWidth={2} />
                </span>
              </span>
              {!collapsed && item.label}
            </Link>
          );
        })}
      </nav>

      {!collapsed && footer && (
        <div className="mt-auto border-t border-line px-2 pt-4 text-[11px] leading-relaxed text-ink-400">
          {footer}
        </div>
      )}
    </aside>
  );
}
