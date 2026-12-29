// www/ilanlar.json içindeki, uygulamanın listesini durduran yazımları onarır (Android 1.14 ve öncesi bunlarda takılıyor).
import {readFileSync,writeFileSync} from 'node:fs';
const D=process.argv[2]||'www/ilanlar.json',S=readFileSync('www/index.html','utf8'),E=/EHL=\{([^}]*)\}/.exec(S);
if(!E)throw new Error('EHL sözlüğü bulunamadı');
const EHL=new Set([...E[1].matchAll(/(?:^|,|\])\s*['"]?([A-Z]\w?)['"]?\s*:/g)].map(m=>m[1]));
if(!EHL.has('B')||!EHL.has('C'))throw new Error('EHL okunamadı: '+[...EHL]);
const ham=readFileSync(D,'utf8'),L=JSON.parse(ham),not=[],ust={CE:'C',C1:'C',C1E:'C',DE:'D',D1:'D',D1E:'D',BE:'B',A:'A2'};
for(const x of L)for(const k of x.kd){
 const ek=(a,m)=>{not.push(`${x.id}: ${a}`);k.dk=[m,k.dk].filter(Boolean).join('. ')};
 if(k.ehl!=null&&!EHL.has(k.ehl)){const e=String(k.ehl),u=ust[e];if(u&&EHL.has(u))k.ehl=u;else delete k.ehl;ek('ehliyet '+e,e+' sınıfı ehliyet gerekiyor')}
 if(k.s&&!(Array.isArray(k.s)&&k.s.every(Array.isArray))){if(Array.isArray(k.s))k.s=k.s.map(z=>Array.isArray(z)?z:[z]);else delete k.s;ek('belge biçimi','Belge şartını resmî metinden kontrol et')}
 if(k.d&&!Array.isArray(k.d)){const d=String(k.d);delete k.d;ek('bölüm biçimi','Bölüm: '+d)}
 if(x.ik?.yer&&!Array.isArray(x.ik.yer)){delete x.ik.yer;not.push(x.id+': ikamet yeri')}
}
if(not.length)writeFileSync(D,ham.slice(0,400).includes('", "')?JSON.stringify(L,null,1).replace(/\n\s*/g,' '):JSON.stringify(L));
console.log(not.length?'Onarıldı:\n'+not.join('\n'):'Liste sağlam');
