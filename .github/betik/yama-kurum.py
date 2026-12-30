# Arama kutusundaki kurum listesi (tercih.js) için açık ilanları AM.ilan() ile verir. Kullanım: python3 -I yama-kurum.py sayfa.html [...]
import sys
for p in sys.argv[1:]:
    s=open(p,encoding='utf8').read();a='AM={esc,'
    if s.count(a)!=1:raise SystemExit(f'{p}: {s.count(a)} kez')
    open(p,'w',encoding='utf8').write(s.replace(a,'AM={ilan:()=>ilan.filter(canli),esc,'))
