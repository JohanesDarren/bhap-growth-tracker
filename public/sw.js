const cacheName = "bhap-shell-16";
const assets = [
  "/",
  "/favicon.ico",
  "/style.css",
  "/app.js",
  "/auth.js",
  "/views.js",
  "/motion.js",
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
  "/hills.webp",
  "/hero-glacier.jpg",
];
self.addEventListener("install", (event) =>
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(assets))),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("bhap-") && key !== cacheName)
            .map((key) => caches.delete(key)),
        ),
      ),
  ),
);
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (
    event.request.method !== "GET" ||
    url.origin !== location.origin ||
    !assets.includes(url.pathname) ||
    url.search
  )
    return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(url.pathname)),
  );
});
