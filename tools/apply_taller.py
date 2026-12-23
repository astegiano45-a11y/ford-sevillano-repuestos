# Lee la planilla (solo lectura, xlsx exportado) y aplica precios TALLER (tarjeta / efectivo) a data/accesorios.js
import openpyxl,re,json,sys
xlsx,js=sys.argv[1],sys.argv[2]
norm=lambda c:re.sub(r'[^A-Z0-9]','',str(c).upper())
wb=openpyxl.load_workbook(xlsx,data_only=True,read_only=True)
recs={}
for ws in wb.worksheets:
    rows=list(ws.iter_rows(values_only=True))
    if len(rows)<3: continue
    tc=[i for i,v in enumerate(rows[1]) if isinstance(v,str) and v.strip().upper()=='TALLER']
    if not tc: continue
    t=tc[0]; cuo=int(re.search(r'TARJETA (\d+)',rows[0][t]).group(1)); dsc=int(re.search(r'(\d+)\s*%',str(rows[0][t+1])).group(1))
    for r in rows[2:]:
        if not isinstance(r[1],str) or not r[1].strip(): continue
        ok=lambda v:isinstance(v,(int,float)) and v>0
        recs.setdefault(norm(r[1]),[]).append({'g':round(r[6]) if ok(r[6]) else None,'card':round(r[t]) if ok(r[t]) else None,'cash':round(r[t+1]) if ok(r[t+1]) else None,'cuotas':cuo,'desc':dsc,'sheet':ws.title})
t=open(js).read(); a=t.index('['); b=t.rindex(']')+1
items=json.loads(t[a:b]); n=na=sm=0
for it in items:
    rs=recs.get(norm(it['code']))
    if not rs: continue          # fuera de marca: queda su precio actual
    good=[r for r in rs if r['card'] and r['cash']]
    if not good:
        it['card']=None; it.pop('from',None); it.pop('mo',None)
        gs=[r['g'] for r in rs if r['g']]
        if gs: it['price']=min(gs); it['noMo']=True; it['cuotas']=rs[0]['cuotas']; sm+=1; print('sin M/O',it['code'],it['price']); continue
        it['price']=None; it.pop('noMo',None); na+=1; print('N/A',it['code'],rs[0]['sheet']); continue
    it.pop('noMo',None)
    best=min(good,key=lambda r:r['cash'])
    it.setdefault('list',it.get('price')); it['price']=best['cash']; it['card']=best['card']; it['cuotas']=best['cuotas']; it['cashOff']=best['desc']; it['mo']=True
    it.pop('from',None)
    if len({(r['card'],r['cash']) for r in good})>1: it['from']=True
    n+=1
open(js,'w').write(t[:a]+json.dumps(items,ensure_ascii=False)+t[b:])
print('con precio taller',n,'solo precio sin M/O',sm,'sin precio (#N/A)',na,'desde',sum(1 for i in items if i.get('from')),'sin cambio',len(items)-n-na-sm)
