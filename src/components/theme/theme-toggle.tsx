"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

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

/** Logique de thème partagée par le bouton icône (desktop) et la ligne "Thème" du menu compte (mobile). */
export function useThemeToggle() {
  // `useSyncExternalStore` matche exactement le rendu serveur (getServerSnapshot → false) puis se
  // resynchronise juste après l'hydratation — un simple `useState` lu depuis le DOM renverrait
  // `true` dès le tout premier rendu client (le script bloquant dans <head> a déjà posé la classe
  // "dark" avant l'hydratation) et casserait l'hydratation (icône Sun/Moon différente serveur/client).
  const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // React réconcilie le `className` statique de <html> pendant l'hydratation et efface au passage
  // la classe "dark" ajoutée par le script bloquant. On recalcule donc la préférence réelle et on
  // la réapplique — via useLayoutEffect (pas useEffect) pour que ça arrive avant la peinture du
  // navigateur, jamais après : sinon il y a une fenêtre visible où <html> n'a pas encore la classe
  // "dark", ce qui produit exactement le flash clair→sombre observé à la navigation. On notifie
  // via l'évènement "themechange" (jamais de setState direct ici : useSyncExternalStore se
  // resynchronise tout seul via `subscribe`).
  //
  // Le bouton n'est visible qu'à partir de sm (voir className) : sur mobile, pas de contrôle
  // manuel, le thème suit uniquement le système, y compris en direct si l'utilisateur change son
  // réglage OS pendant que l'app est ouverte.
  useLayoutEffect(() => {
    const isDesktop = window.matchMedia("(min-width: 640px)").matches;
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    function apply() {
      const stored = isDesktop ? localStorage.getItem("theme") : null;
      const shouldBeDark = stored ? stored === "dark" : media.matches;
      if (document.documentElement.classList.contains("dark") !== shouldBeDark) {
        document.documentElement.classList.toggle("dark", shouldBeDark);
        window.dispatchEvent(new Event("themechange"));
      }
    }

    apply();
    if (!isDesktop) {
      // Changer le thème du téléphone se fait depuis les réglages système, donc en mettant
      // l'app en arrière-plan — la plupart des navigateurs mobiles suspendent alors les timers
      // et peuvent rater l'évènement "change" du MediaQueryList. On revérifie donc aussi au
      // retour au premier plan (visibilitychange), sans quoi il faut recharger la page pour
      // voir le nouveau thème.
      function onVisible() {
        if (document.visibilityState === "visible") apply();
      }
      media.addEventListener("change", apply);
      document.addEventListener("visibilitychange", onVisible);
      window.addEventListener("focus", apply);
      return () => {
        media.removeEventListener("change", apply);
        document.removeEventListener("visibilitychange", onVisible);
        window.removeEventListener("focus", apply);
      };
    }
  }, []);

  function toggle() {
    const next = !isDark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
    window.dispatchEvent(new Event("themechange"));
  }

  return { isDark, toggle };
}

/** Bouton icône, desktop uniquement (voir className) — sur mobile le thème se règle via /account. */
export function ThemeToggle() {
  const { isDark, toggle } = useThemeToggle();

  return (
    <button
      onClick={toggle}
      aria-label={isDark ? "Passer en mode clair" : "Passer en mode sombre"}
      title={isDark ? "Mode clair" : "Mode sombre"}
      className="hidden h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line text-ink-600 transition-colors duration-200 hover:bg-paper-dim sm:flex"
    >
      {isDark ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}
