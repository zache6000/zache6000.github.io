/* Babora — cache hors ligne (réseau d'abord, cache en secours) */
const C = "babora-v15";
const CORE = ["/", "/index.html", "/lab.html", "/commander.html", "/assets/b3.css", "/assets/b3.js", "/assets/config.js", "/assets/fonts/babora-titres.woff2", "/assets/fonts/babora-texte.woff2", "/img/porte.webp", "/brand/mark.svg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match("/index.html"))));
});
