import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Autorise le rechargement/HMR quand on teste depuis un téléphone sur le même réseau local
  // (accès via l'IP LAN de la machine de dev, ex. ngrok/tunnel exclu — seulement pour le dev local).
  allowedDevOrigins: ["192.168.1.42"],
  experimental: {
    serverActions: {
      // Par défaut 1 Mo : trop peu pour les pièces jointes (10 Mo max, voir features/attachments/schema.ts).
      // 12 Mo = 10 Mo de fichier + marge pour l'enveloppe multipart.
      bodySizeLimit: "12mb",
    },
  },
};

export default nextConfig;
