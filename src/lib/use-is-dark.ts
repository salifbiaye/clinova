"use client";

import { useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
  window.addEventListener("themechange", callback);
  return () => window.removeEventListener("themechange", callback);
}

function getSnapshot(): boolean {
  return document.documentElement.classList.contains("dark");
}

function getServerSnapshot(): boolean {
  return false;
}

/**
 * Suit l'état clair/sombre courant (mis à jour via l'évènement "themechange" émis par ThemeToggle).
 * `useSyncExternalStore` matche exactement le rendu serveur (`getServerSnapshot` → false) puis se
 * resynchronise juste après l'hydratation — sans ça, le script bloquant ayant déjà posé la classe
 * "dark" avant l'hydratation, un simple `useState` lirait `true` dès le tout premier rendu client
 * et provoquerait une erreur d'hydratation React (contenu différent serveur/client).
 */
export function useIsDark(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
