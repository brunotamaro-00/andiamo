// Retirement worker — NOT the app's service worker (that one is sw.js).
//
// andiamo.lat now only redirects to the demo, but browsers that used the old
// production there still have its worker installed. It could never be updated:
// browsers refuse a service worker script behind a redirect. next.config.ts
// serves this file as /sw.js on that host only, and it uninstalls the old one.
//
// Caches are left alone on purpose: they may hold the only local copy of trip
// documents saved with "Descargar viaje", and without a worker nothing serves
// them anyway.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const pages = await self.clients.matchAll({ type: "window" });
      await self.registration.unregister();
      // With no worker left, reloading hits the network → redirect to the demo.
      await Promise.all(pages.map((page) => page.navigate(page.url).catch(() => null)));
    })()
  );
});
