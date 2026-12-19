// Proxy Landing — Service Worker (PWA)
// Версия кэша: обновляй при деплое чтобы сбросить старый кэш у пользователей
const CACHE_NAME = 'proxy-landing-v11';

const PRECACHE = [
  '/',
  '/index.html',
  '/app.js?v=10', '/qr0.png', '/qr1.png', '/qr2.png', '/proxy/get.html', '/icon-192.png',
  '/orbit.svg', '/dog.png', '/rocket.png',
  '/manifest.json?v=10',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(PRECACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Стратегия: Network First — всегда свежий контент, кэш только как запасной
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Сторонние запросы — без кэша
  if (url.hostname !== self.location.hostname) {
    return;
  }

  // Network First: пробуем сеть, при ошибке отдаём из кэша
  event.respondWith(
    fetch(event.request).then(response => {
      if (response.ok) {
        const clone = response.clone();
        caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
      }
      return response;
    }).catch(() => caches.match(event.request))
  );
});

