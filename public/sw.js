// Offline shell: the app's own files and concept maps load even with a bad
// connection. Calls to Anthropic (a different site) are never cached.
const CACHE = "core-learning-v6";
const SHELL = [
  "./",
  "index.html",
  "styles.css",
  "manifest.webmanifest",
  "js/app.js",
  "js/store.js",
  "js/maps.js",
  "js/lesson.js",
  "js/ai.js",
  "js/mock.js",
  "js/audio.js",
  "js/voices.js",
  "js/visuals.js",
  "js/interactives.js",
  "js/schema.js",
  "js/vendor/anthropic.js",
  "icons/icon-192.png",
  "icons/apple-touch-icon.png",
  "maps/personal-finance.json",
  "maps/economics.json",
  "maps/home-systems.json",
  "maps/physics.json",
  "maps/health.json",
  "maps/critical-thinking.json",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // Answer from cache right away, refresh the cache in the background, so
  // updates show up the next time the app opens.
  e.respondWith(
    caches.match(e.request).then((cached) => {
      const fresh = fetch(e.request)
        .then((r) => {
          if (r.ok) {
            const copy = r.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return r;
        })
        .catch(() => cached);
      return cached || fresh;
    }),
  );
});
