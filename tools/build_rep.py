# Arma data/repuestos.js desde tools/repuestos-service.txt
# (código|descripción|categoría|stock Río Grande|stock Ushuaia|precio cliente), extraído en solo lectura
# de la planilla "STOCK REPUESTOS ATDF" (Autologica). Nunca incluye el costo.
import json, os, re, sys
src, out = sys.argv[1], sys.argv[2]
CAT = {'Lub': 'Lubricación', 'Dis': 'Distribución', 'Sus': 'Suspensión', 'Fre': 'Frenos', 'Bat': 'Baterías'}
WORDS = {
 'JGO': 'juego', 'JGO.': 'juego', 'JG': 'juego', 'JG.': 'juego', 'KIT': 'kit',
 'DEL': 'delantero', 'DEL.': 'delantero', 'DELANT': 'delantero', 'DELAN': 'delantero', 'DELA': 'delantero', 'DELANTERA': 'delantera',
 'TRAS': 'trasero', 'TRAS.': 'trasero', 'TRA': 'trasero', 'TRA.': 'trasero', 'TR': 'trasero', 'T': 'trasero', 'TRASERA': 'trasera',
 'LD': 'lado derecho', 'LI': 'lado izquierdo', 'DER': 'derecho', 'IZQ': 'izquierdo',
 'AMORTIG': 'amortiguador', 'AMORTIG.': 'amortiguador', 'AMORT': 'amortiguador',
 'SUSP': 'suspensión', 'SUSP.': 'suspensión', 'SUSPENS': 'suspensión', 'SUSPEN.': 'suspensión', 'SUSPENSION': 'suspensión',
 'ESTAB': 'estabilizadora', 'ESTABILIZAD': 'estabilizadora', 'ESTABILZ': 'estabilizadora',
 'DISTRIB': 'distribución', 'DISTRIB.': 'distribución', 'DISTR.': 'distribución', 'DIST': 'distribución', 'DISTIRB': 'distribución', 'DISTRIBUCI': 'distribución', 'DISTRIBUCION': 'distribución',
 'FREN': 'freno', 'FREN.': 'freno', 'COMB': 'combustible', 'COMBUS': 'combustible', 'COMBUST': 'combustible', 'COMBUST.': 'combustible',
 'POLEM': 'polen', 'ANTIP.': 'antipolen', 'HABITAC.': 'habitáculo', 'HABITACULO': 'habitáculo', 'HAB': 'habitáculo',
 'RDA': 'rueda', 'RUED': 'rueda', 'ADMISIO': 'admisión', 'ROTULA': 'rótula', 'ROTULAS': 'rótulas', 'BATERIA': 'batería',
 'LIQUIDO': 'líquido', 'TRANSMISION': 'transmisión', 'PINON': 'piñón', 'GUIA': 'guía', 'ELASTICO': 'elástico',
 'ACEITE': 'aceite', 'SINTETICO': 'sintético', 'HIPOIDAL': 'hipoidal', 'DIFERENC': 'diferencial', 'AUTOMAT': 'automática',
 'TRAVESANO': 'travesaño', 'ADHITIVO': 'aditivo', 'MULTIFUNCION': 'multifunción', 'VENT': 'ventilado', 'VENTIL': 'ventilado',
 'BRAZO': 'brazo', 'SUP': 'superior', 'SUP.': 'superior', 'INF.': 'inferior', 'ELEM': 'elemento', 'FTRO.': 'filtro',
}
KEEP = re.compile(r'^(\d.*|[A-Z]\d.*|\d+[A-Z].*|12V.*|AH|CCA.*|SAE|AT|CVT|ULV|LV|MERCON|MOTORCRAFT|ELAION|AURO|D1|OMNICRAFT|WOLVER|ENERGIZER|TDCI|TTRY|F150|P375|P703S|C307|C346|PN150|BV226|B515|SIGMA|RANGER|COURIER|FIESTA|KA|ECOSP|FOCUS|TERRITORY|MAXION|ZETEC|CITROEN|NP|DSL|SC|R|M)$')
def nice(d):
    toks = re.split(r'(\s+|(?<=[.])(?=[A-Z])|/|-)', d.strip())
    w = []
    for t in toks:
        if not t or t.isspace() or t in '/-': 
            if t in '/-' and t: w.append(t)
            continue
        u = t.upper()
        if u in WORDS: w.append(WORDS[u])
        elif KEEP.match(u): w.append(t)
        else: w.append(t.lower().rstrip('.') if len(t) > 3 else t.lower())
    s = ' '.join(w).replace(' / ', '/').replace(' - ', ' - ')
    s = re.sub(r'\s+', ' ', s).strip(' -.')
    return s[:1].upper() + s[1:]
def show(code):
    c = code.strip('/').replace('//', '/')
    return re.sub(r'/+', '-', c).strip('-')
DESC = {
 'Lubricación': 'Aceites, lubricantes y filtros (aceite, aire, combustible y habitáculo) para el service de tu vehículo.',
 'Distribución': 'Correas, cadenas, tensores y rodillos de distribución y de accesorios del motor.',
 'Suspensión': 'Amortiguadores, rótulas, bieletas, brazos y bujes de suspensión.',
 'Frenos': 'Pastillas, discos, zapatas y líquido de frenos.',
 'Baterías': 'Baterías de 12 V para autos y camionetas.',
}
items = []
for i, line in enumerate(l for l in open(src, encoding='utf-8') if l.strip()):
    code, d, cat, rg, ush, price = line.rstrip('\n').split('|')
    cat = CAT[cat]
    ford = bool(re.match(r'^[A-Z0-9]{4}/[0-9A-Z]{3,}', code)) or code.startswith('/1')
    items.append({'id': 2001 + i, 'code': show(code), 'raw': code, 'name': nice(d), 'make': 'Ford original' if ford else 'Repuesto',
                  'cat': cat, 'fits': 'Consultá la compatibilidad con tu vehículo', 'models': ['*'], 'price': int(price),
                  'rg': int(rg), 'ush': int(ush), 'desc': DESC[cat]})
    foto = 'assets/rep/p/' + show(code) + '.webp'
    if os.path.exists(foto):
        items[-1]['img'] = foto  # foto oficial de tiendaford.ar, cruzada por código exacto
open(out, 'w', encoding='utf-8').write('/* Generado por tools/build_rep.py. No editar a mano. */\nwindow.REPUESTOS = ' + json.dumps(items, ensure_ascii=False) + ';\n')
print(len(items), 'repuestos')
