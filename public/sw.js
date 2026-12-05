// Offline shell: the app's own files load even with a bad connection.
// Lessons and grading always need the network.
const CACHE = "core-learning-v1";
const SHELL = ["/", "/index.html", "/styles.css", "/js/app.js", "/js/store.js", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.startsWith("/api/")) {
    if (url.pathname === "/api/map") {
      // Network first, cached copy if offline.
      e.respondWith(
        fetch(e.request)
          .then((r) => {
            if (r.ok) {
              const copy = r.clone();
              caches.open(CACHE).then((c) => c.put(e.request, copy));
            }
            return r;
          })
          .catch(() => caches.match(e.request)),
      );
    }
    return;
  }
  // App files: answer from cache right away, refresh the cache in the background.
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
