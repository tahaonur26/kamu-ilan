// Android uygulamasına "liste değişti" ya da "yeni sürüm var" işareti gönderir. Hangi ilanın kime uyduğuna telefon karar verir.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createSign } from 'node:crypto';

const { OLAY, ONCEKI, SURUM_ETIKETI, FIREBASE_SUNUCU, FCM_KOK } = process.env;
const sha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
let veri, gorunen;
if (OLAY === 'gunluk') {
  // Uygulama kapalıyken telefon bunu kendisi gösterir (1.12 ve sonrası); uygulama açıksa gösterilmez.
  const g = JSON.parse(readFileSync('.github/betik/gunluk.json', 'utf8'));
  veri = { tur: 'gunluk' };
  gorunen = { notification: { title: g.baslik, body: g.metin }, ek: { ttl: '9000s', notification: { channel_id: 'ilan', icon: 'ic_bildirim', color: '#5f7552', tag: 'gunluk' } } };
} else if (OLAY === 'duyuru') {
  // Tek seferlik duyuru: .github/betik/duyuru.json değişince herkese gider.
  const g = JSON.parse(readFileSync('.github/betik/duyuru.json', 'utf8'));
  veri = { tur: 'duyuru' };
  gorunen = { notification: { title: g.baslik, body: g.metin }, ek: { ttl: '86400s', notification: { channel_id: 'surum', icon: 'ic_bildirim', color: '#5f7552', tag: 'duyuru' } } };
} else if (OLAY === 'sayfa') {
  // Kurulum gerektirmeyen ekran yenilemesi (www/android-sayfa.txt); telefon sessizce indirir, imzasına bakar.
  veri = { tur: 'sayfa' };
} else if (OLAY === 'release') {
  if (!/^android-1\.\d{1,6}$/.test(SURUM_ETIKETI || '')) { console.log('Android sürümü değil.'); process.exit(0); }
  veri = { tur: 'surum' };
} else {
  veri = { tur: 'ilan', liste: sha };
  if (OLAY === 'push') {
    const saat = +new Date().toLocaleString('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Europe/Istanbul' });
    if (saat >= 22 || saat < 8) { console.log('Gece: işaret sabah 08.23 çalışmasında gönderilecek.'); process.exit(0); }
    let eski;
    try { eski = new Set(JSON.parse(execFileSync('git', ['show', `${ONCEKI}:www/ilanlar.json`], { encoding: 'utf8', maxBuffer: 5e7, stdio: ['ignore', 'pipe', 'ignore'] })).map(x => x.id)); }
    catch { console.log('Önceki liste okunamadı, işaret yine de gönderiliyor.'); }
    const n = eski && JSON.parse(readFileSync('www/ilanlar.json', 'utf8')).filter(x => !eski.has(x.id)).length;
    if (n === 0) { console.log('Yeni ilan yok.'); process.exit(0); }
    if (n) console.log(n + ' yeni ilan.');
  }
}
if (!FIREBASE_SUNUCU) { console.log('::warning::FIREBASE_SUNUCU yok, işaret gönderilmedi.'); process.exit(0); }
const h = JSON.parse(FIREBASE_SUNUCU);
const b = o => Buffer.from(JSON.stringify(o)).toString('base64url'), t = Math.floor(Date.now() / 1000);
const g = `${b({ alg: 'RS256', typ: 'JWT' })}.${b({ iss: h.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: h.token_uri, iat: t, exp: t + 3000 })}`;
const y = await fetch(h.token_uri, { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${g}.${createSign('RSA-SHA256').update(g).sign(h.private_key, 'base64url')}` }) });
if (!y.ok) { console.log('::error::Firebase girişi olmadı: ' + y.status); process.exit(1); }
const r = await fetch(`${FCM_KOK || 'https://fcm.googleapis.com'}/v1/projects/${h.project_id}/messages:send`, {
  method: 'POST', headers: { authorization: `Bearer ${(await y.json()).access_token}`, 'content-type': 'application/json' },
  body: JSON.stringify({ message: { topic: 'liste', data: veri, ...(gorunen && { notification: gorunen.notification }), android: { priority: 'high', ttl: '14400s', collapse_key: veri.tur, ...gorunen?.ek } } })
});
console.log(r.ok ? `İşaret gönderildi (${veri.tur}).` : `::error::Gönderilemedi (${r.status}): ${(await r.text()).slice(0, 300)}`);
process.exit(r.ok ? 0 : 1);
