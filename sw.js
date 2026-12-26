importScripts('push-sw.js');
const VERSION = 'me-v11';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-v2-192.png', 'icon-v2-512.png', 'apple-touch-icon-v2.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Never cache the backend, sign-in SDKs or any other site: live data only.
  if (url.origin !== self.location.origin) return;

  // Pages: network first so updates arrive, cached copy when offline.
  if (req.mode === 'navigate') {
    const saved = () => caches.match('index.html').then(r => r || caches.match('./'));
    const net = fetch(req).then(res => {
      // Only remember good pages. A 404 during a GitHub deploy must never be saved.
      if (!res.ok) return saved().then(r => r || res);
      const copy = res.clone();
      e.waitUntil(caches.open(VERSION).then(c => c.put('index.html', copy)));
      return res;
    }).catch(saved);
    // Slow network: after 0.8s open the saved copy, so the loading screen appears quickly.
    const soon = new Promise(done => setTimeout(done, 800)).then(saved).then(r => r || net);
    e.waitUntil(net);
    e.respondWith(Promise.race([net, soon]));
    return;
  }
  // Static files: cache first, refresh in background.
  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
