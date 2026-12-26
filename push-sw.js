/* Push notification handlers. Add this line at the very top of your sw.js:
     importScripts('push-sw.js');
   Then bump your cache version so phones pick up the new service worker. */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  const count = d.count > 0 && self.navigator.setAppBadge ? self.navigator.setAppBadge(d.count).catch(() => {}) : null;
  e.waitUntil(Promise.all([count, self.registration.showNotification(d.title || 'Money Engines', {
    body: d.body || '', icon: 'icon-v2-192.png', badge: 'icon-v2-192.png', tag: d.tag || 'me', data: { url: d.url || './' }
  }), self.clients.matchAll({ type: 'window' }).then(l => l.forEach(c => c.postMessage('badge')))]));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const u = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    for (const c of l) if (c.url.startsWith(self.registration.scope) && 'focus' in c) { if (c.navigate) c.navigate(u); return c.focus(); }
    return clients.openWindow(u);
  }));
});
