// Uygulama her açıldığında yeni ilan duyurularına abone olur; izin yoksa ister, reddedilmişse hatırlatır.
(() => {
  const C = window.Capacitor;
  if (!C?.isNativePlatform?.() || !(C.PluginHeaders || []).some(h => h.name === 'FirebaseMessaging')) return;
  const f = (m, o = {}) => C.nativePromise('FirebaseMessaging', m, o);
  let k;
  const kutu = acik => {
    if (acik) { k?.remove(); k = null; return }
    if (k) return;
    k = document.createElement('div'); k.id = 'bld';
    k.innerHTML = '<b>Bildirimler kapalı</b><p>Yeni ilan yayınlandığında haberin olmaz.</p><button class="go">Bildirimleri aç</button>';
    k.querySelector('button').onclick = async () => { if ((await izin(true)) !== 'granted') k.querySelector('p').textContent = 'Telefonunun ayarlarından bu uygulamayı bul ve Bildirimler seçeneğini aç.' };
    (document.getElementById('not') || document.body).prepend(k);
  };
  const izin = async iste => {
    let s = (await f('checkPermissions')).receive;
    if (s !== 'granted' && (iste || s.startsWith('prompt'))) s = (await f('requestPermissions')).receive;
    kutu(s === 'granted'); return s;
  };
  const abone = async () => { for (let i = 0; i < 4; i++) try { await f('subscribeToTopic', { topic: 'yeni-ilan' }); return } catch { await new Promise(r => setTimeout(r, 3000 * (i + 1))) } };
  (async () => {
    if (C.getPlatform() === 'android') await f('createChannel', { id: 'yeni-ilan', name: 'Yeni ilanlar', description: 'Yeni kamu ilanı yayınlandığında haber verir', importance: 4 }).catch(() => {});
    await izin().catch(() => {}); await abone();
  })();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) f('checkPermissions').then(r => { kutu(r.receive === 'granted'); if (r.receive === 'granted') abone() }).catch(() => {}) });
})();
