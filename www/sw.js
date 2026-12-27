// Yalnızca bildirim gösterir; sayfa dosyalarını saklamaz.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let v = {}; try { v = e.data.json() } catch {}
  e.waitUntil(self.registration.showNotification(v.b || 'Yeni kamu ilanı', { body: v.m || 'Listeye bakmak için dokun.', icon: 'simge-192.png', tag: v.t || 'ilan' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  // Açık sayfa eski kalmış olabilir: tazelenmesi istenir. Sayfa yoksa yeni pencere açılır.
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    if (!l[0]) return self.clients.openWindow('./index.html');
    l[0].postMessage('tazele');
    return l[0].focus().catch(() => self.clients.openWindow('./index.html'));
  }));
});
