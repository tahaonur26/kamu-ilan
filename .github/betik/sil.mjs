// Son başvuru günü geçen ilanları www/ilanlar.json'dan siler (Europe/Istanbul). Son gün bugün olan ilan kalır.
import {readFileSync,writeFileSync} from 'node:fs';
const D=process.argv[2]||'www/ilanlar.json',ham=readFileSync(D,'utf8'),L=JSON.parse(ham);
const bugun=process.env.BUGUN||new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
const K=L.filter(x=>!(/^\d{4}-\d\d-\d\d$/.test(x.son)&&x.son<bugun));
if(!K.length)throw new Error('Liste tamamen boşalıyor, silinmedi');
if(K.length<L.length)writeFileSync(D,JSON.stringify(K));
console.log(`${bugun}: ${L.length-K.length} ilanın süresi dolmuş, ${K.length} ilan kaldı.`);
