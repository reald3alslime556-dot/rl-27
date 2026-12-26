const CACHE_NAME = 'retro-bowl-offline-v6';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  // Files are served from the cache first, so raise the number in CACHE_NAME
  // with every release or returning players keep the old version.
  event.waitUntil(Promise.all(['retro-bowl-offline-v1', 'retro-bowl-offline-v2', 'retro-bowl-offline-v3', 'retro-bowl-offline-v4', 'retro-bowl-offline-v5'].map((old) => caches.delete(old))).then(() => clients.claim()));
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.match(event.request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            cache.put(event.request, networkResponse.clone());
          }
          return networkResponse;
        });
      });
    })
  );
});
