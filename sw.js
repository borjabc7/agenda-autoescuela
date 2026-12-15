// Guarda la aplicación en el iPad para que abra sin internet.
const CACHE = "agenda-autoescuela-9";
const ARCHIVOS = ["./", "index.html", "manifest.webmanifest", "icono.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: "no-cache" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("agenda-autoescuela-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Responde con lo guardado y, si hay conexión, se actualiza para la próxima vez.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const guardado = await c.match(e.request, { ignoreSearch: true });
    const red = fetch(e.request.url, { cache: "no-cache" }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (guardado) { e.waitUntil(red.catch(() => {})); return guardado; }
    return red;
  }));
});
