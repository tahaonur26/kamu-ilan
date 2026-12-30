# Sayfaya "Bugün eklenen" sekmesini ekler. Kullanım: python3 -I yama-bugun.py sayfa.html
import sys
p=sys.argv[1];s=open(p,encoding='utf8').read()
def r(a,b):
    global s
    if s.count(a)!=1:raise SystemExit(f'{s.count(a)} kez: {a[:80]}')
    s=s.replace(a,b)
r("const yeniBak=()=>{if(gorulenL===ilan)return;gorulenL=ilan;","""/* Bugün eklenenler: eklenme.json (ilan kimliği -> listeye girdiği gün). Orada yoksa bu telefonda ilk görüldüğü güne bakılır. */
let EKL=null;const gunS=t=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`},bugunMu=x=>{const e=EKL?.[x.id],t=gorulen?.m[x.id];return e?e===gunS(Date.now()):!!t&&gunS(t)===gunS(Date.now())};
const ekAl=async()=>{for(const u of[...new Set([AM.adres(),''])])try{const r=await fetch(u+'eklenme.json',{cache:'no-cache',signal:AbortSignal.timeout(15000)});if(!r.ok)throw 0;const j=await r.json();if(!j||typeof j!=='object')throw 0;EKL=j;ciz();return}catch{}};
const yeniBak=()=>{if(gorulenL===ilan)return;gorulenL=ilan;ekAl();""")
r("sec={u:x=>x.s==='u',","sec={bg:bugunMu,u:x=>x.s==='u',")
r("T=pr?[['u','Uygun'],","T=pr?[['bg','Bugün eklenen'],['u','Uygun'],")
r("['tum','Tümü']]:[];","['tum','Tümü']]:[['bg','Bugün eklenen'],['tum','Tümü']];")
r("(!yalYeni||yeniMi(x))","(!yalYeni||tab==='bg'||yeniMi(x))")
r(".sort((x,y)=>$('sira').value==='kisi'?",".sort((x,y)=>tab==='bg'&&pr&&(x.s==='n')-(y.s==='n')||($('sira').value==='kisi'?")
r("SIRA.indexOf(x.s)-SIRA.indexOf(y.s));\n $('sayi')","SIRA.indexOf(x.s)-SIRA.indexOf(y.s)));\n $('sayi')")
r("pr&&(tab==='tum'||tab==='tk')?`<span class=\"st","pr&&(tab==='tum'||tab==='tk'||tab==='bg')?`<span class=\"st")
r("k!==tab&&k!=='tum'&&(tab!=='tum'","k!==tab&&k!=='tum'&&k!=='bg'&&(tab!=='tum'")
r(":'Bu seçimde ilan yok. Filtreleri",":tab==='bg'?(v.some(bugunMu)?'Bugün eklenenler arasında bu seçime uyan ilan yok. Aramayı ve filtreleri temizle.':'Bugün henüz yeni ilan eklenmedi. Yeni ilanlar gün içinde burada görünür.'):'Bu seçimde ilan yok. Filtreleri")
r("ts=k=>!pr||tab==='tk'||tab==='n'||","ts=k=>!pr||tab==='tk'||tab==='n'||tab==='bg'||")
open(p,'w',encoding='utf8').write(s)
