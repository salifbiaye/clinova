import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Autorise le rechargement/HMR quand on teste depuis un téléphone sur le même réseau local
  // (accès via l'IP LAN de la machine de dev, ex. ngrok/tunnel exclu — seulement pour le dev local).
  allowedDevOrigins: ["192.168.1.42"],
};

export default nextConfig;
