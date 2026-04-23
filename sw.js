const CACHE = 'road-to-lh-v1';

const ASSETS = [
  '/',
  '/index.html',
  '/plan-annuel.html',
  '/session-du-jour.html',
  '/nutrition.html',
  '/offbike.html',
  '/ia-assistant.html',
  '/bonnes-pratiques.html',
  '/styles.css',
  '/app-nav.js',
  '/app.js',
  '/session-gen.js',
  '/fuel.js',
  '/ia-prompt.js',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});
