import { ImageResponse } from "next/og";
import { appIconElement } from "@/lib/app-icon-element";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  // iOS déconseille la transparence pour l'apple-touch-icon (rendue en noir dans certains
  // contextes) : fond blanc plein, logo centré, coins carrés (iOS arrondit lui-même).
  return new ImageResponse(appIconElement(size.width, { inset: 0.1 }), size);
}
