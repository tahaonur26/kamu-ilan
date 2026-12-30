// Yeni açıklanan alım sonuçlarını (www/tercih/sonuclar.json) web/iPhone abonelerine ve Android uygulamasına bildirir.
// Bildirilenler Firestore /ayar/sonuc belgesinde tutulur. Gece 22.00-08.00 arası bekler. İlk çalışma yalnızca kaydeder.
import { readFileSync } from 'node:fs';
import { createSign } from 'node:crypto';
import webpush from 'web-push';

const { FIREBASE_SUNUCU, FIRESTORE_KOK, FCM_KOK, HEDEF_DENEME, AN, SONUCLAR } = process.env;
if (!FIREBASE_SUNUCU) { console.log('FIREBASE_SUNUCU yok, sonuç bildirimi kapalı.'); process.exit(0); }
const h = JSON.parse(FIREBASE_SUNUCU), KOK = `${FIRESTORE_KOK || 'https://firestore.googleapis.com'}/v1/projects/${h.project_id}/databases/(default)/documents`;
const HEDEF = HEDEF_DENEME ? /^https:\/\/127\.0\.0\.1:/ : /^https:\/\/(web\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com)\//;
const giris = async kapsam => {
  const b = o => Buffer.from(JSON.stringify(o)).toString('base64url'), t = Math.floor(Date.now() / 1000);
  const g = `${b({ alg: 'RS256', typ: 'JWT' })}.${b({ iss: h.client_email, scope: 'https://www.googleapis.com/auth/' + kapsam, aud: h.token_uri, iat: t, exp: t + 3000 })}`;
  const r = await fetch(h.token_uri, { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${g}.${createSign('RSA-SHA256').update(g).sign(h.private_key, 'base64url')}` }) });
  if (!r.ok) throw new Error('Firebase girişi olmadı: ' + r.status);
  return (await r.json()).access_token;
};
const tok = await giris('datastore');
const fs = async (yol, o = {}) => {
  const r = await fetch(KOK + yol, { ...o, headers: { authorization: `Bearer ${tok}`, 'content-type': 'application/json' } });
  if (r.status === 404 && !o.method) return null;
  if (!r.ok) throw new Error(`Firestore ${r.status}`);
  return r.json();
};
const an = AN ? new Date(AN) : new Date(), bugun = an.toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' }), saat = +an.toLocaleString('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Europe/Istanbul' });
const L = JSON.parse(readFileSync(SONUCLAR || 'www/tercih/sonuclar.json', 'utf8')).filter(x => x?.id && x.k && x.b && x.t);
const anahtar = x => `${x.id}|${x.tur || ''}`, once = await fs('/ayar/sonuc');
const eski = new Set(once ? JSON.parse(once.fields.gonderilen.stringValue) : []);
const kaydet = () => fs('/ayar/sonuc', { method: 'PATCH', body: JSON.stringify({ fields: { gonderilen: { stringValue: JSON.stringify([...new Set([...eski, ...L.map(anahtar)])]) } } }) });
if (!once) { await kaydet(); console.log(`İlk çalışma: ${L.length} sonuç kaydedildi, bildirim gönderilmedi.`); process.exit(0); }
// Listeye geç eklenen eski sonuçlar "yeni açıklandı" diye bildirilmez.
const taze = x => x.t.length === 7 ? x.t === bugun.slice(0, 7) : (Date.parse(bugun) - Date.parse(x.t)) / 864e5 <= 14;
const kalan = L.filter(x => !eski.has(anahtar(x))), yeni = kalan.filter(taze).sort((a, b) => b.t.localeCompare(a.t));
if (!yeni.length) { if (kalan.length) await kaydet(); console.log('Bildirilecek yeni sonuç yok.'); process.exit(0); }
if (saat >= 22 || saat < 8) { console.log(`${yeni.length} sonuç sabah bildirilecek.`); process.exit(0); }
await kaydet(); // önce kaydet: yarıda kalırsa aynı sonuç ikinci kez bildirilmesin
const b = yeni.length === 1 ? 'Alım sonucu açıklandı' : `${yeni.length} alım sonucu açıklandı`;
const m = yeni.slice(0, 3).map(x => `${x.k}: ${x.b}`).join('\n') + (yeni.length > 3 ? `\nve ${yeni.length - 3} sonuç daha` : '');
let hata = 0;

try {
  const r = await fetch(`${FCM_KOK || 'https://fcm.googleapis.com'}/v1/projects/${h.project_id}/messages:send`, {
    method: 'POST', headers: { authorization: `Bearer ${await giris('firebase.messaging')}`, 'content-type': 'application/json' },
    body: JSON.stringify({ message: { topic: 'liste', data: { tur: 'sonuc' }, notification: { title: b, body: m }, android: { priority: 'high', ttl: '43200s', collapse_key: 'sonuc', notification: { channel_id: 'ilan', icon: 'ic_bildirim', color: '#5f7552', tag: 'sonuc' } } } })
  });
  if (!r.ok) throw new Error(r.status); console.log('Android: gönderildi.');
} catch (e) { hata++; console.log('::error::Android gönderilemedi: ' + e.message) }

const g = await fs('/ayar/gizli'), A = []; let s = '', ok = 0;
if (g) do { const r = await fs('/aboneler?pageSize=300' + (s && '&pageToken=' + encodeURIComponent(s))); A.push(...(r.documents || [])); s = r.nextPageToken } while (s);
const paket = JSON.stringify({ b, m, t: 'sonuc', web_push: 8030, notification: { title: b, body: m, navigate: 'https://tahaonur26.github.io/kamu-ilan/www/index.html?b=sonuc', tag: 'sonuc' } });
const vapid = g && { subject: 'https://tahaonur26.github.io/kamu-ilan/', publicKey: g.fields.acik.stringValue, privateKey: g.fields.gizli.stringValue };
for (let i = 0; i < A.length; i += 20) await Promise.all(A.slice(i, i + 20).map(async d => {
  const f = d.fields, e = f.e?.stringValue || ''; if (!HEDEF.test(e)) return;
  try { await webpush.sendNotification({ endpoint: e, keys: { p256dh: f.p.stringValue, auth: f.a.stringValue } }, paket, { vapidDetails: vapid, TTL: 43200, urgency: 'high', timeout: 15000 }); ok++ }
  catch (x) { if (x.statusCode !== 404 && x.statusCode !== 410) { hata++; console.log('Gönderilemedi:', x.statusCode || x.code || x.name) } }
}));
console.log(`${yeni.length} yeni sonuç. Web/iPhone gönderilen kişi: ${ok}, hata: ${hata}`);
process.exit(hata ? 1 : 0);
