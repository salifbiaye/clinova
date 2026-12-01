import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";

const LOGO_RATIO = 640 / 589; // proportions de public/logo.png

let cachedLogo: string | null = null;
function logoDataUri(): string {
  if (!cachedLogo) {
    const bytes = readFileSync(path.join(process.cwd(), "public", "logo.png"));
    cachedLogo = `data:image/png;base64,${bytes.toString("base64")}`;
  }
  return cachedLogo;
}

/**
 * Icône d'application (favicon, apple-touch-icon, icônes PWA) pour `ImageResponse` : logo ObstetiCare
 * centré sur fond blanc. `inset` = part de marge autour du logo (plus grande pour les icônes
 * "maskable", que l'OS peut rogner sur les bords) ; `radius` arrondit les coins (0 = carré plein).
 */
export function appIconElement(px: number, { inset, radius = 0 }: { inset: number; radius?: number }) {
  const box = px * (1 - inset * 2);
  const width = Math.round(Math.min(box, box * LOGO_RATIO));
  const height = Math.round(width / LOGO_RATIO);
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#ffffff",
        borderRadius: radius,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logoDataUri()} width={width} height={height} alt="" />
    </div>
  );
}
