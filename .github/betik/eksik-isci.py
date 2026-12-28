# İŞKUR'daki açık kamu işçi ilanlarından (belediye şirketleri, SYDV'ler) www/ilanlar.json'da olmayanları yazar.
# Kullanım: curl -sSL https://kariyeragaci.com/kamu-isci-alimi/ -o liste.html && python3 -I .github/betik/eksik-isci.py liste.html
import datetime, html, json, re, sys
AY = {a: i + 1 for i, a in enumerate('Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split())}
anahtar = lambda u: (re.search(r'iskur\.gov\.tr/medya/([^/]+)', u) or [0, None])[1]
bizde = {anahtar(x['url']) for x in json.load(open('www/ilanlar.json', encoding='utf-8'))}
simdi = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=3))).strftime('%Y-%m-%d %H:%M')
sayfa = open(sys.argv[1], encoding='utf-8').read()
hepsi = re.findall(r'<li><a href="([^"]*)"[^>]*>(.*?)</a><span>(.*?)</span></li>', sayfa, re.S)
if len(hepsi) < 20:
    sys.exit(f'Sayfa beklenen biçimde değil ({len(hepsi)} ilan okundu), karşılaştırma yapılmadı.')
eksik, gorulen = [], set()
for u, ad, ek in hepsi:
    u, ad, ek = html.unescape(u), html.unescape(re.sub('<[^>]+>', '', ad)).replace(' (kamu işçi alımı)', ''), html.unescape(ek)
    k, t = anahtar(u), re.search(r'Son başvuru: (\d+) (\S+) (\d{4})(?:, (\d\d:\d\d))?', ek)
    if not k or not t or k in bizde or k in gorulen or re.search('ihale', u + ad, re.I):
        continue
    son = f'{t[3]}-{AY[t[2]]:02}-{int(t[1]):02}'
    if f'{son} {t[4] or "23:59"}' < simdi:
        continue
    gorulen.add(k)
    eksik.append({'kurum': ad, 'il': ek.split(' · ')[0], 'son': son, 'saat': t[4] or '', 'url': u})
print(f'{len(hepsi)} ilan okundu, {len(eksik)} eksik')
for x in sorted(eksik, key=lambda x: x['son']):
    print(json.dumps(x, ensure_ascii=False))
