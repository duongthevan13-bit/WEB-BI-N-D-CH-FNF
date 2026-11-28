// One-time cleanup of older cached converter pages. The new web app does not use offline caching.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(key => /fnf-conv|fnf-converter/i.test(key)).map(key => caches.delete(key)));
  await self.registration.unregister();
  await self.clients.claim();
})()));
