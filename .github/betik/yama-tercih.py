# Tercih robotunu (tercih.js) sayfaya bağlar. Kullanım: yama-tercih.py index.html
import sys
f=sys.argv[1];h=open(f,encoding='utf8').read()
def r(a,b):
  global h
  assert h.count(a)==1,(h.count(a),a[:80]);h=h.replace(a,b)
r("$('vIlan').hidden=v==='profil';","$('vIlan').hidden=v==='profil'||v==='tercih';if($('vTercih'))$('vTercih').hidden=v!=='tercih';")
r("b.removeAttribute('aria-current'));bas();ciz()}","b.removeAttribute('aria-current'));bas();ciz();if(v==='tercih')AM.tercih?.ac()}")
r("$('bas').textContent=v==='profil'?'Profilim':","$('bas').textContent=v==='profil'?'Profilim':v==='tercih'?'Tercih robotu':")
r("eşleşsin.'):v==='takip'?(t?","eşleşsin.'):v==='tercih'?'ÖSYM merkezi atamalarında bölümüne ve puanına uyan kadroları bul.':v==='takip'?(t?")
r("LS.set('kie-profil',null);LS.set('kie-takip',null);if(!r.every","LS.set('kie-profil',null);LS.set('kie-takip',null);{const t=LS.get('kie-tercih');if(t){delete t[AM.kisi()];LS.set('kie-tercih',t)}}if(!r.every")
a="document.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(b){gez(b.dataset.v);scrollTo(0,0)}};"
r(a,a+"""
window.AM={esc,LS,nrm,trh,fark,msg:t=>msg(t),ehl:p=>eh(p),profil:()=>pr,kisi:()=>typeof K==='undefined'?'1':K.a,ac:d=>pAc(d),kapa:d=>pKapa(d),adres:()=>{const u=typeof VURL!=='undefined'?VURL:window.VERI_ADRESI||'';return u&&u.replace(/\\/?$/,'/')},puanYaz:(t,v)=>{if(pr&&+pr[t]!==v){pr={...pr,[t]:String(v)};yaz(pr);sakla('profil',pr)}}};""")
i=h.rindex('}\n</script>',0,h.index('<script src="bildirim.js">')) if '<script src="bildirim.js">' in h else h.rindex('}\n</script>')
h=h[:i]+'}\n</script>\n<script src="tercih.js"></script>'+h[i+len('}\n</script>'):]
open(f,'w',encoding='utf8').write(h)
