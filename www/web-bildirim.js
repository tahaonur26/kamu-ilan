// Ana ekrana eklenen web sürümünde (iPhone) yeni ilan bildirimi. Proje adı boşken hiçbir şey yapmaz.
(() => {
  const PROJE = 'kamu-ilan-484e0', KOK = 'https://firestore.googleapis.com/v1/';
  if (window.Capacitor?.isNativePlatform?.() || window.Kopru) return;
  const ls = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v) } catch { return null } };
  // Bildirimin içeriği ve yenilikler ayrı bir pencerede gösterilir.
  const el = (t, m, c) => { const x = document.createElement(t); if (m) x.textContent = m; if (c) x.style.cssText = c; return x };
  const pencere = (baslik, satirlar) => {
    document.getElementById('bil')?.remove();
    const d = el('dialog'), u = el('ul', '', 'margin:14px 0 18px;padding:0;display:grid;gap:12px;list-style:none'), k = el('button', 'Kapat');
    d.id = 'bil'; d.style.cssText = 'margin:auto;width:calc(100% - 32px);max-width:480px;max-height:80dvh;border-radius:20px;padding:20px;box-sizing:border-box'; d.setAttribute('aria-labelledby', 'bilB');
    const h = el('h2', baslik, 'margin:0;font-size:24px'); h.id = 'bilB'; k.className = 'go'; k.onclick = () => d.close();
    for (const x of satirlar) { const l = el('li', '', 'display:block;margin:0;padding:12px 14px;border-radius:12px;background:var(--card)'); l.append(...[x].flat()); u.append(l) }
    d.append(h, u, k); d.addEventListener('close', () => { const m = d.querySelector('#msg'); if (m) document.body.append(m); d.remove() }); document.body.append(d); d.showModal(); k.focus();
  };
  const json = async f => { const r = await fetch(f, { cache: 'no-store' }); if (!r.ok) throw 0; return r.json() };
  const surumGoster = v => { if (!v.liste?.length) return; pencere('Atanır mıyım? yenilendi', v.liste); ls('kie-yenilik', v.no) };
  // u: ?b=surum veya ?b=ilan&i=kimlik,kimlik. Yazılar adresten değil, sitenin kendi dosyalarından alınır.
  const goster = async u => {
    const q = new URL(u, location.href).searchParams;
    if (q.get('b') === 'surum') { surumGoster(await json('surum.json')); return true }
    if (q.get('b') === 'sonuc') { for (let i = 0; i < 50 && !window.AM?.sonucAc; i++) await new Promise(r => setTimeout(r, 100)); return !!await window.AM?.sonucAc?.() }
    if (q.get('b') !== 'ilan') return false;
    const ids = (q.get('i') || '').split(','), L = (await json('ilanlar.json')).filter(x => ids.includes(x.id)); if (!L.length) return false;
    pencere(L.length === 1 ? 'Yeni kamu ilanı' : 'Yeni kamu ilanları', L.map(x => {
      const b = el('button', x.b, 'display:block;background:none;padding:6px 0;min-height:0;text-align:left;white-space:normal'); b.dataset.ac = x.id; b.addEventListener('click', () => document.getElementById('bil').close());
      return [b, el('div', x.k), el('div', 'Son başvuru: ' + new Date(x.son + 'T12:00:00Z').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'UTC' }))];
    })); return true;
  };
  const bekleyen = async () => { try { const c = await caches.open('bildirim'), r = await c.match('son'); if (!r) return; const v = await r.json(); await c.delete('son'); return Date.now() - v.z < 864e5 ? v.u : undefined } catch {} };
  // Neler yeni: surum.json'daki sayı artınca, uygulamayı daha önce kullanmış olana bir kez gösterilir.
  const yenilik = async () => {
    const v = await json('surum.json'), g = ls('kie-yenilik');
    if (!(g || ls('kie-profil') || ls('kie-takip') || ls('kie-bld-kayit'))) ls('kie-yenilik', v.no); else if (!(+g >= v.no)) surumGoster(v);
  };
  let degisti = false;
  document.addEventListener('input', e => { if (e.target.closest('#form,#belF')) degisti = true });
  document.addEventListener('submit', () => degisti = false);
  (async () => {
    const q = location.search; try {
      const b = await bekleyen();
      if (/[?&]b=/.test(q)) history.replaceState(null, '', location.pathname);
      if (!((/[?&]b=/.test(q) && await goster(q)) || (b && await goster(b)))) await yenilik();
    } catch {}
  })();
  // Uygulama açıkken: liste de tazelensin diye sayfa yeni adresle açılır; kaydedilmemiş form varsa yalnızca pencere gösterilir.
  const ac_ = async u => { if (!u) return; if (degisti) await goster(u).catch(() => {}); else { const a = new URL(u, location.href); if (a.origin === location.origin) location.replace(a.pathname + a.search + (a.search ? '&' : '?') + 'z=' + Date.now()) } };
  navigator.serviceWorker?.addEventListener('message', async e => { if (e.data?.ac) { await bekleyen(); ac_(e.data.ac) } });
  document.addEventListener('visibilitychange', async () => { if (!document.hidden) ac_(await bekleyen()) });
  if (!PROJE) return;
  const D = `projects/${PROJE}/databases/(default)/documents`;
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
  const KAPALI = ['Bildirimler kapalı', 'Açmak için iPhone\'da Ayarlar > Bildirimler > Atanır mıyım? bölümünden izin ver.'];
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
