/*
 * Service worker NalarKu (PWA).
 * - Halaman & aset yang pernah dibuka disimpan, sehingga aplikasi tetap
 *   terbuka saat sinyal lemah/offline (CLAUDE.md §2.5).
 * - Permintaan /api (Asisten Belajar) TIDAK pernah disimpan: selalu ke server.
 * Naikkan VERSION setiap ada perubahan besar agar cache lama dibersihkan.
 */
const VERSION = 'nalarku-v1';
const SHELL = ['/', '/manifest.webmanifest', '/favicon.svg', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api')) {
    return;
  }

  // Halaman: coba internet dulu (versi terbaru), jika gagal pakai simpanan.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put('/', copy));
          return response;
        })
        .catch(() => caches.match('/'))
    );
    return;
  }

  // Aset (JS, CSS, ikon): pakai simpanan dulu, lalu simpan yang baru.
  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(VERSION).then((cache) => cache.put(request, copy));
      }
      return response;
    }))
  );
});
