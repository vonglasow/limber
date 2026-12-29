// Keeps a copy of the site for use without a connection. The network comes first,
// so a new version shows up at the next visit.
const CACHE = "limber-8";
const FILES = ["./", "style.css", "theme.js", "app.js", "areas.js", "model.js", "exercises.js", "poses.js", "figure.js", "text.js", "manifest.webmanifest", "icons/icon.svg", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];
addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => skipWaiting())));
// Other sites on the same host have their own caches: leave them alone.
addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("limber-") && x !== CACHE).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    try { const r = await fetch(e.request, { cache: "no-cache" }); if (r.ok) await c.put(e.request, r.clone()); return r; }
    catch { return await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === "navigate" ? await c.match("./") : null) || Response.error(); }
  }));
});
