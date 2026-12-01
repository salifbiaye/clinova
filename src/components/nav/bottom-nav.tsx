"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Stamp } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { BottomNavItem, BOTTOM_NAV_CLASS } from "./bottom-nav-item";
import { navItemsForRole } from "./nav-items";
import type { Role } from "@/generated/prisma/enums";

const DOCS_HREFS = ["/ordonnances", "/certificats"];

// Ordonnances et Certificats sont fusionnés en un seul bouton "Documents" en mobile (espace
// restreint) : au tap, une feuille d'action propose les deux destinations plutôt que d'occuper
// deux emplacements distincts dans la barre. On garde sa place d'origine (celle d'Ordonnances)
// pour ne pas bouleverser l'agencement des autres onglets.
function buildMobileItems(role: Role) {
  const result: ({ kind: "link"; href: string; label: string; icon: typeof FileText } | { kind: "docs" })[] = [];
  let docsInserted = false;
  for (const item of navItemsForRole(role)) {
    if (DOCS_HREFS.includes(item.href)) {
      if (!docsInserted) {
        result.push({ kind: "docs" });
        docsInserted = true;
      }
      continue;
    }
    result.push({ kind: "link", href: item.href, label: item.label, icon: item.icon });
  }
  return result;
}

export function BottomNav({ role }: { role: Role }) {
  const pathname = usePathname();
  const [showDocs, setShowDocs] = useState(false);
  const docsActive = DOCS_HREFS.some((href) => pathname === href || pathname.startsWith(href + "/"));
  const items = buildMobileItems(role);

  return (
    <>
      <nav
        aria-label="Navigation principale"
        className={BOTTOM_NAV_CLASS}
      >
        {items.map((item) => {
          if (item.kind === "docs") {
            return (
              <BottomNavItem
                key="documents"
                icon={FileText}
                label="Documents"
                anim="tilt"
                active={docsActive}
                onClick={() => setShowDocs(true)}
              />
            );
          }
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <BottomNavItem
              key={item.href}
              href={item.href}
              icon={item.icon}
              label={item.label === "Tableau de bord" ? "Accueil" : item.label}
              active={active}
            />
          );
        })}
      </nav>
      {showDocs && <DocumentsSheet onClose={() => setShowDocs(false)} />}
    </>
  );
}

function DocumentsSheet({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Documents" onClose={onClose}>
      <div className="flex flex-col gap-2">
        <Link
          href="/ordonnances"
          onClick={onClose}
          className="flex items-center gap-3 border border-line bg-card px-4 py-3.5 text-left text-[14.5px] font-medium text-ink-900 transition-colors duration-200 hover:bg-paper-dim"
        >
          <FileText size={18} className="text-ink-600" />
          Ordonnances
        </Link>
        <Link
          href="/certificats"
          onClick={onClose}
          className="flex items-center gap-3 border border-line bg-card px-4 py-3.5 text-left text-[14.5px] font-medium text-ink-900 transition-colors duration-200 hover:bg-paper-dim"
        >
          <Stamp size={18} className="text-ink-600" />
          Certificats
        </Link>
      </div>
    </Modal>
  );
}
