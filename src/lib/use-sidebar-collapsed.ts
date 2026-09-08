"use client";

import { useSyncExternalStore } from "react";

const KEY = "sidebarCollapsed";

function subscribe(callback: () => void) {
  window.addEventListener("sidebarcollapsedchange", callback);
  return () => window.removeEventListener("sidebarcollapsedchange", callback);
}

function getSnapshot(): boolean {
  return localStorage.getItem(KEY) === "1";
}

function getServerSnapshot(): boolean {
  return false;
}

/**
 * Repli/dépli du menu latéral, persisté en localStorage. `useSyncExternalStore` matche le rendu
 * serveur (toujours déplié) puis se resynchronise juste après l'hydratation — lire localStorage
 * dans un `useState`/`useEffect` produirait un contenu structurellement différent (icônes seules
 * vs icônes+texte) et casserait l'hydratation, comme pour le thème (voir theme-toggle.tsx).
 */
export function useSidebarCollapsed(): [boolean, () => void] {
  const collapsed = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function toggle() {
    localStorage.setItem(KEY, collapsed ? "0" : "1");
    window.dispatchEvent(new Event("sidebarcollapsedchange"));
  }

  return [collapsed, toggle];
}
