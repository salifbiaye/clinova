"use client";

import { useLayoutEffect } from "react";

/**
 * Expose la hauteur réelle du topbar sticky en variable CSS (--topbar-h), recalculée au resize
 * (safe-area, breakpoint, contenu). Évite tout décalage codé en dur : les barres sticky qui se
 * placent juste en dessous (ex. l'en-tête de l'agenda) restent toujours parfaitement collées,
 * sans jamais laisser un espace vide où le contenu défilant apparaît "derrière" le header.
 */
export function TopbarHeightCssVar() {
  useLayoutEffect(() => {
    const header = document.getElementById("app-topbar");
    if (!header) return;

    const setVar = () => {
      document.documentElement.style.setProperty("--topbar-h", `${header.getBoundingClientRect().height}px`);
    };
    setVar();

    const ro = new ResizeObserver(setVar);
    ro.observe(header);
    return () => ro.disconnect();
  }, []);

  return null;
}
