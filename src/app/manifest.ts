import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ObstetiCare — Gestion de cabinet médical",
    short_name: "ObstetiCare",
    description: "Patients, ordonnances et certificats pour cabinet médical.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#F7F6FC",
    theme_color: "#6A38DC",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
