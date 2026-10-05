/* AstroLAB service worker — exists so Chrome offers "Install app", and to show
   a friendly page when offline. Deliberately NOT a cache: everything here is
   live data (launches, space weather), so every request goes to the network and
   only a failed page navigation falls back to /offline.html. */
const OFFLINE = "/offline";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open("astrolab-offline-v1").then((c) => c.add(OFFLINE)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate") return; // let the browser handle everything else
  e.respondWith(fetch(e.request).catch(() => caches.match(OFFLINE)));
});
