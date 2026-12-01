"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const OUT_MS = 160;

/**
 * Transition entre les étapes d'un formulaire : le contenu actuel glisse et s'efface (vers la gauche
 * si on avance, vers la droite si on recule), puis la nouvelle étape entre depuis le côté opposé.
 * L'état du formulaire vit chez le parent : démonter l'étape sortante ne perd donc aucune saisie.
 * Les animations (globals.css) sont désactivées pour `prefers-reduced-motion`.
 */
export function StepTransition({ step, children }: { step: number; children: (step: number) => ReactNode }) {
  const [shown, setShown] = useState(step);
  const [phase, setPhase] = useState<"in" | "out">("in");
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const shownRef = useRef(step);

  useEffect(() => {
    if (step === shownRef.current) return;
    setDir(step > shownRef.current ? "fwd" : "back");
    setPhase("out");
    const timer = setTimeout(() => {
      shownRef.current = step;
      setShown(step);
      setPhase("in");
    }, OUT_MS);
    return () => clearTimeout(timer);
  }, [step]);

  return (
    <div className="overflow-x-clip">
      <div key={shown} className="step-panel" data-phase={phase} data-dir={dir}>
        {children(shown)}
      </div>
    </div>
  );
}
