/* ENGLISH STEP BY STEP — service worker
   Shell + content data are precached so the app opens offline.
   Audio clips are cached the first time they are played (one file per word). */
const VERSION = 'ess-v1.0.0';
const SHELL = [
  './',
  './index.html',
  './assets/styles.css',
  './assets/store.js',
  './assets/audio.js',
  './assets/core.js',
  './assets/views.js',
  './assets/views2.js',
  './assets/views3.js',
  './assets/app.js',
  './assets/data/levels.json',
  './assets/data/alphabet.json',
  './assets/data/phonics.json',
  './assets/data/vocab.json',
  './assets/data/reading.json',
  './assets/data/dialogues.json',
  './assets/data/exams.json',
  './audio/manifest.json',
  './docs/audio-meta.json',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()).catch(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // audio clips: cache first, then network, then keep it
  if (url.pathname.indexOf('/audio/') !== -1 && !url.pathname.endsWith('manifest.json')) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copy));
        return res;
      }).catch(() => new Response('', { status: 504 })))
    );
    return;
  }

  // everything else: network first, fall back to cache (so updates land)
  e.respondWith(
    fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
