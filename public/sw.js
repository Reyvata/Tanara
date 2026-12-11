// Tanara service worker.
// Strategy:
//  - Page navigations (HTML): NETWORK-FIRST, so new content always shows when
//    online; fall back to cache only when offline. (A cache-first page is what
//    made new lessons never appear — never do that for HTML.)
//  - Static assets (images, JS, CSS): CACHE-FIRST for speed + offline.
const CACHE = "tanara-shell-v2";
const OFFLINE_FALLBACK = "/";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll([OFFLINE_FALLBACK, "/manifest.webmanifest", "/icons/icon-192.png"]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  // HTML pages -> network-first
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req);
          const cache = await caches.open(CACHE);
          cache.put(OFFLINE_FALLBACK, res.clone()).catch(() => {});
          return res;
        } catch {
          return (await caches.match(req)) || (await caches.match(OFFLINE_FALLBACK)) || Response.error();
        }
      })()
    );
    return;
  }

  // Everything else (assets) -> cache-first
  event.respondWith(
    (async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      try {
        const res = await fetch(req);
        if (res.ok && new URL(req.url).origin === self.location.origin) {
          const cache = await caches.open(CACHE);
          cache.put(req, res.clone());
        }
        return res;
      } catch {
        return Response.error();
      }
    })()
  );
});
