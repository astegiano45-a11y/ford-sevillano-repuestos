import csv,json,re,shutil,os,sys
SRC=sys.argv[1]; MAP=sys.argv[2]; WEBP=sys.argv[3]; OUT=sys.argv[4]; IMGOUT=sys.argv[5]
res=json.load(open(MAP))
rows=list(csv.DictReader(open(SRC,encoding='utf-8-sig')))
ACC={'rigido':'rígido','retractil':'retráctil','electrico':'eléctrico','modulo':'módulo','bulon':'bulón','fijacion':'fijación','opticas':'ópticas','capo':'capot','baul':'baúl','aleron':'alerón','generacion':'generación','plastico':'plástico','portabocha':'porta bocha','antirrobo':'antirrobo','san':'San','antonio':'Antonio','der':'derecho','izq.':'izquierdo','izq':'izquierdo','del/tr':'delanteros y traseros','inox':'inoxidable','rigida':'rígida','inf':'inferior'}
UP={'xl','xls','xlt','led','b-top','p703','ii','evo','m10x20','m6x20','12','f150','f-150','2.0l','3filas','4x4','ra','mc'}
NAMES={'ranger':'Ranger','everest':'Everest','maverick':'Maverick','territory':'Territory','limited':'Limited','raptor':'Raptor','lariat':'Lariat','tremor':'Tremor','bronco':'Bronco','sport':'Sport','ford':'Ford','panther':'Panther','gard':'Gard','black':'Black'}
def title(s):
    s=re.sub(r'\s+',' ',s.strip())
    out=[]
    def part(w):
        lw=w.lower()
        if lw in ACC: return ACC[lw]
        if lw in NAMES: return NAMES[lw]
        if lw in UP: return w.upper().replace('F150','F-150')
        if re.search(r'[a-z]',lw) and re.search(r'\d',lw) and len(lw)<=8: return w.upper()
        return lw
    for w in s.split(' '):
        bits=re.split(r'([/()"\-])',w)
        if re.fullmatch(r'[A-Za-z]{1,3}-\d+',w): out.append(w.upper()); continue
        out.append(''.join(b if re.fullmatch(r'[/()"\-]',b or '-') else part(b) for b in bits))
    t=' '.join(out); t=t[0].upper()+t[1:]
    t=t.replace('Mc Gard','McGard').replace('(Mc gard)','(McGard)').replace(' 3FILAS',' 3 filas').replace('"vieja','"vieja"').replace('2"1/2','2 1/2"')
    t=t.replace('B-TOP','B-Top').replace('Abs','ABS')
    for a,b in [('(MC Gard)','(McGard)'),('b-top','B-Top'),('del/tr','delanteros y traseros'),('caida','caída'),('carroceria','carrocería'),('Tuercas de seguridad (McGard) 2 llaves','Tuercas de seguridad McGard (con 2 llaves)')]: t=t.replace(a,b)
    return t.strip()
def subcat(d):
    d=d.upper()
    rules=[('Remolque',['REMOLQUE','BOCHA','LANZA','ENGANCHE']),
           ('Fijaciones y bulonería',['BULON','TORNILLO','TUERCA MARIPOSA']),
           ('Caja de carga',['LONA','COBERTOR','TAPA RIGIDA','PERSIANA','TAPA CAJA','MATAFUEGO','RUEDA AUX','CUBRE BAUL','CUBRE ALFOMBRA DE BAUL']),
           ('Barras y jaulas',['BARRA SAN','JAULA','ARCO','BARRAS TRANSVERSALES']),
           ('Protección',['PROTECTOR','CUBRECARTER','DEFLECTOR','PROTECTORES']),
           ('Interior',['ALFOMBRA']),
           ('Seguridad',['TUERCAS','ANTIRROBO','SENSORES']),
           ('Exterior',['CALCOS','LETRAS','ESTRIBO','MOLDURA','FENDERS','APLIQUE','SPOILER','ALERON','BARREROS','SNORKEL'])]
    for name,keys in rules:
        if any(k in d for k in keys): return name
    return 'Exterior'
def compat(model,d):
    d=d.upper(); m=model.strip()
    if m:
        if m=='Ranger 2023+': return [{'m':'Ranger','from':2023}],'Ford Ranger 2023 en adelante'
        return [{'m':m}],'Ford '+m
    if 'UNIVERSAL' in d: return [{'m':'*'}],'Universal'
    if 'JT-3020' in d: return [{'m':'Ranger','from':2023}],'Ford Ranger 2023 en adelante (para jaula JT-3020)'
    out=[];txt=[]
    if 'BRONCO SPORT' in d: out.append({'m':'Bronco Sport'}); txt.append('Ford Bronco Sport')
    if 'EVEREST' in d: out.append({'m':'Everest'}); txt.append('Ford Everest')
    if 'MAVERICK' in d: out.append({'m':'Maverick'}); txt.append('Ford Maverick')
    if 'F150' in d: out.append({'m':'F-150'}); txt.append('Ford F-150')
    if 'TERRITORY' in d:
        g='' 
        if 'GENERACION 01' in d: g=' primera generación'
        if 'GENERACION 02' in d: g=' segunda generación'
        out.append({'m':'Territory'}); txt.append('Ford Territory'+g)
    if 'RANGER' in d:
        if '12-22' in d: out.append({'m':'Ranger','from':2012,'to':2022}); txt.append('Ford Ranger 2012 a 2022')
        else: out.append({'m':'Ranger','from':2023}); txt.append('Ford Ranger 2023 en adelante')
    return out or [{'m':'*'}], ', '.join(txt) or 'Consultar compatibilidad'
FLAG_HOSTS=('mlstatic.com','gstatic.com')
items={}; order=[]; skipped=[]
for x in rows:
    d=x['descripcion'].strip()
    if not d or 'NO SE ENCUENTRA' in d.upper(): skipped.append((x['codigo'],d or '(sin descripción)')); continue
    code=x['codigo'].strip().strip('/').replace('/','-').replace('--','-')
    key=(x['codigo'].strip(),) if x['marca'].startswith('Ford') else (x['codigo'].strip(),title(d).lower())
    comp,ctxt=compat(x['modelo'],d)
    price=round(float(x['precio_lista'])) if x['precio_lista'].strip() else None
    stock=None
    if x['stock'].strip()!='': stock=int(float(x['stock']))
    u=x['imagen_url'].strip(); img=None; flag=None
    if u and res.get(u,[None,0,''])[2]=='ok':
        img=res[u][0]; flag='reemplazar' if any(h in u for h in FLAG_HOSTS) else None
    if key in items:
        it=items[key]
        for c in comp:
            if c not in it['comp']: it['comp'].append(c)
        if ctxt not in it['fits']: it['fits']+=', '+ctxt
        if not it['img'] and img: it['img'],it['flag']=img,flag
        continue
    it={'code':code,'name':title(d),'make':'Ford original' if x['marca'].startswith('Ford') else x['proveedor'].strip().title().replace('Ziel Tecnology','Ziel'),
        'ford':x['marca'].startswith('Ford'),'cat':subcat(d),'comp':comp,'fits':ctxt,'price':price,'stock':stock,'img':img,'flag':flag,'raw':x['codigo'].strip()}
    items[key]=it; order.append(key)
# share photos by raw code, and mirrored pairs
byraw={}
for k in order:
    it=items[k]
    if it['img']: byraw.setdefault(it['raw'],(it['img'],it['flag']))
for k in order:
    it=items[k]
    if not it['img'] and it['raw'] in byraw: it['img'],it['flag']=byraw[it['raw']]; it['shared']=True
pairs={'N1WZ/16450/B/':'N1WZ/16451/B/','BJ2T/99501A42/AB/':'BJ2T/99501A42/BB/'}
for k in order:
    it=items[k]
    if not it['img'] and it['raw'] in pairs and pairs[it['raw']] in byraw: it['img'],it['flag']=byraw[pairs[it['raw']]]; it['shared']=True
# known wrong photo
for k in order:
    it=items[k]
    if it['raw']=='P2EZ/99550B25/A/': it['flag']='revisar'
    if it['raw'] in ('TA-21','TA-24','TA-15','TA-1','TA-13','PR-102','PR-105','JT-3020'): it['flag']='linea'
out=[];used=set()
for i,k in enumerate(order):
    it=items[k]; it['id']=1001+i
    if it['img']:
        used.add(it['img']); it['img']='assets/acc/'+it['img']+'.webp'
    it.pop('raw')
    out.append(it)
for h in used: shutil.copy(os.path.join(WEBP,h+'.webp'),os.path.join(IMGOUT,h+'.webp'))
with open(OUT,'w',encoding='utf-8') as f:
    f.write('/* Accesorios reales (planilla de franco). Precio de lista, IVA a confirmar. Generado automaticamente. */\nwindow.ACCESORIOS = [\n')
    f.write(',\n'.join(json.dumps(o,ensure_ascii=False) for o in out))
    f.write('\n];\n')
import collections
print('items',len(out),'con foto',sum(1 for o in out if o['img']),'reemplazar',sum(1 for o in out if o['flag']=='reemplazar'),'revisar',sum(1 for o in out if o['flag']=='revisar'))
print('sin precio',[o['name'] for o in out if o['price'] is None])
print(collections.Counter(o['cat'] for o in out))
print('omitidos',skipped)
print('sin foto:'); [print(' ',o['code'],o['name'],'|',o['fits']) for o in out if not o['img']]
