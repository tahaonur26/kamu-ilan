// Derlemeden önce: ilan listesinin adresini ve iletişim e-postasını sayfalara yazar.
import { readFileSync as r, writeFileSync as w } from 'node:fs';
const { DEPO, DAL, EPOSTA } = process.env;
w('www/ayar.js', r('www/ayar.js', 'utf8').replace(/window\.VERI_ADRESI = ".*";/, `window.VERI_ADRESI = "https://raw.githubusercontent.com/${DEPO}/${DAL}/www/";`));
const g = r('www/gizlilik.html', 'utf8');
if (EPOSTA) w('www/gizlilik.html', g.replaceAll('ILETISIM_EPOSTA', EPOSTA));
else console.log('::warning::ILETISIM_EPOSTA değişkeni boş. Mağazaya göndermeden önce ekle.');
