/* ENGLISH STEP BY STEP — service worker
   Two caches:
   - ess-shell-vX: the app itself (HTML, CSS, JS, content data). Versioned, replaced on update.
   - ess-media-v1: every audio clip. NEVER deleted, so a content update cannot throw the
     user back to needing the network for clips they already downloaded. */
const VERSION = 'ess-shell-v1.4.4';
const MEDIA = 'ess-media-v1';
const SHELL = [
  './',
  './index.html',
  './assets/styles.css',
  './assets/store.js',
  './assets/audio.js',
  './assets/offline.js',
  './assets/core.js',
  './assets/views.js',
  './assets/views2.js',
  './assets/views3.js',
  './assets/questions.js',
  './assets/views4.js',
  './assets/views5.js',
  './assets/profile.js',
  './assets/app.js',
  './assets/data/levels.json',
  './assets/data/alphabet.json',
  './assets/data/phonics.json',
  './assets/data/vocab.json',
  './assets/data/reading.json',
  './assets/data/dialogues.json',
  './assets/data/exams.json',
  './assets/data/talk.json',
  './audio/manifest.json',
  './audio/sizes.json',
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
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => k !== VERSION && k !== MEDIA).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // audio clips: cache first (any cache), then network, then keep the clip in the media cache
  if (url.pathname.indexOf('/audio/') !== -1 && !url.pathname.endsWith('manifest.json') && !url.pathname.endsWith('sizes.json')) {
    e.respondWith(
      caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(MEDIA).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => new Response('', { status: 504 })))
    );
    return;
  }

  // app shell and data: network first with no HTTP cache (so a returning learner gets the new
  // build at once), fall back to the cache when offline
  const isPage = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html');
  e.respondWith(
    fetch(req, isPage ? { cache: 'no-store' } : {}).then((res) => {
      const copy = res.clone();
      caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./index.html')))
  );
});
