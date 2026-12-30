# Web/iPhone sayfasına ve artifact'a Android'deki koyu yeşil renkleri verir. Kullanım: python3 -I yama-koyu-web.py sayfa.html [...]
import sys
for p in sys.argv[1:]:
    s=open(p,encoding='utf8').read()
    def r(a,b):
        global s
        if s.count(a)!=1:raise SystemExit(f'{p}: {s.count(a)} kez: {a}')
        s=s.replace(a,b)
    r('--top:light-dark(#a9ba9b,#34432f);--topy:light-dark(#1c2618,#fff);--bg:light-dark(#f1f4ec,#0f130d);','--top:light-dark(#2c4724,#1d2b18);--topy:#fff;--bg:light-dark(#e8eee1,#0a0d08);')
    r('--line:light-dark(#d6dfcd,#343f2e);--blue:light-dark(#4f6644,#b5c9a3);--tint:light-dark(#e4ebdc,#2a3523);','--line:light-dark(#c3d0b7,#343f2e);--blue:light-dark(#2f5222,#b5c9a3);--tint:light-dark(#d3e0c6,#2a3523);')
    r('#top button{background:#fff;color:#4f6644}','#top button{background:#fff;color:#2c4724}')
    r('background:light-dark(#ffffff70,#0000002b)!important','background:light-dark(#ffffff2b,#ffffff1f)!important')
    if 'theme-color' in s:
        r('content="#a9ba9b" media="(prefers-color-scheme:light)"','content="#2c4724" media="(prefers-color-scheme:light)"')
        r('content="#34432f" media="(prefers-color-scheme:dark)"','content="#1d2b18" media="(prefers-color-scheme:dark)"')
    open(p,'w',encoding='utf8').write(s)
