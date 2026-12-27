// Yalnızca bildirim gösterir; sayfa dosyalarını saklamaz.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let v = {}; try { v = e.data.json() } catch {}
  e.waitUntil(self.registration.showNotification(v.b || 'Yeni kamu ilanı', { body: v.m || 'Listeye bakmak için dokun.', icon: 'simge-192.png', tag: v.t || 'ilan' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l[0] ? l[0].focus() : self.clients.openWindow('./index.html')));
});
