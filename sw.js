const CACHE = 'proxy-landing-v16'
const assets = ['/app.js?v=13', '/qr-mt3.png', '/qr1.png', '/qr2.png',
  '/dog.png', '/rocket.png', '/orbit.svg', '/icon-192.png', '/manifest.json?v=10']
const pages = ['/', '/index.html', '/proxy/get.html']

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    await cache.addAll([...pages, ...assets].map(url => new Request(url, {cache:'reload'})))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(k => k.startsWith('proxy-landing-') && k !== CACHE)
      .map(k => caches.delete(k)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  const page = pages.includes(url.pathname)
  const key = page ? url.pathname : url.pathname + url.search
  if (!page && !assets.includes(key)) return
  event.respondWith((async () => {
    let response
    try {
      response = await fetch(request, {cache:'no-cache'})
    } catch (error) {
      const offline = await caches.match(key, {cacheName:CACHE})
      if (offline) return offline
      throw error
    }
    if (response.ok && !response.redirected) {
      try {
        const cache = await caches.open(CACHE)
        await cache.put(key, response.clone())
      } catch {} // Storage limits must not block a live response.
    }
    return response
  })())
})
