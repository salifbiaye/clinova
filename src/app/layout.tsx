import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, IBM_Plex_Mono } from "next/font/google";
import Script from "next/script";
import { Toaster } from "react-hot-toast";
import { ServiceWorkerRegister } from "@/components/theme/sw-register";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Clinova",
  description: "Clinova — plateforme de gestion de cabinet médical",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Clinova",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FBF9F4" },
    { media: "(prefers-color-scheme: dark)", color: "#1B1F27" },
  ],
  // Sans ça, env(safe-area-inset-*) vaut toujours 0 en PWA installée : le contenu passerait
  // sous l'encoche/la barre de statut sur téléphone (voir Topbar/BottomNav qui en dépendent).
  viewportFit: "cover",
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    // Le bouton de bascule n'existe qu'à partir de sm (640px) : sur mobile, aucun réglage
    // manuel n'est possible, on ignore donc toute préférence enregistrée et on suit le système.
    var isDesktop = window.matchMedia('(min-width: 640px)').matches;
    var stored = isDesktop ? localStorage.getItem('theme') : null;
    var isDark = stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (isDark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${fraunces.variable} ${inter.variable} ${plexMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-body bg-paper text-ink-900">
        <Script id="theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        {children}
        <ServiceWorkerRegister />
        <Toaster position="top-center" toastOptions={{ duration: 3500 }} />
      </body>
    </html>
  );
}
