// Yalnızca bildirim gösterir; sayfa dosyalarını saklamaz.
// iOS 18.4 ve üstü, içeriği bu dosyaya uğramadan gösterir ve dokununca notification.navigate adresini kendisi açar.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let v = {}; try { v = e.data.json() } catch {}
  const u = v.notification?.navigate || './index.html';
  e.waitUntil(Promise.all([
    self.registration.showNotification(v.b || 'Yeni kamu ilanı', { body: v.m || 'Listeye bakmak için dokun.', icon: 'simge-192.png', tag: v.t || 'ilan', data: { u } }),
    // Dokunuş sayfaya ulaşmazsa da uygulama açılınca gösterilsin diye son bildirim saklanır.
    v.notification ? caches.open('bildirim').then(c => c.put('son', new Response(JSON.stringify({ u, z: Date.now() })))).catch(() => {}) : null
  ]));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const u = e.notification.data?.u || './index.html';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    if (!l[0]) return self.clients.openWindow(u);
    l[0].postMessage({ ac: u });
    return l[0].focus().catch(() => self.clients.openWindow(u));
  }));
});
