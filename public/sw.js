// Service worker minimal : ne met rien en cache (données médicales sensibles), sert uniquement
// à rendre l'application installable comme PWA. Passthrough réseau pur.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  event.respondWith(fetch(event.request));
});
