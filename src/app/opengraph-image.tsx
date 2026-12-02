import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import path from "node:path";

// Image d'aperçu des liens partagés (WhatsApp, Facebook, LinkedIn, X…) — 1200×630.
export const alt = "ObstetiCare — gestion de cabinet et suivi obstétrical";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  const logo = `data:image/png;base64,${readFileSync(path.join(process.cwd(), "public", "logo.png")).toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          background: "linear-gradient(135deg, #F7F4FF 0%, #E6DEFB 100%)",
          padding: "0 90px",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -120,
            top: -120,
            width: 460,
            height: 460,
            borderRadius: 9999,
            background: "rgba(106,56,220,0.10)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: "100%",
            height: 14,
            background: "#6A38DC",
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={250} height={230} alt="" />
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 56 }}>
          <div style={{ fontSize: 92, fontWeight: 800, color: "#1B2230", letterSpacing: -2 }}>ObstetiCare</div>
          <div style={{ fontSize: 38, color: "#5F6B80", marginTop: 10 }}>Gestion de cabinet & suivi obstétrical</div>
          <div style={{ display: "flex", marginTop: 34 }}>
            {["Dossiers chiffrés", "Grossesses", "Agenda", "Ordonnances PDF"].map((t) => (
              <div
                key={t}
                style={{
                  fontSize: 21,
                  fontWeight: 600,
                  color: "#6A38DC",
                  background: "#EEE8FD",
                  padding: "8px 14px",
                  marginRight: 10,
                }}
              >
                {t}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    size
  );
}
