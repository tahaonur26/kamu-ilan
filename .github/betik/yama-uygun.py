# "Uygun" sekmesini "Sana uygun" yapar, belirginleştirir ve açılışta seçili tutar. yama-bugun.py'den sonra: python3 -I yama-uygun.py sayfa.html
import sys
p=sys.argv[1];s=open(p,encoding='utf8').read()
def r(a,b):
    global s
    if s.count(a)!=1:raise SystemExit(f'{s.count(a)} kez: {a[:80]}')
    s=s.replace(a,b)
r("['u','Uygun'],","['u','Sana uygun'],")
r(".tabs:empty{display:none}",".tabs{align-items:center}.tabs [data-tab=u]{min-height:54px;border-radius:27px;padding:0 20px;font-size:19px;font-weight:700;background:var(--tint);color:var(--ink);border:2px solid var(--blue)}.tabs [data-tab=u][aria-pressed=true]{background:var(--blue);color:var(--on)}.tabs [data-tab=u]::before{content:\"✓\";margin-right:8px}.tabs:empty{display:none}")
i=s.index("$('tabs').innerHTML=T.map(");j=s.index(".join('')",i)+len(".join('')")
s=s[:j]+";sekG()"+s[j:]
r("let gorulen=null,gorulenL=null,yalYeni=false;","""let gorulen=null,gorulenL=null,yalYeni=false;
/* Seçili sekme satırda tam görünsün */
let sekS='';const sekG=()=>{const k=$('tabs'),b=k.querySelector('[aria-pressed=true]');if(!b||!k.clientWidth||sekS===tab+k.clientWidth)return;sekS=tab+k.clientWidth;const a=k.getBoundingClientRect(),c=b.getBoundingClientRect();if(c.right>a.right-16)k.scrollLeft+=c.right-a.right+16;else if(c.left<a.left+16)k.scrollLeft-=a.left+16-c.left};
/* Yarım saatten uzun kapalı kalıp yeniden açılınca "Sana uygun" ile başlar */
let gizZ=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){gizZ=Date.now();return}if(!gizZ||Date.now()-gizZ<18e5||!pr)return;gizZ=0;onTab='u';if(gorunum!=='ilan'||document.querySelector('dialog[open]')||$('ara').value)return;tab='u';yalYeni=false;ciz();scrollTo(0,0)});""")
open(p,'w',encoding='utf8').write(s)
