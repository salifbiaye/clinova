import { cn } from "@/lib/cn";

/**
 * Illustration "feuilles de papier" : deux feuilles empilées, lignes de texte, un petit graphique
 * en barres et un badge "+". Dessinée avec les jetons du design system (fill-*, stroke-*), elle
 * suit donc automatiquement le thème clair/sombre et la couleur de marque.
 */
export function PaperIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 120" className={cn("paper-illu", className)} aria-hidden="true">
      {/* feuille arrière, légèrement inclinée */}
      <g transform="rotate(-7 72 62)">
        <g className="paper-back">
        <rect x="30" y="16" width="78" height="92" className="fill-paper-dim stroke-line" strokeWidth="1.5" />
        <rect x="42" y="32" width="40" height="4" className="fill-line" />
        <rect x="42" y="44" width="52" height="4" className="fill-line" />
        </g>
      </g>

      {/* feuille avant */}
      <rect x="50" y="20" width="78" height="92" className="fill-card stroke-line" strokeWidth="1.5" />
      <path d="M112 20 L128 36 H112 Z" className="fill-brand-soft stroke-line" strokeWidth="1.5" />

      {/* titre + lignes de texte */}
      <rect x="62" y="34" width="30" height="6" className="paper-title fill-brand" />
      <rect x="62" y="48" width="54" height="4" className="fill-line" />
      <rect x="62" y="58" width="46" height="4" className="fill-line" />

      {/* mini graphique en barres */}
      <g>
        <rect x="62" y="88" width="8" height="12" className="paper-bar fill-brand-soft" />
        <rect x="74" y="80" width="8" height="20" className="paper-bar fill-brand/60" />
        <rect x="86" y="72" width="8" height="28" className="paper-bar fill-brand" />
      </g>
      <rect x="62" y="101" width="54" height="1.5" className="fill-line" />

      {/* badge d'ajout */}
      <g className="paper-badge">
        <circle cx="124" cy="98" r="14" className="fill-brand" />
        <path d="M124 91 V105 M117 98 H131" stroke="white" strokeWidth="2.5" strokeLinecap="square" />
      </g>
    </svg>
  );
}
