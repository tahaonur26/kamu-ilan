// Ana ekrana eklenen web sürümünde (iPhone) yeni ilan bildirimi. Proje adı boşken hiçbir şey yapmaz.
(() => {
  const PROJE = 'kamu-ilan-484e0', KOK = 'https://firestore.googleapis.com/v1/';
  if (!PROJE || window.Capacitor?.isNativePlatform?.() || window.Kopru) return;
  const D = `projects/${PROJE}/databases/(default)/documents`, ls = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v) } catch { return null } };
  const ana = navigator.standalone || matchMedia('(display-mode: standalone)').matches, ios = /iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const var_ = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  let k;
  const kapat = () => { k?.remove(); k = null };
  const kutu = (b, m, dugme) => {
    kapat(); k = document.createElement('div'); k.id = 'bld'; k.setAttribute('role', 'status');
    k.innerHTML = '<b></b><p></p><div class="act"></div>'; k.children[0].textContent = b; k.children[1].textContent = m;
    if (dugme) { const x = document.createElement('button'); x.className = 'go'; x.textContent = dugme; x.onclick = ac; k.lastChild.append(x) }
    const s = document.createElement('button'); s.textContent = dugme ? 'Sonra' : 'Tamam'; s.onclick = () => { ls('kie-bld', Date.now()); kapat() }; k.lastChild.append(s);
    (document.getElementById('not') || document.body).prepend(k);
  };
  const cevir = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const abone = async () => {
    const r = await navigator.serviceWorker.ready;
    const c = await fetch(KOK + D + '/ayar/acik', { cache: 'no-store', signal: AbortSignal.timeout(15000) }); if (!c.ok) throw Error('anahtar ' + c.status);
    const a = (await c.json()).fields.k.stringValue;
    let p = await r.pushManager.getSubscription();
    if (p && ls('kie-bld-anahtar') !== a) { await p.unsubscribe(); p = null }
    p ||= await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cevir(a) });
    const j = p.toJSON(), imza = a + p.endpoint;
    if (ls('kie-bld-kayit') === imza && Date.now() - ls('kie-bld-zaman') < 6048e5) return;
    const id = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(p.endpoint)))].map(x => x.toString(16).padStart(2, '0')).join('');
    const y = await fetch(KOK + D + ':commit', { method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(15000), body: JSON.stringify({ writes: [{ update: { name: D + '/aboneler/' + id, fields: { e: { stringValue: p.endpoint }, p: { stringValue: j.keys.p256dh }, a: { stringValue: j.keys.auth } } }, updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }] }] }) });
    if (!y.ok) throw Error('kayıt ' + y.status);
    ls('kie-bld-anahtar', a); ls('kie-bld-kayit', imza); ls('kie-bld-zaman', Date.now());
  };
  const KAPALI = ['Bildirimler kapalı', 'Açmak için iPhone\'da Ayarlar > Bildirimler > Kamu İlan bölümünden izin ver.'];
  async function ac(e) {
    const b = e.currentTarget; b.disabled = true;
    // İzin, dokunuşun hemen ardından istenmeli; önce başka bir şey beklenirse iPhone reddeder.
    const s = await Notification.requestPermission();
    if (s !== 'granted') { kutu(...KAPALI); return }
    try { await abone(); (await navigator.serviceWorker.ready).showNotification('Bildirimler açıldı', { body: 'Yeni kamu ilanı çıkınca buradan haber vereceğiz.', icon: 'simge-192.png', tag: 'deneme' }); kapat() }
    catch { kutu('Bildirim açılamadı', 'İnternetini kontrol edip tekrar dene.', 'Tekrar dene') }
  }
  const bekle = () => Date.now() - (ls('kie-bld') || 0) < 6048e5;
  if (var_ && ana) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    if (Notification.permission === 'granted') abone().catch(() => {});
    else if (!bekle()) Notification.permission === 'denied' ? kutu(...KAPALI) : kutu('Yeni ilanlardan haberin olsun', 'Yeni kamu ilanı çıkınca ve uygulama yenilenince telefonuna bildirim gelsin.', 'Bildirimleri aç');
  } else if (ios && !bekle()) kutu('Bildirim almak ister misin?', ana ? 'Bunun için iPhone\'unu iOS 16.4 veya üstüne güncelle.' : 'Safari\'de Paylaş düğmesine, sonra Ana Ekrana Ekle\'ye dokun. Uygulamayı ana ekrandaki simgeden açınca bildirimleri açabilirsin.');
})();
