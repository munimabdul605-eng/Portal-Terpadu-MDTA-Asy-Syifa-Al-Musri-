'use strict';

const CACHE_NAME = 'mdta-static-v20261221-02';
const BRANDING_CACHE = 'mdta-custom-branding-v1';
const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.json',
  './css/tokens.css',
  './css/style.css',
  './css/desktop.css',
  './css/mobile.css',
  './js/config.js',
  './js/api.js',
  './js/offline-queue.js',
  './js/lembaga-settings.js',
  './js/export-utils.js',
  './js/calculators.js',
  './js/admin.js',
  './js/guru.js',
  './js/motion-effects.js',
  './js/auth.js',
  './assets/logo-mdta-asy-syifa.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './libs/lucide.min.js',
  './libs/qrcode.min.js',
  './libs/html5-qrcode.min.js',
  './libs/jspdf.umd.min.js',
  './libs/jspdf.plugin.autotable.min.js',
  './libs/xlsx.full.min.js',
  './libs/pdf.min.js',
  './libs/pdf.worker.min.js',
  './libs/gsap.min.js',
  './libs/ScrollTrigger.min.js',
  './libs/lenis.min.js',
  './libs/lenis.css',
  './libs/Poppins-Bold.ttf'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('mdta-static-') && k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  const isApi = url.hostname.includes('script.google.com') || url.hostname.includes('script.googleusercontent.com') || url.searchParams.has('action');

  if (isApi) {
    event.respondWith(
      fetch(req).catch(() => caches.open(CACHE_NAME).then((cache) => cache.match(req)))
    );
    return;
  }

  const isSameOrigin = url.origin === self.location.origin;
  if (!isSameOrigin) return;

  const p = url.pathname || '';
  const isCustomBrandingAsset =
    p.endsWith('/manifest.json') ||
    p.endsWith('/assets/icon-192.png') ||
    p.endsWith('/assets/icon-512.png') ||
    p.endsWith('/assets/logo-mdta-asy-syifa.png');

  if (isCustomBrandingAsset) {
    event.respondWith(
      caches.open(BRANDING_CACHE).then((bCache) =>
        bCache.match(req, { ignoreSearch: true }).then((customRes) => {
          if (customRes) return customRes;
          if (p.includes('/assets/')) {
            return caches.open(CACHE_NAME).then((cache) =>
              cache.match(req, { ignoreSearch: true }).then((cached) => {
                if (cached) return cached;
                return fetch(req).then((networkRes) => {
                  if (networkRes && networkRes.status === 200) {
                    const clone = networkRes.clone();
                    cache.put(req, clone);
                  }
                  return networkRes;
                });
              })
            );
          }
          return fetch(req)
            .then((networkRes) => {
              if (networkRes && networkRes.status === 200) {
                const clone = networkRes.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
              }
              return networkRes;
            })
            .catch(() => caches.open(CACHE_NAME).then((cache) => cache.match(req, { ignoreSearch: true })));
        })
      )
    );
    return;
  }

  const isCacheFirstAsset = p.includes('/libs/') || p.includes('/assets/');

  if (isCacheFirstAsset) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(req, { ignoreSearch: true }).then((cached) => {
          if (cached) return cached;
          return fetch(req).then((networkRes) => {
            if (networkRes && networkRes.status === 200) {
              const clone = networkRes.clone();
              cache.put(req, clone);
            }
            return networkRes;
          });
        })
      )
    );
    return;
  }

  // Network-First untuk app shell (index.html, /, /js/*.js, /css/*.css, manifest.json)
  event.respondWith(
    fetch(req)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200) {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return networkRes;
      })
      .catch(() => caches.open(CACHE_NAME).then((cache) => cache.match(req, { ignoreSearch: true })))
  );
});
