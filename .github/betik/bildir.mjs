// www/ilanlar.json'a eklenen her yeni ilan için uygulamayı kuran herkese bildirim gönderir.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createSign } from 'node:crypto';

const KONU = 'yeni-ilan', TEK_TEK = 3;
const oku = s => new Map(JSON.parse(s).map(x => [x.id, x]));
const yeniler = (eski, yeni) => [...yeni.values()].filter(x => !eski.has(x.id) && x.son >= new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' }));
const gun = s => new Date(s + 'T12:00:00Z').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const yer = x => (x.yer || x.il.map(i => [i])).map(([i, c]) => i === 'Türkiye' ? 'Türkiye geneli' : c ? `${i} / ${c}` : i).slice(0, 3).join(', ');
export const mesajlar = L => L.length <= TEK_TEK
  ? L.map(x => ({ title: `Yeni ilan: ${x.b}`, body: `${x.k} · ${yer(x)} · ${/bekleniyor/.test(x.b) ? "Başvuru tarihi açıklanacak" : "Son başvuru " + gun(x.son)}`, id: x.id }))
  : [{ title: `${L.length} yeni ilan yayınlandı`, body: L.slice(0, 3).map(x => `${x.k}: ${x.b}`).join(', ') + ` ve ${L.length - 3} ilan daha`, id: '' }];

async function anahtar(h) {
  const b = o => Buffer.from(JSON.stringify(o)).toString('base64url'), t = Math.floor(Date.now() / 1000);
  const g = `${b({ alg: 'RS256', typ: 'JWT' })}.${b({ iss: h.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: h.token_uri, iat: t, exp: t + 3000 })}`;
  const r = await fetch(h.token_uri, { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${g}.${createSign('RSA-SHA256').update(g).sign(h.private_key, 'base64url')}` }) });
  if (!r.ok) throw new Error('Firebase girişi olmadı: ' + r.status);
  return (await r.json()).access_token;
}

const once = process.env.ONCEKI;
let eski;
try { eski = oku(execFileSync('git', ['show', `${once}:www/ilanlar.json`], { encoding: 'utf8', maxBuffer: 5e7 })); }
catch { console.log('Önceki liste yok (ilk yükleme). Bildirim gönderilmedi.'); process.exit(0); }
const L = yeniler(eski, oku(readFileSync('www/ilanlar.json', 'utf8')));
if (!L.length) { console.log('Yeni ilan yok.'); process.exit(0); }
if (!process.env.FIREBASE_SUNUCU) { console.log(`::warning::${L.length} yeni ilan var. FIREBASE_SUNUCU eklenmediği için bildirim gönderilmedi.`); process.exit(0); }
const h = JSON.parse(process.env.FIREBASE_SUNUCU), tok = await anahtar(h), kok = process.env.FCM_KOK || 'https://fcm.googleapis.com';
let hata = 0;
for (const { id, ...n } of mesajlar(L)) {
  const r = await fetch(`${kok}/v1/projects/${h.project_id}/messages:send`, { method: 'POST', headers: { authorization: `Bearer ${tok}`, 'content-type': 'application/json' },
    body: JSON.stringify({ message: { topic: KONU, notification: n, data: { ilan: id }, android: { priority: 'high', notification: { channel_id: 'yeni-ilan' } }, apns: { headers: { 'apns-priority': '10' }, payload: { aps: { sound: 'default' } } } } }) });
  console.log(r.ok ? 'Gönderildi: ' : `::error::Gönderilemedi (${r.status}): `, n.title); if (!r.ok) hata = 1;
}
process.exit(hata);
