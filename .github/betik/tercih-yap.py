#!/usr/bin/env python3
"""ÖSYM merkezi yerleştirme kılavuzundan (PDF) uygulamanın tercih verisini üretir.
Kullanım: python3 -I tercih-yap.py ayar.json cikti.json
ayar: {"kok":"pdf klasörü","ad","kod","durum":"acik|sonuc|bekle","bas","son","url","tablo":{"2":"t1.pdf",..},"puan":{..},"nitelik":{"2":..,"ozel":..}|{"hepsi":..},"alan":{"2":..}}
Sütunlar başlık adından bulunur; tanınmayan satır varsa hata verir, eksik veri yazmaz."""
import json,re,sys,os,subprocess
import pdfplumber
A=json.load(open(sys.argv[1],encoding='utf8'));K=A['kok']
def duz(s):return re.sub(r'\s+',' ',(s or '').replace('\n',' ')).strip()
def tr(s):return s.replace('i','İ').replace('ı','I').upper()
def tablolar(f):
  with pdfplumber.open(os.path.join(K,f)) as p:
    for s in p.pages:
      for t in s.extract_tables({'text_x_tolerance':1.5}):
        for r in t:yield r
      s.close()
def bas(r):return [tr(duz(x)) for x in r]
def sut(b,*ad):
  for a in ad:
    for i,x in enumerate(b):
      if x.startswith(a):return i
  return None
def kadrolar(f):
  c=None;out=[]
  for r in tablolar(f):
    b=bas(r)
    if b[0].startswith('ÖSYM'):
      c=dict(kod=0,kurum=sut(b,'KURUM'),un=sut(b,'KADRO-','KADRO','POZİSYON ÜN','ÜNVAN','UNVAN'),il=next(i for i,x in enumerate(b) if x in('İL','İL ADI')),ilce=next((i for i,x in enumerate(b) if x in('İLÇE','İLÇE ADI')),None),bir=sut(b,'BİRİM'),tes=sut(b,'TEŞKİLAT'),ad=sut(b,'ADET','POZİSYON SAYI','KONTENJAN'),ist=sut(b,'İSTİHDAM'),ac=sut(b,'AÇIKLAMA'),nit=[i for i,x in enumerate(b) if re.match(r'N[İI]T|\d$',x)])
      assert None not in(c['kurum'],c['un'],c['ad']) and c['nit'],b;continue
    if re.fullmatch(r'\d{9}',b[0]):
      g=lambda k:duz(r[c[k]]) if c[k] is not None else ''
      n=[duz(r[i]) for i in c['nit'] if duz(r[i])]
      if not all(re.fullmatch(r'\d{4}',x) for x in n):raise SystemExit(f'{f}: nitelik okunamadı {r}')
      if not g('ad').isdigit():raise SystemExit(f'{f}: adet okunamadı {r}')
      out.append(dict(kod=b[0],kurum=g('kurum'),un=g('un'),il=g('il'),ilce=g('ilce'),bir='' if g('bir')=='-' else g('bir'),tes=g('tes'),ad=int(g('ad')),ist=g('ist'),ac=g('ac'),nit=n))
    elif b[0] and not b[0].startswith(('TABLO','KPSS')) and not re.search('NİTEL',b[0]):raise SystemExit(f'{f}: tanınmayan satır {r}')
  return out
def puanlar(f):
  o={}
  for r in tablolar(f):
    b=[duz(x) for x in r]
    if re.fullmatch(r'\d{9}',b[0]):
      s=[float(x.replace(',','.')) if re.fullmatch(r'\d+,\d+',x) else None for x in b[-2:]];o[b[0]]=(int(b[-5]),int(b[-4]),*s)
  return o
def nitelik(f):
  M={};D={}
  for r in tablolar(f):
    b=[duz(x) for x in r]
    if not re.fullmatch(r'\d{4}',b[0]):continue
    k=b[0];M[k]=b[1]
    if k[0]=='2':
      if len(b)>=5 and b[2]:
        v=b[2]+':'+(b[3] or '*')
        if v not in D.setdefault(k,[]):D[k].append(v)
    else:
      for x in b[2:]:
        if re.fullmatch(r'\d{4}',x) and x not in D.setdefault(k,[]):D[k].append(x)
  return M,D
def metin(f):
  return subprocess.run(['pdftotext','-layout',os.path.join(K,f),'-'],capture_output=True,text=True,check=True).stdout
def liste(f):return {m[1]:m[2].strip() for m in re.finditer(r'^\s*(\d{4})\s+(\S.*?)\s*$',metin(f),re.M)}
def dallar(f):
  o={}
  for m in re.finditer(r'^\s*(\d{4})\s+(\S.*?)\s{2,}(-|\d+)\s+(\S.*?)\s*$',metin(f),re.M):
    o[m[1]+':'+('*' if m[3]=='-' else m[3])]=baslik(m[2])+('' if m[3]=='-' else ' / '+baslik(m[4]))
  return o
KUCUK={'VE','VEYA','İLE'}
def baslik(s):
  def k(w):
    if w in KUCUK:return w.replace('İ','i').lower()
    if re.fullmatch(r'(T\.C\.|A\.Ş\.?|TEİAŞ|DHMİ|KİT|A-B|PTT|TCDD|TÜİK|M\.?T\.?A\.?|I{2,3})',w):return w
    o='';ilk=True
    for c in w:
      if c.isalpha():o+=c if ilk else {'I':'ı','İ':'i'}.get(c,c.lower());ilk=False
      else:o+=c;ilk=c in"(-/.";
    return o
  return ' '.join(k(w) for w in s.split())
def bolumler(f):
  """Kılavuzun '2.x BAŞLIK (kod)' özel şart bölümleri"""
  t=re.sub(r'\n\s*\d{1,2}\s*\n(\f)?','\n',metin(f)).replace('\f','').split('\n');o={};k=[];i=0
  while i<len(t):
    m=re.match(r'^\s*(\d+)\.\s*(\d*)\.?\s+(\S.*)$',t[i]);u=t[i].strip()
    if m and re.sub(r'[^A-Za-zÇĞİÖŞÜçğıöşü]','',m[3]).isupper() or re.match(r'^\s*3\.1\b',t[i]) or re.match(r'^\d\.\s+[A-ZÇĞİÖŞÜ ]{8,}',u):
      h=t[i]
      if re.search(r'-\s*$',h) or not re.search(r'\d{4}',h):
        n=t[i+1] if i+1<len(t) else ''
        if re.search(r'\(\d{4}\)',n):h+=n;i+=1
      k=re.findall(r'\((\d{4})\)',h)
      for x in k:o[x]=[]
    elif k and u:
      for x in k:o[x].append(u)
    i+=1
  r={}
  for x,s in o.items():
    p=''
    for u in s:p+=('\n' if re.match(r'^(\w{1,2}\)|•|\*|-\s|\d\.)',u) and p else ' ' if p else '')+u
    if p:r[x]=p
  return r
if __name__=='__main__':
  D0={'1101','1103'};N={};DD={};AL={}
  T={k:kadrolar(f) for k,f in A['tablo'].items()}
  P={}
  for f in A.get('puan',{}).values():P.update(puanlar(f))
  for k,f in A['nitelik'].items():
    if k=='ozel':N.update(liste(f));continue
    m,d=nitelik(f);N.update(m);DD.update(d)
  for k,f in A.get('alan',{}).items():AL[k]=dallar(f) if k=='2' else {c:baslik(a) for c,a in liste(f).items()}
  S=bolumler(A['genel']) if A.get('genel') else {}
  kul={n for t in T.values() for x in t for n in x['nit']}
  yok=sorted(kul-set(N))
  if yok:raise SystemExit(f'Açıklaması bulunamayan nitelik kodları: {yok}')
  KU=[];UN=[];AC=[];IS=[];R=[]
  def no(L,v):
    if v not in L:L.append(v)
    return L.index(v)
  IL={'HAKKARİ':'Hakkâri','MERKEZ':'Ankara'}
  for d,t in T.items():
    for x in t:
      p=P.get(x['kod'])
      if P and not p:raise SystemExit(f"Puanı bulunamayan kadro: {x['kod']}")
      if p and p[0]!=x['ad']:raise SystemExit(f"Kontenjan tutmuyor: {x}")
      R.append([int(x['kod']),int(d),no(KU,baslik(x['kurum'])),no(UN,baslik(x['un'])),IL.get(x['il'],baslik(x['il'])),baslik(x['ilce']),'Merkez teşkilatı' if x['il']=='MERKEZ' and not x['bir'] else baslik(x['bir']),x['ad'],' '.join(x['nit']),no(AC,x['ac']),no(IS,baslik(x['ist'])),p[2] if p else None,p[3] if p else None])
  assert len({r[0] for r in R})==len(R)
  if A.get('toplam'):
    for d,n in A['toplam'].items():
      g=sum(r[7] for r in R if r[1]==int(d));assert g==n,f'Düzey {d}: {g} kontenjan okundu, kılavuzda {n}'
  c={k:A[k] for k in('kod','ad','url') if k in A}
  c.update(kurum=KU,unvan=UN,acik=AC,ist=IS,nit={k:[N[k].strip(),DD.get(k,[])]+([S[k]] if k in S else []) for k in sorted(kul)},kadro=R)
  if AL:json.dump(AL,open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[2])),'alanlar.json'),'w'),ensure_ascii=False,separators=(',',':'))
  json.dump(c,open(sys.argv[2],'w'),ensure_ascii=False,separators=(',',':'))
  print(json.dumps({d:[sum(r[1]==int(d) for r in R),sum(r[7] for r in R if r[1]==int(d))] for d in T}),'özel şart bölümü olmayan:',[k for k in sorted(kul) if k[0] in'67' and 'Bakınız' in N[k] and k not in S])
