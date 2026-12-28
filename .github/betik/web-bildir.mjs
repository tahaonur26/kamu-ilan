// Ana ekrana eklenen web sürümünü (iPhone) kullananlara yeni ilan ve yenilik bildirimi gönderir.
// Kurulum: Firestore kuralları firebase/firestore.rules, sunucu anahtarı FIREBASE_SUNUCU gizli bilgisinde.
// Yenilik duyurmak için www/surum.json içinde no artırılır ve metin yazılır. Gece 22.00-08.00 arası bekler.
import { readFileSync } from 'node:fs';
import { createSign } from 'node:crypto';
import webpush from 'web-push';

if (!process.env.FIREBASE_SUNUCU) { console.log('FIREBASE_SUNUCU eklenmemiş, web bildirimi kapalı.'); process.exit(0); }
const h = JSON.parse(process.env.FIREBASE_SUNUCU), D = `projects/${h.project_id}/databases/(default)/documents`, KOK = (process.env.FIRESTORE_KOK || 'https://firestore.googleapis.com') + '/v1/';
const HEDEF = process.env.HEDEF_DENEME ? /^https:\/\/127\.0\.0\.1:/ : /^https:\/\/(web\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com)\//;
async function giris() {
  if (process.env.FIRESTORE_KOK) return 'owner';
  const b = o => Buffer.from(JSON.stringify(o)).toString('base64url'), t = Math.floor(Date.now() / 1000);
  const g = `${b({ alg: 'RS256', typ: 'JWT' })}.${b({ iss: h.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: h.token_uri, iat: t, exp: t + 3000 })}`;
  const r = await fetch(h.token_uri, { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${g}.${createSign('RSA-SHA256').update(g).sign(h.private_key, 'base64url')}` }) });
  if (!r.ok) throw new Error('Firebase girişi olmadı: ' + r.status);
  return (await r.json()).access_token;
}
const tok = await giris();
const fs = async (yol, o = {}) => {
  const r = await fetch(KOK + D + yol, { ...o, headers: { authorization: `Bearer ${tok}`, 'content-type': 'application/json' } });
  if (r.status === 404 && !o.method) { const j = await r.json(); if (/database/i.test(j.error?.message) && !/Document/.test(j.error.message)) throw new Error('Firestore veritabanı açılmamış.'); return null }
  if (!r.ok) throw new Error(`Firestore ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r.json();
};
const yaz = (yol, o) => fs(yol, { method: 'PATCH', body: JSON.stringify({ fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { stringValue: v }])) }) });

// Gönderim anahtarı ilk çalışmada üretilir; gizli yarısını yalnızca sunucu hesabı okuyabilir.
let g = await fs('/ayar/gizli');
if (!g) { const k = webpush.generateVAPIDKeys(); await yaz('/ayar/gizli', { acik: k.publicKey, gizli: k.privateKey }); g = await fs('/ayar/gizli'); console.log('Gönderim anahtarı oluşturuldu.'); }
const vapid = { subject: 'https://tahaonur26.github.io/kamu-ilan/', publicKey: g.fields.acik.stringValue, privateKey: g.fields.gizli.stringValue };
if ((await fs('/ayar/acik'))?.fields.k.stringValue !== vapid.publicKey) await yaz('/ayar/acik', { k: vapid.publicKey });

const A = []; let s = '';
do { const r = await fs('/aboneler?pageSize=300' + (s && '&pageToken=' + encodeURIComponent(s))); A.push(...(r.documents || [])); s = r.nextPageToken } while (s);
console.log('Kayıtlı telefon:', A.length);

const an = process.env.AN ? new Date(process.env.AN) : new Date(), saat = +an.toLocaleString('en-GB', { timeZone: 'Europe/Istanbul', hour: '2-digit', hour12: false }), bugun = an.toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });
const L = JSON.parse(readFileSync(process.env.LISTE || 'www/ilanlar.json', 'utf8')), once = await fs('/ayar/durum');
const eski = new Set(once ? JSON.parse(once.fields.ilanlar.stringValue) : []), yeni = L.filter(x => !eski.has(x.id) && x.son >= bugun);
const S = JSON.parse(readFileSync(process.env.SURUM || 'www/surum.json', 'utf8')), yenilik = once && S.no > +once.fields.surum.stringValue && S.metin;
const kaydet = () => yaz('/ayar/durum', { surum: String(S.no), ilanlar: JSON.stringify([...new Set([...eski, ...L.map(x => x.id)])]) });
if (!once) { await kaydet(); console.log('İlk çalışma: mevcut ilanlar kaydedildi, bildirim gönderilmedi.'); process.exit(0); }
const gunluk = process.env.OLAY === 'gunluk' && JSON.parse(readFileSync('.github/betik/gunluk.json', 'utf8'));
if (!gunluk && !yeni.length && !yenilik) { console.log('Yeni ilan veya yenilik yok.'); process.exit(0); }
// surum.json'da hemen: true ise yenilik gece beklemez
if (!gunluk && (saat >= 22 || saat < 8) && !(yenilik && S.hemen)) { console.log(`${yeni.length} yeni ilan${yenilik ? ' ve yenilik' : ''} sabah bildirilecek.`); process.exit(0); }
if (!gunluk) await kaydet(); // önce kaydet: yarıda kalırsa aynı ilan ikinci kez bildirilmesin
const m = yeni.slice(0, 3).map(x => `${x.k}: ${x.b}`).join('\n') + (yeni.length > 3 ? `\nve ${yeni.length - 3} ilan daha` : '');
const SITE = 'https://tahaonur26.github.io/kamu-ilan/www/index.html';
// iOS 18.4+ için bildirimsel biçim (web_push); eski sürümlerde sw.js b, m, t alanlarını kullanır.
const paket = ({ u, ...g }) => ({ ...g, web_push: 8030, notification: { title: g.b, body: g.m, navigate: SITE + u, tag: g.t } });
const govdeler = [];
if (gunluk) govdeler.push({ b: gunluk.baslik, m: gunluk.metin, t: 'gunluk', u: '' });
else {
if (yeni.length) govdeler.push({ b: yeni.length === 1 ? 'Yeni kamu ilanı' : `${yeni.length} yeni kamu ilanı`, m, t: yeni[0].id, u: '?b=ilan&i=' + yeni.slice(0, 20).map(x => encodeURIComponent(x.id)).join(',') });
if (yenilik) govdeler.push({ b: 'Atanır mıyım? yenilendi', m: S.metin, t: 'surum', u: '?b=surum' });
}
let ok = 0, silinen = 0, hata = 0;
for (let i = 0; i < A.length; i += 20) await Promise.all(A.slice(i, i + 20).map(async d => {
  const f = d.fields, e = f.e?.stringValue || ''; if (!HEDEF.test(e)) return;
  try { for (const g of govdeler) await webpush.sendNotification({ endpoint: e, keys: { p256dh: f.p.stringValue, auth: f.a.stringValue } }, JSON.stringify(paket(g)), { vapidDetails: vapid, TTL: gunluk ? 9000 : 43200, urgency: 'high', timeout: 15000 }); ok++ }
  catch (x) { if (x.statusCode === 404 || x.statusCode === 410) { await fs('/aboneler/' + d.name.split('/').pop(), { method: 'DELETE' }); silinen++ } else { hata++; console.log('Gönderilemedi:', x.statusCode || x.code || x.name) } }
}));
console.log(`${gunluk ? 'Akşam hatırlatması' : yeni.length + ' yeni ilan' + (yenilik ? ', 1 yenilik' : '')}. Gönderilen kişi: ${ok}, silinen eski kayıt: ${silinen}, hata: ${hata}`);
process.exit(hata && !ok ? 1 : 0);
