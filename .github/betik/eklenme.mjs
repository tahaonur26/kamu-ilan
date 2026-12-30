// www/eklenme.json: her ilanın listeye girdiği gün (Europe/Istanbul), git geçmişinden bulunur.
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
const git=(...a)=>execFileSync('git',a,{encoding:'utf8',maxBuffer:1<<28}),D='www/ilanlar.json',C='www/eklenme.json';
const L=JSON.parse(readFileSync(D,'utf8')).map(x=>x.id),eski=existsSync(C)?JSON.parse(readFileSync(C,'utf8')):{},yeni={};
const gun=s=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date(s*1000));
const eksik=new Set(L.filter(i=>!eski[i]));for(const i of L)if(eski[i])yeni[i]=eski[i];
if(eksik.size)for(const s of git('log','--reverse','--format=%H %ct','--',D).trim().split('\n')){const[h,t]=s.split(' ');let K;try{K=JSON.parse(git('show',`${h}:${D}`))}catch{continue}for(const x of K)if(eksik.delete(x.id))yeni[x.id]=gun(+t);if(!eksik.size)break}
for(const i of eksik)yeni[i]=gun(Date.now()/1000);
const m=JSON.stringify(Object.fromEntries(Object.keys(yeni).sort().map(k=>[k,yeni[k]])),null,0);
if(!existsSync(C)||readFileSync(C,'utf8')!==m)writeFileSync(C,m);
const s={};for(const g of Object.values(yeni))s[g]=(s[g]||0)+1;console.log(JSON.stringify(s));
