var VERSION = 'baye-v1';
var ASSETS = [
  './',
  './index.html',
  './sav.html',
  './manifest.json',
  './favicon.png',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/jquery.min.js',
  './js/encoding-indexes.js',
  './js/encoding.js',
  './js/sprintf.js',
  './js/lzma_worker-min.js',
  './js/base64.js',
  './js/tappy.js',
  './js/bridge.js',
  './js/lcd.js',
  './js/baye.js',
  './js/baye.wasm',
  './libs/SGBY.lib'
];

self.addEventListener('install', function(e) {
  e.waitUntil(
    caches.open(VERSION).then(function(cache) {
      return Promise.all(ASSETS.map(function(url) {
        return cache.add(new Request(url, { cache: 'reload' }));
      }));
    }).then(function() { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.filter(function(k) { return k !== VERSION; })
        .map(function(k) { return caches.delete(k); }));
    }).then(function() { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function(hit) {
      return hit || fetch(e.request).then(function(resp) {
        if (resp.ok && new URL(e.request.url).origin === self.location.origin) {
          var copy = resp.clone();
          caches.open(VERSION).then(function(cache) { cache.put(e.request, copy); });
        }
        return resp;
      });
    })
  );
});