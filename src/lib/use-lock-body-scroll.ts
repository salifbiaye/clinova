"use client";

import { useEffect } from "react";

/** Empêche le scroll de la page derrière une modale/sheet ouverte (évite le double scrollbar). */
export function useLockBodyScroll() {
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);
}
