/* Babora - hors connexion : reseau d'abord, copie en secours */
const C = "babora-v21";
const CORE = ["/", "/commander.html", "/404.html", "/assets/base.css", "/assets/accueil.css", "/assets/config.js", "/assets/consent.js", "/assets/commun.js", "/assets/vitrine.js", "/assets/mini.js", "/assets/accueil.js", "/assets/fonts/babora-titres.woff2", "/assets/fonts/babora-texte.woff2", "/brand/icone.svg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => Promise.allSettled(CORE.map(u => c.add(u))))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || r.headers.has("range") || u.pathname.endsWith(".mp4") || /^\/(bon|api)\//.test(u.pathname)) return;
  e.respondWith(fetch(r).then(s => { if (s.status === 200) { const c = s.clone(); e.waitUntil(caches.open(C).then(k => k.put(r, c)).catch(() => { })); } return s; })
    .catch(() => caches.match(r, { ignoreSearch: r.mode === "navigate" }).then(s => s || (r.mode === "navigate" ? caches.match("/") : Response.error()))));
});
