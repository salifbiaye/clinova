import { ImageResponse } from "next/og";
import { getAppIconDataUri } from "@/lib/app-icon";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  // iOS déconseille la transparence pour l'apple-touch-icon (rendue en noir dans certains
  // contextes) : on garde un fond plein (vert pin, cohérent avec la marque) au lieu des coins
  // blancs de la photo source, avec la photo (déjà circulaire) centrée dedans.
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1E3B2E",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={getAppIconDataUri()}
          width={Math.round(size.width * 0.92)}
          height={Math.round(size.height * 0.92)}
          style={{ borderRadius: "50%", objectFit: "cover" }}
          alt=""
        />
      </div>
    ),
    size
  );
}
