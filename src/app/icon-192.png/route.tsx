import { ImageResponse } from "next/og";
import { appIconElement } from "@/lib/app-icon-element";

export async function GET() {
  // inset 0.14 : marge de sécurité pour les icônes "maskable" (l'OS peut rogner les bords).
  return new ImageResponse(appIconElement(192, { inset: 0.14 }), { width: 192, height: 192 });
}
