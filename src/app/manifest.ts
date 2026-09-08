import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Clinova — Gestion de cabinet médical",
    short_name: "Clinova",
    description: "Patients, ordonnances et certificats pour cabinet médical.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#FBF9F4",
    theme_color: "#1E3B2E",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
