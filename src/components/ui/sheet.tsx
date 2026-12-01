"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useLockBodyScroll } from "@/lib/use-lock-body-scroll";
import { cn } from "@/lib/cn";

/**
 * Comme Modal, mais glisse depuis la droite en desktop au lieu d'être centrée — pour les
 * formulaires d'édition consultés fréquemment (utilisateur, patient, rendez-vous). En mobile,
 * le rendu reste identique à Modal (bottom sheet), donc les deux composants restent
 * interchangeables visuellement sur petit écran.
 */
export function Sheet({
  title,
  children,
  onClose,
  size = "md",
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  /** "lg" : panneau plus large en desktop, pour les formulaires longs en plusieurs colonnes. */
  size?: "md" | "lg";
}) {
  useLockBodyScroll();
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-stretch sm:justify-end"
      onClick={onClose}
      role="presentation"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "max-h-[92dvh] w-full max-w-lg overflow-y-auto border border-line bg-card p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] transition-transform duration-300 ease-out sm:p-6",
          "sm:h-full sm:max-h-none sm:w-full",
          size === "lg" ? "sm:max-w-2xl" : "sm:max-w-md",
          entered ? "translate-y-0 sm:translate-x-0" : "translate-y-full sm:translate-y-0 sm:translate-x-full"
        )}
      >
        <div className="mx-auto -mt-2 mb-3 h-1 w-10 bg-ink-400/50 sm:hidden" aria-hidden="true" />
        <div className="mb-4 flex items-center justify-between">
          <div className="font-display text-lg font-semibold text-ink-900">{title}</div>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="cursor-pointer rounded-lg p-1.5 text-ink-600 hover:bg-paper-dim"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}
