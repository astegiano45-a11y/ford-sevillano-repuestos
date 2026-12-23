/* Ford Sevillano Repuestos · prototipo. Script clásico (IIFE), sin módulos. */
(function () {
  'use strict';

  function safe(fn, name) { try { fn(); } catch (e) { if (window.console) console.warn('[init ' + name + ']', e); } }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (v) { return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var money = function (n) { return '$ ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var priceTxt = function (p) { return p.price == null ? 'Consultar precio' : (p.from ? 'Desde ' : '') + money(p.price); };
  var cardOf = function (p) { return p.card != null ? p.card : p.price; };
  var cardLine = function (p) { return p.card ? money(p.card) + ' en ' + p.cuotas + ' cuotas sin interés con Visa o Master' : ''; };
  var payNote = function (p) { return p.card ? 'Efectivo (' + p.cashOff + '% off). Incluye instalación en taller.' : (p.noMo ? 'Precio del repuesto, sin instalación' : p.sec === 'acc' ? 'Precio de lista, IVA a confirmar' : ''); };

  /* ---------- vehículos ---------- */
  var VEH = {
    'Ford': { 'Ranger': ['XL', 'XLS', 'XLT', 'Limited', 'Black', 'Raptor'], 'Everest': ['Titanium'], 'Maverick': ['XLT Híbrida', 'Lariat', 'Tremor'], 'F-150': ['XLT', 'Lariat', 'Raptor', 'Tremor'], 'Territory': ['SEL', 'Titanium'], 'Bronco Sport': ['Big Bend', 'Wildtrak', 'Badlands'], 'EcoSport': ['S', 'SE', 'Titanium'], 'Focus': ['S', 'SE', 'Titanium'], 'Ka': ['S', 'SEL'], 'Transit': ['Furgón', 'Minibús'] },
    'Toyota': { 'Hilux': ['DX 2.4', 'SRV 2.8', 'SRX 2.8'], 'Corolla': ['XLi 2.0', 'SEG Híbrido'] },
    'Volkswagen': { 'Amarok': ['Trendline 2.0', 'Highline V6 3.0'], 'Gol Trend': ['1.6'] },
    'Chevrolet': { 'S10': ['LS 2.8', 'LTZ 2.8'], 'Cruze': ['LT 1.4T'] },
    'Renault': { 'Duster': ['Zen 1.6', 'Iconic 1.3T'], 'Kangoo': ['Confort 1.6'] },
    'Fiat': { 'Toro': ['Freedom 2.0 TD', 'Volcano 2.0 TD'], 'Cronos': ['Drive 1.3'] }
  };

  /* ---------- repuestos (ejemplos hasta que se cargue el catálogo real) ---------- */
  var GROUPS = [
    { id: 'mantenimiento', name: 'Mantenimiento', cats: ['Filtros', 'Bujías', 'Lubricantes'] },
    { id: 'mecanica', name: 'Mecánica ligera', cats: ['Frenos', 'Suspensión', 'Baterías', 'Limpiaparabrisas'] },
    { id: 'motor', name: 'Motor y transmisión', cats: ['Motor', 'Embrague'] },
    { id: 'colision', name: 'Colisión e iluminación', cats: ['Iluminación', 'Espejos'] }
  ];
  var REP_CATS = GROUPS.reduce(function (a, g) { return a.concat(g.cats); }, []);
  var ALL = '*';
  var REP = [
    { id: 1, code: 'EJ-0001', name: 'Filtro de aceite', make: 'Motorcraft', cat: 'Filtros', fits: 'Ford Ranger 2.2 y 3.2 TDCi (2012-2025)', models: ['Ranger'], price: 18500, rg: 24, ush: 6, desc: 'Filtro de aceite original para motores diésel Duratorq. Se cambia en cada service, junto con el aceite.' },
    { id: 2, code: 'EJ-0002', name: 'Pastillas de freno delanteras', make: 'Ford original', cat: 'Frenos', fits: 'Ford Ranger (2012-2025)', models: ['Ranger'], price: 96900, rg: 8, ush: 0, desc: 'Juego para ambas ruedas delanteras, con sensores de desgaste cuando corresponde.' },
    { id: 3, code: 'EJ-0003', name: 'Filtro de aire de motor', make: 'Motorcraft', cat: 'Filtros', fits: 'Ford EcoSport 1.5 y 2.0 (2013-2021)', models: ['EcoSport'], price: 27300, rg: 12, ush: 4, desc: 'Reemplazo directo del filtro original. En caminos de ripio conviene revisarlo cada 10.000 km.' },
    { id: 4, code: 'EJ-0004', name: 'Kit de distribución con bomba de agua', make: 'Ford original', cat: 'Motor', fits: 'Ford Focus 1.6 (2010-2019)', models: ['Focus'], price: 248000, rg: 2, ush: 1, desc: 'Correa, tensor, rodillo y bomba de agua. Recomendamos instalarlo en taller.' },
    { id: 5, code: 'EJ-0005', name: 'Amortiguador delantero', make: 'Monroe', cat: 'Suspensión', fits: 'Ford Ranger 4x4 (2016-2025)', models: ['Ranger'], price: 132500, rg: 4, ush: 2, desc: 'Amortiguador hidráulico delantero, precio por unidad. Se cambian de a pares.' },
    { id: 6, code: 'EJ-0006', name: 'Juego de bujías x4', make: 'Motorcraft', cat: 'Bujías', fits: 'Ford Ka 1.5 (2016-2021)', models: ['Ka'], price: 41200, rg: 0, ush: 3, desc: 'Juego de cuatro bujías para motor Dragon 1.5.' },
    { id: 7, code: 'EJ-0007', name: 'Lámpara H4 60/55 W', make: 'Philips', cat: 'Iluminación', fits: 'Universal, faros H4 de 12 V', models: [ALL], price: 9800, rg: 40, ush: 15, desc: 'Lámpara halógena para luz alta y baja. Precio por unidad.' },
    { id: 8, code: 'EJ-0008', name: 'Batería 12 V 75 Ah', make: 'Moura', cat: 'Baterías', fits: 'Varias marcas y modelos (consultar medida)', models: [ALL], price: 189000, rg: 5, ush: 0, desc: 'Libre de mantenimiento. Antes de cerrar te confirmamos medida y borne por WhatsApp.' },
    { id: 9, code: 'EJ-0009', name: 'Filtro de aire de motor', make: 'Mann', cat: 'Filtros', fits: 'Toyota Hilux 2.4 y 2.8 (2016-2025)', models: ['Hilux'], price: 31400, rg: 7, ush: 3, desc: 'Filtro alternativo de primera marca para Hilux.' },
    { id: 10, code: 'EJ-0010', name: 'Pastillas de freno delanteras', make: 'Fras-le', cat: 'Frenos', fits: 'Volkswagen Amarok (2010-2025)', models: ['Amarok'], price: 74600, rg: 3, ush: 2, desc: 'Juego para ambas ruedas delanteras.' },
    { id: 11, code: 'EJ-0011', name: 'Escobillas limpiaparabrisas (par)', make: 'Ford original', cat: 'Limpiaparabrisas', fits: 'Ford Territory (2020-2025)', models: ['Territory'], price: 35900, rg: 10, ush: 5, desc: 'Par de escobillas delanteras de reemplazo original.' },
    { id: 12, code: 'EJ-0012', name: 'Filtro de combustible', make: 'Wega', cat: 'Filtros', fits: 'Chevrolet S10 2.8 (2012-2025)', models: ['S10'], price: 29700, rg: 0, ush: 0, desc: 'Filtro de gasoil con separador de agua. Sin stock: se trae a pedido.' },
    { id: 13, code: 'EJ-0013', name: 'Aceite sintético 5W-30 x 4 L', make: 'Motorcraft', cat: 'Lubricantes', fits: 'Ford Ka, EcoSport y Focus nafta', models: ['Ka', 'EcoSport', 'Focus'], price: 62000, rg: 30, ush: 12, desc: 'Aceite de especificación Ford para motores nafteros. Consultá la cantidad exacta para tu motor.' },
    { id: 15, code: 'EJ-0015', name: 'Kit de embrague', make: 'Valeo', cat: 'Embrague', fits: 'Ford Ranger 2.2 TDCi (2012-2025)', models: ['Ranger'], price: 412000, rg: 1, ush: 0, desc: 'Disco, placa y rulemán de empuje. Instalación en taller.' },
    { id: 16, code: 'EJ-0016', name: 'Espejo exterior izquierdo', make: 'Ford original', cat: 'Espejos', fits: 'Ford EcoSport (2013-2021)', models: ['EcoSport'], price: 154000, rg: 0, ush: 1, desc: 'Espejo completo con regulación eléctrica, sin pintar.' }
  ].map(function (p) { p.sec = 'rep'; return p; });

  /* ---------- accesorios reales (data/accesorios.js, planilla de franco) ---------- */
  var ACC_CATS = ['Caja de carga', 'Barras y jaulas', 'Remolque', 'Protección', 'Exterior', 'Interior', 'Seguridad', 'Fijaciones y bulonería'];
  var ACC = (window.ACCESORIOS || []).map(function (a) { a.sec = 'acc'; return a; });
  var ALLP = REP.concat(ACC);
  var byId = function (id) { for (var i = 0; i < ALLP.length; i++) if (ALLP[i].id === id) return ALLP[i]; return null; };
  var byCode = function (c) { for (var i = 0; i < ACC.length; i++) if (ACC[i].code === c) return ACC[i]; return null; };
  var SEC = { acc: 'Accesorios', rep: 'Repuestos', all: 'Búsqueda' };
  var secOfCat = function (c) { return ACC_CATS.indexOf(c) >= 0 ? 'acc' : 'rep'; };

  var FEATURED = ['BJ2T-99440A60-AA', 'BJ2T-99501A42-BB', 'N1WZ-18246-A', 'BH4A-17K000-AB-PRE'];
  var COMBO = [['MB3Z-17D826-AR', 1], ['MB3Z-17D826-AG', 1], ['U0-19B012-A', 1], ['DG9Z-19H332-S', 1], ['N1WZ-13A576-T', 1]];
  var DELIV = [
    { id: 'rg', label: 'Retiro en casa central Río Grande', sub: 'Sin costo. Te avisamos cuando está listo.', branch: 'casa central Río Grande' },
    { id: 'ush', label: 'Retiro en sucursal Ushuaia', sub: 'Sin costo. Te avisamos cuando está listo.', branch: 'sucursal Ushuaia' },
    { id: 'env', label: 'Envío al continente', sub: 'El vendedor te cotiza el envío antes de confirmar.', branch: 'casa central Río Grande' }
  ];

  /* ---------- dibujos (repuestos de ejemplo y accesorios sin foto) ---------- */
  var ART = {
    'Filtros': '<ellipse cx="60" cy="104" rx="34" ry="6" fill="#06214E" opacity=".18"/><rect x="30" y="30" width="60" height="70" rx="8" fill="#1D4A8E"/><rect x="30" y="30" width="16" height="70" rx="8" fill="#2F64B3"/><path d="M40 40v52M50 40v52M60 40v52M70 40v52M80 40v52" stroke="#163C75" stroke-width="3"/><rect x="26" y="22" width="68" height="14" rx="6" fill="#C9D4E3"/><rect x="26" y="22" width="68" height="5" rx="2.5" fill="#F4F7FB"/><circle cx="60" cy="29" r="5" fill="#6B7C95"/>',
    'Frenos': '<ellipse cx="60" cy="104" rx="40" ry="6" fill="#06214E" opacity=".18"/><path d="M20 70a40 40 0 0 1 80 0v14H86v-14a26 26 0 0 0-52 0v14H20z" fill="#4A5568"/><path d="M20 70a40 40 0 0 1 40-40v8a32 32 0 0 0-32 32v14h-8z" fill="#718096"/><path d="M26 74a34 34 0 0 1 68 0" stroke="#1D4A8E" stroke-width="10" fill="none"/><circle cx="34" cy="92" r="4" fill="#C9D4E3"/><circle cx="86" cy="92" r="4" fill="#C9D4E3"/>',
    'Suspensión': '<ellipse cx="60" cy="108" rx="20" ry="5" fill="#06214E" opacity=".18"/><rect x="52" y="10" width="16" height="34" rx="4" fill="#C9D4E3"/><rect x="52" y="10" width="5" height="34" rx="2" fill="#F4F7FB"/><rect x="46" y="44" width="28" height="56" rx="6" fill="#1D4A8E"/><rect x="46" y="44" width="9" height="56" rx="4" fill="#2F64B3"/><path d="M38 34l44 8M38 48l44 8M38 62l44 8M38 76l44 8" stroke="#E24A3B" stroke-width="5"/><circle cx="60" cy="104" r="7" fill="#06214E"/>',
    'Bujías': '<ellipse cx="60" cy="108" rx="16" ry="4" fill="#06214E" opacity=".18"/><rect x="52" y="8" width="16" height="26" rx="4" fill="#F4F7FB" stroke="#C9D4E3" stroke-width="2"/><path d="M54 14h12M54 20h12M54 26h12" stroke="#C9D4E3" stroke-width="2"/><path d="M44 34h32l-4 18H48z" fill="#4A5568"/><path d="M44 34h10l-2 18h-4z" fill="#718096"/><rect x="50" y="52" width="20" height="30" rx="2" fill="#C9D4E3"/><path d="M50 58h20M50 64h20M50 70h20M50 76h20" stroke="#8FA3BF" stroke-width="2"/><path d="M60 82v14h8" stroke="#4A5568" stroke-width="4" fill="none"/>',
    'Lubricantes': '<ellipse cx="60" cy="106" rx="34" ry="6" fill="#06214E" opacity=".18"/><path d="M30 40q0-10 10-10h34l14 14v56q0 4-4 4H34q-4 0-4-4z" fill="#1D4A8E"/><path d="M30 40q0-10 10-10h6v74H34q-4 0-4-4z" fill="#2F64B3"/><rect x="66" y="16" width="16" height="16" rx="3" fill="#06214E"/><rect x="40" y="54" width="40" height="30" rx="4" fill="#F4F7FB"/><path d="M46 64h28M46 72h18" stroke="#1D4A8E" stroke-width="3"/>',
    'Iluminación': '<ellipse cx="60" cy="108" rx="18" ry="4" fill="#06214E" opacity=".18"/><circle cx="60" cy="40" r="28" fill="#E8F0FB"/><circle cx="52" cy="32" r="10" fill="#FFFFFF"/><path d="M50 58h20v14H50z" fill="#C9D4E3"/><path d="M54 48v-12q6-6 12 0v12" stroke="#E0A800" stroke-width="3" fill="none"/><rect x="44" y="72" width="32" height="10" rx="2" fill="#4A5568"/><path d="M48 82h6v18h-6zM66 82h6v18h-6z" fill="#C9D4E3"/>',
    'Baterías': '<ellipse cx="60" cy="104" rx="44" ry="6" fill="#06214E" opacity=".18"/><rect x="16" y="36" width="88" height="64" rx="6" fill="#1D4A8E"/><rect x="16" y="36" width="88" height="14" rx="6" fill="#06214E"/><rect x="16" y="50" width="20" height="50" fill="#2F64B3"/><rect x="28" y="24" width="14" height="12" rx="2" fill="#E24A3B"/><rect x="78" y="24" width="14" height="12" rx="2" fill="#C9D4E3"/><path d="M50 66h20M60 56v20" stroke="#F4F7FB" stroke-width="4"/><path d="M80 84h12" stroke="#F4F7FB" stroke-width="4"/>',
    'Limpiaparabrisas': '<ellipse cx="60" cy="100" rx="46" ry="5" fill="#06214E" opacity=".18"/><path d="M12 84L104 36" stroke="#14181F" stroke-width="7"/><path d="M14 90L106 42" stroke="#4A5568" stroke-width="4"/><path d="M30 76l12-10M52 64l12-10M74 52l12-10" stroke="#718096" stroke-width="4"/><rect x="54" y="52" width="16" height="10" rx="2" transform="rotate(-28 62 57)" fill="#1D4A8E"/>',
    'Motor': '<ellipse cx="60" cy="104" rx="40" ry="6" fill="#06214E" opacity=".18"/><circle cx="40" cy="44" r="18" fill="#4A5568"/><circle cx="40" cy="44" r="7" fill="#C9D4E3"/><circle cx="82" cy="40" r="14" fill="#4A5568"/><circle cx="82" cy="40" r="5" fill="#C9D4E3"/><circle cx="60" cy="86" r="16" fill="#1D4A8E"/><circle cx="60" cy="86" r="6" fill="#F4F7FB"/><path d="M22 44a18 18 0 0 1 18-18l42 0a14 14 0 0 1 14 14L76 86a16 16 0 0 1-32 0z" stroke="#14181F" stroke-width="5" fill="none"/>',
    'Embrague': '<ellipse cx="60" cy="106" rx="40" ry="6" fill="#06214E" opacity=".18"/><circle cx="60" cy="60" r="42" fill="#4A5568"/><circle cx="60" cy="60" r="42" fill="none" stroke="#718096" stroke-width="6" stroke-dasharray="6 6"/><circle cx="60" cy="60" r="28" fill="#C9D4E3"/><circle cx="60" cy="60" r="12" fill="#1D4A8E"/><circle cx="60" cy="60" r="4" fill="#06214E"/>',
    'Espejos': '<ellipse cx="62" cy="106" rx="30" ry="5" fill="#06214E" opacity=".18"/><path d="M24 30q0-10 12-10h56q10 0 10 12v34q0 14-16 14H36q-12 0-12-12z" fill="#14181F"/><path d="M32 30q0-4 6-4h52q6 0 6 6v30q0 10-10 10H40q-8 0-8-8z" fill="#9FB9DD"/><path d="M40 30l20 0-24 30z" fill="#E8F0FB"/><path d="M52 80l10 20h10l-4-20z" fill="#4A5568"/>',
    'Accesorios': '<ellipse cx="60" cy="106" rx="42" ry="6" fill="#06214E" opacity=".18"/><path d="M22 26h76l-6 74H28z" fill="#14181F"/><path d="M30 34h60l-5 58H35z" fill="#2D3748"/><path d="M38 44h44M37 54h46M36 64h48M36 74h48M35 84h50" stroke="#4A5568" stroke-width="3"/><rect x="50" y="22" width="20" height="8" rx="2" fill="#1D4A8E"/>'
  };
  var ACC_ART = {
    'Caja de carga': '<ellipse cx="60" cy="100" rx="48" ry="6" fill="#06214E" opacity=".18"/><path d="M10 52h70l8-14h18l4 22v28H10z" fill="#C9D4E3"/><path d="M10 52h70v8H10z" fill="#14181F"/><path d="M88 38h18l4 22H84z" fill="#7FA6DA"/><circle cx="32" cy="90" r="11" fill="#14181F"/><circle cx="92" cy="90" r="11" fill="#14181F"/><circle cx="32" cy="90" r="4" fill="#C9D4E3"/><circle cx="92" cy="90" r="4" fill="#C9D4E3"/>',
    'Barras y jaulas': '<ellipse cx="60" cy="102" rx="44" ry="6" fill="#06214E" opacity=".18"/><path d="M24 96V44q0-14 14-14h44q14 0 14 14v52" stroke="#14181F" stroke-width="9" fill="none"/><path d="M24 62h72" stroke="#4A5568" stroke-width="7"/><path d="M30 34q8-6 20-6" stroke="#718096" stroke-width="3" fill="none"/>',
    'Remolque': '<ellipse cx="60" cy="102" rx="40" ry="6" fill="#06214E" opacity=".18"/><rect x="10" y="62" width="60" height="16" rx="3" fill="#14181F"/><rect x="62" y="56" width="18" height="34" rx="3" fill="#2D3748"/><rect x="74" y="66" width="14" height="10" fill="#C9D4E3"/><circle cx="96" cy="46" r="16" fill="#C9D4E3"/><circle cx="91" cy="41" r="5" fill="#F4F7FB"/><rect x="90" y="58" width="12" height="12" fill="#8FA3BF"/>',
    'Protección': '<ellipse cx="60" cy="104" rx="44" ry="6" fill="#06214E" opacity=".18"/><path d="M14 34l92 0-8 56H22z" fill="#4A5568"/><path d="M14 34h20l-4 56h-8z" fill="#718096"/><path d="M36 50h48M38 64h44M40 78h40" stroke="#2D3748" stroke-width="5"/><circle cx="24" cy="42" r="3" fill="#C9D4E3"/><circle cx="96" cy="42" r="3" fill="#C9D4E3"/>',
    'Exterior': '<ellipse cx="60" cy="98" rx="50" ry="6" fill="#06214E" opacity=".18"/><path d="M8 78V62q0-6 6-8l18-4 14-16h34l16 16 12 4q4 2 4 6v18z" fill="#1D4A8E"/><path d="M48 38h30l12 14H40z" fill="#9FB9DD"/><path d="M8 70h104" stroke="#06214E" stroke-width="3"/><circle cx="30" cy="82" r="11" fill="#14181F"/><circle cx="90" cy="82" r="11" fill="#14181F"/>',
    'Interior': '<ellipse cx="60" cy="106" rx="42" ry="6" fill="#06214E" opacity=".18"/><path d="M22 26h76l-6 74H28z" fill="#14181F"/><path d="M30 34h60l-5 58H35z" fill="#2D3748"/><path d="M38 44h44M37 54h46M36 64h48M36 74h48M35 84h50" stroke="#4A5568" stroke-width="3"/>',
    'Seguridad': '<ellipse cx="60" cy="104" rx="30" ry="5" fill="#06214E" opacity=".18"/><path d="M36 40l24-14 24 14v32L60 86 36 72z" fill="#C9D4E3"/><path d="M36 40l24-14v60L36 72z" fill="#F4F7FB"/><circle cx="60" cy="56" r="12" fill="#4A5568"/><path d="M60 50v10" stroke="#F4F7FB" stroke-width="4"/>',
    'Fijaciones y bulonería': '<ellipse cx="60" cy="106" rx="20" ry="4" fill="#06214E" opacity=".18"/><path d="M42 18h36l8 14-8 14H42l-8-14z" fill="#8FA3BF"/><path d="M42 18h14l-8 28h-6l-8-14z" fill="#C9D4E3"/><rect x="52" y="46" width="16" height="54" fill="#718096"/><path d="M52 54h16M52 62h16M52 70h16M52 78h16M52 86h16M52 94h16" stroke="#4A5568" stroke-width="2"/>'
  };
  var drawing = function (p) {
    return '<div class="noimg"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4.5 3.5 3 3-2.5L20 17"/></svg><span>Imagen no disponible</span></div>';
  };
  var art = function (cat) { return '<svg viewBox="0 0 120 120" aria-hidden="true">' + (ART[cat] || ACC_ART[cat] || ART['Filtros']) + '</svg>'; };
  var pic = function (p, big) {
    if (p.img) {
      var flag = p.flag === 'reemplazar' ? '<span class="pflag">Foto provisoria</span>' : (p.flag === 'revisar' ? '<span class="pflag warn">Foto a revisar</span>' : (p.flag === 'linea' ? '<span class="pflag info">Foto de la línea</span>' : ''));
      return '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async">' + flag;
    }
    return drawing(p);
  };

  /* ---------- estado ---------- */
  var KEY = 'sevillano-proto-v2';
  var st = { brand: '', model: '', year: '', version: '', q: '', sec: 'acc', cats: [], branch: 'all', make: 'all', sort: 'rel', cart: {}, delivery: '', name: '', qty: 1 };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved) { ['brand', 'model', 'year', 'version', 'cart', 'delivery', 'name'].forEach(function (k) { if (saved[k] !== undefined) st[k] = saved[k]; }); } } catch (e) {}
  Object.keys(st.cart).forEach(function (k) { if (!byId(+k)) delete st.cart[k]; });
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify({ brand: st.brand, model: st.model, year: st.year, version: st.version, cart: st.cart, delivery: st.delivery, name: st.name })); } catch (e) {} };
  var vehicleText = function () { return [st.brand, st.model, st.version, st.year].filter(Boolean).join(' '); };

  /* ---------- compatibilidad con el vehículo elegido ---------- */
  var fitsVehicle = function (p) {
    if (!st.brand) return true;
    if (p.sec === 'rep') {
      var universal = p.models[0] === ALL;
      if (st.model) return universal || p.models.indexOf(st.model) >= 0;
      return universal || p.fits.indexOf(st.brand) === 0;
    }
    if (p.comp.some(function (c) { return c.m === ALL; })) return true;
    if (st.brand !== 'Ford') return false;
    if (!st.model) return true;
    var y = +st.year || 0;
    return p.comp.some(function (c) { return c.m === st.model && (!y || ((!c.from || y >= c.from) && (!c.to || y <= c.to))); });
  };

  /* ---------- piezas de interfaz ---------- */
  var stockHtml = function (p) {
    if (p.sec === 'rep') {
      var one = function (label, n) { return '<span class="' + (n > 0 ? 's-ok' : 's-no') + '"><i></i>' + label + ': ' + (n > 0 ? 'hay ' + n : 'a pedido') + '</span>'; };
      return '<div class="stock">' + one('Río Grande', p.rg) + one('Ushuaia', p.ush) + '</div>';
    }
    if (p.stock == null) return '<div class="stock"><span class="s-q"><i></i>Consultar disponibilidad</span></div>';
    return '<div class="stock"><span class="' + (p.stock > 0 ? 's-ok' : 's-no') + '"><i></i>' + (p.stock > 0 ? 'En stock (' + p.stock + ')' : 'A pedido') + '</span></div>';
  };
  var cardHtml = function (p, i) {
    return '<article class="card" style="animation-delay:' + Math.min(i || 0, 6) * 40 + 'ms"><a class="art' + (p.img ? ' photo' : '') + '" href="#producto-' + p.id + '" tabindex="-1" aria-hidden="true">' + pic(p) + '</a>' +
      '<div class="card-body"><span class="meta">' + esc(p.make) + ' · ' + esc(p.code) + '</span>' +
      '<h3><a href="#producto-' + p.id + '">' + esc(p.name) + '</a></h3><span class="fits">' + esc(p.fits) + '</span>' +
      '<div class="card-foot"><span class="price' + (p.price == null ? ' ask' : '') + '">' + priceTxt(p) + '</span>' + (p.card ? '<span class="paycash">Efectivo, ' + p.cashOff + '% off · con instalación</span><span class="paycard">' + cardLine(p) + '</span>' : '') + stockHtml(p) +
      '<button class="btn btn-outline" type="button" data-add="' + p.id + '">Agregar al pedido</button></div></div></article>';
  };

  var toastT;
  var toast = function (msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2200);
  };
  var cartCount = function () { return Object.keys(st.cart).reduce(function (a, k) { return a + st.cart[k]; }, 0); };
  var paintBadges = function (bump) {
    var n = cartCount();
    $$('#cartBadge,#tabBadge').forEach(function (b) { b.textContent = n; if (bump) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } });
  };
  var addToCart = function (id, n) {
    st.cart[id] = (st.cart[id] || 0) + (n || 1); save(); paintBadges(true);
    var p = byId(id); toast((n > 1 ? n + ' x ' : '') + p.name + ' agregado al pedido');
  };

  /* ---------- selector de vehículo ---------- */
  var fillSelect = function (el, placeholder, opts, val) {
    el.innerHTML = '<option value="">' + placeholder + '</option>' + opts.map(function (o) { return '<option' + (o === val ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('');
  };
  var paintPicker = function () {
    var years = []; for (var y = 2026; y >= 2005; y--) years.push(String(y));
    fillSelect($('#pBrand'), 'MARCA', Object.keys(VEH), st.brand);
    fillSelect($('#pModel'), 'MODELO', st.brand ? Object.keys(VEH[st.brand]) : [], st.model);
    fillSelect($('#pYear'), 'AÑO', st.model ? years : [], st.year);
    fillSelect($('#pVersion'), 'VERSIÓN', st.model ? VEH[st.brand][st.model] : [], st.version);
    $('#pModel').disabled = !st.brand; $('#pYear').disabled = !st.model; $('#pVersion').disabled = !st.year;
    $('#pClear').disabled = !st.brand;
    paintNav();
  };
  var initPicker = function () {
    $('#pBrand').addEventListener('change', function (e) { st.brand = e.target.value; st.model = st.year = st.version = ''; save(); paintPicker(); });
    $('#pModel').addEventListener('change', function (e) { st.model = e.target.value; st.year = st.version = ''; save(); paintPicker(); });
    $('#pYear').addEventListener('change', function (e) { st.year = e.target.value; save(); paintPicker(); });
    $('#pVersion').addEventListener('change', function (e) { st.version = e.target.value; save(); paintPicker(); });
    $('#pClear').addEventListener('click', function () { st.brand = st.model = st.year = st.version = ''; save(); paintPicker(); });
    $('#picker').addEventListener('submit', function (e) { e.preventDefault(); st.cats = []; st.q = ''; $('#q').value = ''; go(st.sec === 'rep' ? 'repuestos' : 'accesorios'); });
    var tab = function (m) { $('#tabModel').setAttribute('aria-selected', m ? 'true' : 'false'); $('#tabSearch').setAttribute('aria-selected', m ? 'false' : 'true'); $('#picker').hidden = !m; $('#codeForm').hidden = m; if (!m) $('#cq').focus(); };
    $('#tabModel').addEventListener('click', function () { tab(true); });
    $('#tabSearch').addEventListener('click', function () { tab(false); });
    $('#codeForm').addEventListener('submit', function (e) { e.preventDefault(); st.q = $('#cq').value; $('#q').value = st.q; st.cats = []; st.sec = 'all'; if (location.hash === '#buscar') route(); else go('buscar'); });
    paintPicker();
  };

  var activeGroup = function () {
    for (var i = 0; i < GROUPS.length; i++) { var g = GROUPS[i]; if (st.cats.length === g.cats.length && g.cats.every(function (c) { return st.cats.indexOf(c) >= 0; })) return g.id; }
    return '';
  };
  /* ---------- menú: Accesorios / Repuestos desplegables, como la tienda oficial ---------- */
  var CARET = '<svg class="caret" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var menuLinks = function (sec) {
    if (sec === 'acc') return '<a class="all" href="#accesorios" data-sec="acc">Ver todos los accesorios</a>' +
      ACC_CATS.map(function (c) { return '<a href="#accesorios" data-sec="acc" data-cat="' + esc(c) + '">' + esc(c) + '</a>'; }).join('');
    return '<a class="all" href="#repuestos" data-sec="rep">Ver todos los repuestos</a><div class="dd-cols">' +
      GROUPS.map(function (g) { return '<div class="dd-group"><a class="gh" href="#repuestos" data-sec="rep" data-group="' + g.id + '">' + g.name + '</a>' + g.cats.map(function (c) { return '<a href="#repuestos" data-sec="rep" data-cat="' + esc(c) + '">' + esc(c) + '</a>'; }).join('') + '</div>'; }).join('') + '</div>';
  };
  var paintNav = function () {
    var inCat = currentView === 'catalogo';
    $('#groupNav').innerHTML = ['acc', 'rep'].map(function (s) {
      return '<div class="dd"><a class="main' + (inCat && st.sec === s ? ' on' : '') + '" href="#' + (s === 'acc' ? 'accesorios' : 'repuestos') + '" data-sec="' + s + '" aria-haspopup="true">' + SEC[s] + CARET + '</a>' +
        '<div class="dd-panel' + (s === 'rep' ? ' wide' : '') + '">' + menuLinks(s) + '</div></div>';
    }).join('');
    $('#drawer').innerHTML = '<div class="dr-sec"><h3>Accesorios</h3>' + menuLinks('acc') + '</div><div class="dr-sec"><h3>Repuestos</h3>' + menuLinks('rep') + '</div>' +
      '<div class="dr-sec dr-foot"><a href="#carrito">Mi pedido</a><button type="button" data-wa="general">Contactanos por WhatsApp</button></div>';
  };
  var setDrawer = function (open) { $('#drawer').hidden = !open; $('#burger').setAttribute('aria-expanded', open ? 'true' : 'false'); document.body.classList.toggle('drawer-open', open); };
  var initNav = function () {
    document.addEventListener('click', function (e) {
      if (e.target.closest('#burger')) { setDrawer($('#drawer').hidden); return; }
      if (e.target.closest('#drawer a, #drawer button')) setDrawer(false);
      var dd = e.target.closest('.dd'); if (dd && e.target.closest('a')) { dd.classList.add('shut'); if (document.activeElement) document.activeElement.blur(); }
      var a = e.target.closest('[data-sec],[data-group],[data-cat]'); if (!a || a.closest('#fBody')) return;
      var sec = a.dataset.sec || (a.dataset.group ? 'rep' : secOfCat(a.dataset.cat));
      st.sec = sec; st.q = ''; $('#q').value = '';
      if (a.dataset.group) { var g = GROUPS.filter(function (x) { return x.id === a.dataset.group; })[0]; st.cats = g.cats.slice(); }
      else if (a.dataset.cat) st.cats = [a.dataset.cat];
      else st.cats = [];
      st.make = 'all'; st.branch = 'all';
      var target = sec === 'acc' ? 'accesorios' : 'repuestos';
      if (location.hash === '#' + target) { e.preventDefault(); route(); }
      else if (a.tagName !== 'A') go(target);
    });
    document.addEventListener('mouseleave', function (e) { if (e.target.classList && e.target.classList.contains('dd')) e.target.classList.remove('shut'); }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('#drawer').hidden) setDrawer(false); });
  };

  /* ---------- inicio (misma estructura que la tienda oficial) ---------- */
  var shelfCard = function (p) {
    return '<a class="pcard" href="#producto-' + p.id + '"><span class="pimg">' + pic(p) + '</span><span class="pname">' + esc(p.name) + '</span>' +
      '<span class="pprice">' + priceTxt(p) + '</span><span class="pnote">' + (p.price == null ? 'Te lo cotiza el vendedor' : p.card ? 'Efectivo con instalación · ' + money(p.card) + ' en ' + p.cuotas + ' cuotas' : p.noMo ? 'Precio sin instalación' : 'Precio de lista, IVA a confirmar') + '</span></a>';
  };
  var catPhoto = { 'Caja de carga': 'BJ2T-26501A42-AA', 'Barras y jaulas': 'BJ1A-99440A60-MA', 'Remolque': 'BJ3T-19D520-BA', 'Protección': 'N1WZ-13D124-A', 'Exterior': 'NZ6Z-9944210-A', 'Interior': 'S2EJ-130D00-AA' };
  var initHome = function () {
    var ranger = ACC.filter(function (p) { return p.img && !p.flag && /Ranger 2023/.test(p.fits) && p.cat !== 'Fijaciones y bulonería' && p.price != null; });
    var seen = {}; ranger = ranger.filter(function (p) { if (seen[p.img]) return false; seen[p.img] = 1; return true; }).slice(0, 12);
    $('#railRanger').innerHTML = ranger.map(shelfCard).join('');
    var total = 0;
    $('#railKit').innerHTML = COMBO.map(function (c) { var p = byCode(c[0]); if (!p) return ''; total += (p.price || 0) * c[1]; return shelfCard(p); }).join('');
    $('#comboTotal').textContent = money(total);
    $('#comboAdd').addEventListener('click', function () {
      COMBO.forEach(function (c) { var p = byCode(c[0]); if (p) st.cart[p.id] = (st.cart[p.id] || 0) + c[1]; }); save(); paintBadges(true); toast('Kit de remolque agregado al pedido');
    });
    $('#catGrid').innerHTML = ACC_CATS.filter(function (c) { return catPhoto[c]; }).map(function (c) {
      var p = byCode(catPhoto[c]) || ACC.filter(function (x) { return x.cat === c && x.img; })[0];
      return '<a class="catcard" href="#accesorios" data-sec="acc" data-cat="' + esc(c) + '"><span class="cimg">' + (p && p.img ? '<img src="' + esc(p.img) + '" alt="" loading="lazy">' : '') + '</span><span class="cname">' + esc(c) + '</span></a>';
    }).join('');
    var pop = ACC.filter(function (p) { return p.img && !p.flag && p.stock > 0; }).sort(function (a, b) { return b.stock - a.stock; });
    if (pop.length < 6) pop = pop.concat(ACC.filter(function (p) { return p.img && !p.flag && !(p.stock > 0); })).slice(0, 10);
    $('#railPop').innerHTML = pop.slice(0, 10).map(shelfCard).join('');
    document.addEventListener('click', function (e) {
      var b = e.target.closest('.rail-arrow'); if (!b) return;
      var r = document.getElementById(b.dataset.rail); r.scrollBy({ left: +b.dataset.dir * r.clientWidth * 0.9, behavior: 'smooth' });
    });
  };

  /* ---------- banner principal (editable desde el panel en la versión real) ---------- */
  var promoPhoto = function (code) { var p = byCode(code); return p && p.img ? p.img : ''; };
  var SLIDES = [
    { bg: 'assets/banner/ushuaia.webp', pos: '62% 70%', h: 'Cuidá tu Ford. Elegí originales.', p: 'Repuestos y accesorios Ford y multimarca, con stock en Río Grande y Ushuaia. Armás el pedido acá y lo confirmás por WhatsApp.',
      chips: function () { return '<span class="hchip"><b>2</b> sucursales para retirar</span><span class="hchip">Envíos al continente</span>'; }, cta: '<a class="pill" href="#accesorios" data-sec="acc">Ver accesorios</a>' },
    { bg: 'assets/banner/ruta-nieve.webp', pos: '50% 60%', h: 'Equipá tu Ranger 2023+', p: 'Lona marina, barras San Antonio y kit de remolque originales Ford.',
      chips: function () { var a = byCode('BJ2T-99501A42-BB'), b = byCode('BJ2T-99440A60-AA'); return '<span class="hchip">Lona marina <b>' + priceTxt(a) + '</b></span><span class="hchip">Barra San Antonio <b>' + priceTxt(b) + '</b></span>'; },
      cta: '<a class="pill" href="#accesorios" data-sec="acc">Comprar</a>', photo: 'BJ2T-99440A60-AA' },
    { bg: 'assets/banner/frenos.webp', pos: '70% 50%', h: 'Frenos a punto para el invierno', p: 'Pastillas y discos para Ford y multimarca. Te confirmamos la medida por WhatsApp.',
      chips: function () { return '<span class="hchip">Ejemplo de promoción</span>'; }, cta: '<a class="pill" href="#repuestos" data-sec="rep" data-cat="Frenos">Ver frenos</a>' }
  ];
  var initPromo = function () {
    var track = $('#promoTrack');
    track.innerHTML = SLIDES.map(function (s, i) {
      return '<article class="slide" aria-roledescription="diapositiva" aria-label="' + (i + 1) + ' de ' + SLIDES.length + '"><img class="sbg" src="' + s.bg + '" alt="" style="object-position:' + s.pos + '"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + '>' +
        (s.photo && promoPhoto(s.photo) ? '<img class="sphoto" src="' + esc(promoPhoto(s.photo)) + '" alt="">' : '') +
        '<div class="slide-in">' + (i === 0 ? '<h1>' : '<h2>') + s.h + (i === 0 ? '</h1>' : '</h2>') + '<p>' + s.p + '</p><div class="chips">' + s.chips() + '</div>' + s.cta + '</div></article>';
    }).join('');
    var slides = $$('.slide', track), n = slides.length, cur = 0, timer = null, paused = false;
    var dots = $('#promoDots');
    dots.innerHTML = slides.map(function (s, i) { return '<button type="button" aria-label="Ver diapositiva ' + (i + 1) + '"></button>'; }).join('');
    var dotBtns = $$('button', dots);
    var mark = function () { dotBtns.forEach(function (d, i) { d.setAttribute('aria-current', i === cur ? 'true' : 'false'); }); };
    var leftOf = function (i) { var s = slides[i]; return s.offsetLeft - (track.clientWidth - s.clientWidth) / 2; };
    var show = function (i, smooth) { cur = (i + n) % n; track.scrollTo({ left: leftOf(cur), behavior: smooth === false ? 'auto' : 'smooth' }); mark(); };
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var restart = function () { clearInterval(timer); if (!reduce) timer = setInterval(function () { if (!paused && !document.hidden && currentView === 'inicio') show(cur + 1); }, 6500); };
    dotBtns.forEach(function (d, i) { d.addEventListener('click', function () { show(i); restart(); }); });
    track.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1); restart(); } if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1); restart(); } });
    var st2;
    track.addEventListener('scroll', function () { clearTimeout(st2); st2 = setTimeout(function () {
      var mid = track.scrollLeft + track.clientWidth / 2, best = 0, bd = Infinity;
      slides.forEach(function (s, i) { var d = Math.abs(s.offsetLeft + s.clientWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
      if (best !== cur) { cur = best; mark(); }
    }, 90); }, { passive: true });
    var promo = $('.promo');
    promo.addEventListener('pointerenter', function () { paused = true; });
    promo.addEventListener('pointerleave', function () { paused = false; });
    promo.addEventListener('focusin', function () { paused = true; });
    promo.addEventListener('focusout', function () { paused = false; });
    window.addEventListener('resize', function () { show(cur, false); });
    show(0, false); restart();
  };

  /* ---------- catálogo ---------- */
  var filtered = function () {
    var q = st.q.trim().toLowerCase();
    var list = ALLP.filter(function (p) {
      if (st.sec !== 'all' && p.sec !== st.sec) return false;
      if (!fitsVehicle(p)) return false;
      if (st.cats.length && st.cats.indexOf(p.cat) < 0) return false;
      if (p.sec === 'rep' && st.branch === 'rg' && p.rg <= 0) return false;
      if (p.sec === 'rep' && st.branch === 'ush' && p.ush <= 0) return false;
      if (p.sec === 'acc' && st.make === 'ford' && !p.ford) return false;
      if (p.sec === 'acc' && st.make === 'multi' && p.ford) return false;
      if (q && (p.name + ' ' + p.code + ' ' + p.fits + ' ' + p.make + ' ' + p.cat).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var pr = function (p) { return p.price == null ? Infinity : p.price; };
    if (st.sort === 'asc') list.sort(function (a, b) { return pr(a) - pr(b); });
    else if (st.sort === 'desc') list.sort(function (a, b) { return (b.price || 0) - (a.price || 0); });
    else list.sort(function (a, b) { return (b.img ? 1 : 0) - (a.img ? 1 : 0); });
    return list;
  };
  var paintFilters = function () {
    var cats = st.sec === 'acc' ? ACC_CATS : (st.sec === 'rep' ? REP_CATS : []);
    var html = cats.length ? '<fieldset><legend>Categoría</legend><div class="chips">' + cats.map(function (c) { return '<button type="button" class="chip" data-chip="' + esc(c) + '" aria-pressed="' + (st.cats.indexOf(c) >= 0) + '">' + esc(c) + '</button>'; }).join('') + '</div></fieldset>' : '';
    if (st.sec === 'acc') html += '<fieldset><legend>Marca</legend>' + [['all', 'Todas'], ['ford', 'Ford original'], ['multi', 'Multimarca']].map(function (o) { return '<label class="radio"><input type="radio" name="fMake" value="' + o[0] + '"' + (st.make === o[0] ? ' checked' : '') + '> ' + o[1] + '</label>'; }).join('') + '</fieldset>';
    if (st.sec === 'rep') html += '<fieldset><legend>Disponible en</legend>' + [['all', 'Cualquier sucursal'], ['rg', 'Río Grande'], ['ush', 'Ushuaia']].map(function (o) { return '<label class="radio"><input type="radio" name="fBranch" value="' + o[0] + '"' + (st.branch === o[0] ? ' checked' : '') + '> ' + o[1] + '</label>'; }).join('') + '</fieldset>';
    if (st.sec === 'all') html += '<p class="hint">Resultados de accesorios y repuestos. Elegí una sección arriba para filtrar por categoría.</p>';
    $('#fBody').innerHTML = html;
  };
  var paintCatalog = function () {
    var veh = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 16l1.5-5h11L19 16M4 16h16v3H4zM7 19v2M17 19v2"/></svg>';
    $('#vbar').innerHTML = veh + (st.brand ? '<span>Mostrando lo compatible con <b>' + esc(vehicleText()) + '</b></span><a class="link" href="#inicio">Cambiar vehículo</a>' : '<span>Elegí tu vehículo para ver solo lo compatible.</span><a class="link" href="#inicio">Elegir vehículo</a>');
    $('#repNotice').hidden = st.sec !== 'rep';
    paintFilters();
    $('#sort').value = st.sort;
    var list = filtered();
    var title = st.q ? 'Resultados para “' + st.q + '”' : (st.cats.length === 1 ? st.cats[0] : (st.sec === 'rep' && activeGroup() ? GROUPS.filter(function (g) { return g.id === activeGroup(); })[0].name : SEC[st.sec]));
    var countTxt = list.length + (st.sec === 'acc' ? (list.length === 1 ? ' accesorio' : ' accesorios') : (list.length === 1 ? ' producto' : ' productos'));
    $('#resTitle').textContent = (title === SEC[st.sec] && !st.q) ? (st.sec === 'all' ? countTxt : SEC[st.sec] + ': ' + countTxt.replace(/ (accesorios?|productos?)$/, '')) : title + ' · ' + countTxt;
    var grid = $('#resGrid'); grid.classList.remove('enter'); void grid.offsetWidth; grid.classList.add('enter');
    grid.innerHTML = list.length ? list.map(cardHtml).join('') :
      '<div class="empty"><p>' + (st.brand ? 'No encontramos ' + (st.sec === 'acc' ? 'accesorios' : 'productos') + ' para ' + esc(vehicleText()) + ' con esos filtros.' : 'No encontramos resultados con esos filtros.') + ' Escribinos y lo buscamos por vos.</p><button class="btn btn-wa" type="button" data-wa="general">Consultar por WhatsApp</button></div>';
  };
  var initCatalog = function () {
    $('#fBody').addEventListener('click', function (e) {
      var b = e.target.closest('[data-chip]'); if (!b) return; var c = b.dataset.chip;
      st.cats = st.cats.indexOf(c) >= 0 ? st.cats.filter(function (x) { return x !== c; }) : st.cats.concat([c]);
      paintCatalog(); paintNav();
    });
    $('#fBody').addEventListener('change', function (e) {
      if (e.target.name === 'fMake') st.make = e.target.value;
      if (e.target.name === 'fBranch') st.branch = e.target.value;
      paintCatalog();
    });
    $('#sort').addEventListener('change', function (e) { st.sort = e.target.value; paintCatalog(); });
    $('#fClear').addEventListener('click', function () { st.cats = []; st.branch = 'all'; st.make = 'all'; st.q = ''; $('#q').value = ''; if (st.sec === 'all') st.sec = 'acc'; paintCatalog(); paintNav(); });
    $('#fOpen').addEventListener('click', function () { $('#filters').classList.add('open'); });
    $('#fDone').addEventListener('click', function () { $('#filters').classList.remove('open'); });
    $('#searchForm').addEventListener('submit', function (e) { e.preventDefault(); st.q = $('#q').value; st.cats = []; st.sec = 'all'; if (location.hash === '#buscar') route(); else go('buscar'); });
  };

  /* ---------- ficha ---------- */
  var paintProduct = function (id) {
    var p = byId(id) || ACC[0] || REP[0];
    var secHash = p.sec === 'acc' ? 'accesorios' : 'repuestos';
    var avail;
    if (p.sec === 'rep') {
      var row = function (label, n) { return '<div><span>' + label + '</span><b class="' + (n > 0 ? 's-ok' : 's-no') + '"><i></i>' + (n > 0 ? n + ' disponibles' : 'A pedido') + '</b></div>'; };
      avail = row('Casa central Río Grande', p.rg) + row('Sucursal Ushuaia', p.ush);
    } else {
      var s = p.stock == null ? '<b class="s-q"><i></i>A consultar</b>' : (p.stock > 0 ? '<b class="s-ok"><i></i>En stock (' + p.stock + ')</b>' : '<b class="s-no"><i></i>A pedido</b>');
      avail = '<div><span>Disponibilidad</span>' + s + '</div><div><span>Por sucursal</span><b class="s-q">Se confirma al hacer el pedido</b></div>';
    }
    var flagNote = p.flag === 'reemplazar' ? '<p class="note">Foto provisoria tomada de internet: hay que reemplazarla por una propia antes de publicar.</p>' :
      (p.flag === 'linea' ? '<p class="note">Foto ilustrativa de la línea del fabricante: el modelo para tu vehículo puede variar en detalles.</p>' : p.flag === 'revisar' ? '<p class="note">La foto puede no corresponder a este producto: revisarla.</p>' : (!p.img && p.sec === 'acc' ? '<p class="note">Falta la foto de este accesorio.</p>' : ''));
    var desc = p.sec === 'rep' ? '<h2>Descripción</h2><p>' + esc(p.desc) + '</p><p class="sample">Producto de ejemplo para el prototipo.</p>' :
      '<h2>Detalles</h2><p>' + esc(p.ford ? 'Accesorio original Ford, código ' + p.code + '.' : 'Accesorio de la marca ' + p.make + ', código ' + p.code + '.') + ' Te confirmamos la instalación y la compatibilidad exacta con tu versión por WhatsApp.</p>';
    $('#pdp').innerHTML = '<nav class="crumbs" aria-label="Ruta"><a href="#inicio">Inicio</a><span>/</span><a href="#' + secHash + '" data-sec="' + p.sec + '">' + SEC[p.sec] + '</a><span>/</span><a href="#' + secHash + '" data-sec="' + p.sec + '" data-cat="' + esc(p.cat) + '">' + esc(p.cat) + '</a></nav>' +
      '<div class="pdp"><div class="pdp-art' + (p.img ? ' photo' : '') + '">' + pic(p, true) + '</div><div class="pdp-info">' +
      '<span class="meta">' + esc(p.make) + ' · Código ' + esc(p.code) + '</span><h1>' + esc(p.name) + '</h1>' +
      (p.card ? '<div class="paybox"><div><span>Efectivo</span><b class="price">' + priceTxt(p) + '</b><small>' + p.cashOff + '% de descuento</small></div><div><span>Tarjeta Visa o Master</span><b>' + (p.from ? 'Desde ' : '') + money(p.card) + '</b><small>' + p.cuotas + ' cuotas sin interés de ' + money(Math.round(p.card / p.cuotas)) + '</small></div></div><span class="tax">Precios con instalación en nuestro taller incluida.' + (p.from ? ' El precio final depende de la versión: te lo confirmamos por WhatsApp.' : '') + '</span>'
        : '<span class="price' + (p.price == null ? ' ask' : '') + '">' + priceTxt(p) + '</span><span class="tax">' + (p.price == null ? 'Te cotizamos el precio por WhatsApp.' : p.noMo ? 'Precio del repuesto sin instalación. Si querés que lo coloquemos en el taller, te cotizamos la mano de obra por WhatsApp.' : p.sec === 'acc' ? 'Precio de lista. Falta confirmar si incluye IVA.' : 'Precio sin impuestos nacionales: a definir con el contador.') + '</span>') +
      '<div class="branch-stock">' + avail + '</div>' +
      '<div class="buy"><div class="qty"><button type="button" id="qMinus" aria-label="Restar uno">−</button><span id="qVal">1</span><button type="button" id="qPlus" aria-label="Sumar uno">+</button></div>' +
      '<button class="btn btn-primary" type="button" id="pAdd">Agregar al pedido</button></div>' +
      '<button class="btn btn-wa" type="button" data-wa="prod" data-id="' + p.id + '"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/></svg>Consultar por WhatsApp</button>' +
      '<h2>Compatible con</h2><p>' + esc(p.fits) + '</p>' + desc + flagNote + '</div></div>';
    st.qty = 1;
    $('#qMinus').addEventListener('click', function () { st.qty = Math.max(1, st.qty - 1); $('#qVal').textContent = st.qty; });
    $('#qPlus').addEventListener('click', function () { st.qty += 1; $('#qVal').textContent = st.qty; });
    $('#pAdd').addEventListener('click', function () { addToCart(p.id, st.qty); });
  };

  /* ---------- carrito ---------- */
  var cartTotals = function () {
    var total = 0, card = 0, ask = 0, cuotas = 0;
    Object.keys(st.cart).forEach(function (k) { var p = byId(+k); if (p.price == null) ask += 1; else { total += p.price * st.cart[k]; card += cardOf(p) * st.cart[k]; if (p.card) cuotas = Math.max(cuotas, p.cuotas); } });
    return { total: total, card: card, cuotas: cuotas, ask: ask };
  };
  var orderText = function () {
    var lines = Object.keys(st.cart).map(function (k) { var p = byId(+k), n = st.cart[k]; return '• ' + n + ' x ' + p.name + ' (' + p.code + ') ' + (p.price == null ? 'precio a confirmar' : money(p.price * n)); });
    var t = cartTotals();
    var d = DELIV.filter(function (x) { return x.id === st.delivery; })[0];
    return 'Hola, quiero hacer este pedido:\n\n' + lines.join('\n') + '\n\nTotal en efectivo: ' + money(t.total) + (t.cuotas ? '\nTotal con tarjeta: ' + money(t.card) : '') + (t.ask ? ' + ' + t.ask + (t.ask === 1 ? ' ítem' : ' ítems') + ' a cotizar' : '') + (st.delivery === 'env' ? ' + envío a cotizar' : '') +
      '\nEntrega: ' + (d ? d.label : '-') + (st.brand ? '\nVehículo: ' + vehicleText() : '') + '\nNombre: ' + (st.name || '-') + '\n\n¿Me confirman disponibilidad? Gracias.';
  };
  var paintCart = function () {
    var ids = Object.keys(st.cart);
    if (!ids.length) { $('#cartBody').innerHTML = '<div class="empty"><p>Tu pedido está vacío. Sumá accesorios o repuestos y después elegís cómo lo recibís.</p><a class="btn btn-primary" href="#accesorios" data-sec="acc">Ver accesorios</a></div>'; return; }
    var t = cartTotals();
    var lines = ids.map(function (k) {
      var p = byId(+k), n = st.cart[k];
      return '<div class="line"><span class="art' + (p.img ? ' photo' : '') + '">' + (p.img ? '<img src="' + esc(p.img) + '" alt="" loading="lazy">' : drawing(p)) + '</span><div><div class="name">' + esc(p.name) + '</div><div class="meta">' + esc(p.code) + ' · ' + (p.price == null ? 'precio a confirmar' : priceTxt(p) + ' c/u') + '</div></div>' +
        '<div class="qty"><button type="button" data-dec="' + p.id + '" aria-label="Restar uno">−</button><span>' + n + '</span><button type="button" data-inc="' + p.id + '" aria-label="Sumar uno">+</button></div>' +
        '<span class="sub">' + (p.price == null ? 'A cotizar' : money(p.price * n)) + '</span><button type="button" class="rm" data-rm="' + p.id + '" aria-label="Quitar ' + esc(p.name) + '"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>';
    }).join('');
    var opts = DELIV.map(function (d) { return '<label class="opt"><input type="radio" name="deliv" value="' + d.id + '"' + (st.delivery === d.id ? ' checked' : '') + '><span><b>' + d.label + '</b><small>' + d.sub + '</small></span></label>'; }).join('');
    $('#cartBody').innerHTML = '<div class="cart-layout"><div class="lines">' + lines + '<p class="sample">El pago se coordina con el vendedor por WhatsApp.</p></div>' +
      '<aside class="slip"><h2>¿Cómo lo recibís?</h2>' + opts +
      '<label class="f" for="cName">Tu nombre<input type="text" id="cName" placeholder="Nombre y apellido" value="' + esc(st.name) + '"></label>' +
      '<div class="total"><span>Total en efectivo</span><b>' + money(t.total) + '</b></div>' + (t.cuotas ? '<div class="total card-total"><span>Con tarjeta Visa o Master</span><b>' + money(t.card) + '</b></div><p class="hint">Hasta ' + t.cuotas + ' cuotas sin interés según el producto. Los precios marcados con instalación la incluyen.</p>' : '') +
      (t.ask ? '<p class="hint">Más ' + t.ask + (t.ask === 1 ? ' producto' : ' productos') + ' con precio a confirmar por el vendedor.</p>' : '') +
      (st.delivery === 'env' ? '<p class="hint">El costo del envío no está incluido: te lo cotiza el vendedor.</p>' : '') +
      '<button class="btn btn-wa" type="button" id="send"' + (st.delivery ? '' : ' disabled') + '><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/></svg>Enviar pedido por WhatsApp</button>' +
      '<p class="hint">' + (st.delivery ? 'Se abre WhatsApp con el pedido armado. No se cobra nada en la web.' : 'Elegí cómo lo recibís para poder enviar el pedido.') + '</p></aside></div>';
  };
  var initCart = function () {
    $('#cartBody').addEventListener('click', function (e) {
      var b = e.target.closest('[data-inc],[data-dec],[data-rm],#send'); if (!b) return;
      if (b.id === 'send') { openWa('order'); return; }
      var id = +(b.dataset.inc || b.dataset.dec || b.dataset.rm);
      if (b.dataset.inc) st.cart[id] += 1;
      if (b.dataset.dec) st.cart[id] -= 1;
      if (b.dataset.rm || st.cart[id] <= 0) delete st.cart[id];
      save(); paintBadges(false); paintCart();
    });
    $('#cartBody').addEventListener('change', function (e) { if (e.target.name === 'deliv') { st.delivery = e.target.value; save(); paintCart(); } });
    $('#cartBody').addEventListener('input', function (e) { if (e.target.id === 'cName') { st.name = e.target.value; save(); } });
  };

  /* ---------- WhatsApp ---------- */
  var lastFocus = null;
  var WA_NUM = '5492964589704', WA_SHOW = '+54 9 2964 58-9704';
  var openWa = function (kind, id) {
    var txt, note = 'Te atiende el asesor de repuestos (' + WA_SHOW + '). Revisá el mensaje y tocá Abrir WhatsApp.';
    if (kind === 'order') {
      var d = DELIV.filter(function (x) { return x.id === st.delivery; })[0];
      txt = orderText(); note = 'El pedido va al asesor de repuestos (' + WA_SHOW + ')' + (d ? ', con entrega: ' + d.branch : '') + '. El vendedor confirma stock, precio final y envío.';
    } else if (kind === 'prod') {
      var p = byId(id); txt = 'Hola, quiero consultar por este ' + (p.sec === 'acc' ? 'accesorio' : 'repuesto') + ':\n' + p.name + ' (' + p.code + ')' + (st.brand ? '\nMi vehículo: ' + vehicleText() : '');
    } else {
      txt = 'Hola, quiero consultar por un repuesto o accesorio.' + (st.brand ? '\nMi vehículo: ' + vehicleText() : '');
    }
    $('#waText').textContent = txt; $('#waNote').textContent = note; $('#waCopy').textContent = 'Copiar mensaje';
    $('#waGo').href = 'https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(txt);
    lastFocus = document.activeElement; $('#waModal').hidden = false; $('#waClose').focus();
  };
  var closeWa = function () { $('#waModal').hidden = true; if (lastFocus) lastFocus.focus(); };
  var initWa = function () {
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-wa]'); if (b) { openWa(b.dataset.wa, +b.dataset.id); return; }
      var a = e.target.closest('[data-add]'); if (a) addToCart(+a.dataset.add, 1);
    });
    $('#waClose').addEventListener('click', closeWa);
    $('#waModal').addEventListener('click', function (e) { if (e.target.id === 'waModal') closeWa(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('#waModal').hidden) closeWa(); });
    $('#waCopy').addEventListener('click', function () {
      var b = this;
      try { navigator.clipboard.writeText($('#waText').textContent).then(function () { b.textContent = 'Mensaje copiado'; }, function () { b.textContent = 'No se pudo copiar'; }); } catch (e) { b.textContent = 'No se pudo copiar'; }
    });
  };

  /* ---------- rutas: #inicio #accesorios #repuestos #buscar #producto-N #carrito ---------- */
  var currentView = 'inicio';
  var go = function (name) { if (location.hash === '#' + name) route(); else location.hash = name; };
  var route = function () {
    var h = (location.hash || '#inicio').slice(1);
    var view = 'inicio', pid = 0;
    if (h === 'accesorios') { view = 'catalogo'; st.sec = 'acc'; }
    else if (h === 'repuestos') { view = 'catalogo'; st.sec = 'rep'; }
    else if (h === 'buscar' || h === 'catalogo') { view = 'catalogo'; if (h === 'catalogo') st.sec = 'acc'; }
    else if (h === 'carrito') view = 'carrito';
    else if (/^producto-\d+$/.test(h)) { view = 'producto'; pid = +h.split('-')[1]; var p = byId(pid); if (p) st.sec = p.sec; }
    currentView = view;
    $$('.view').forEach(function (v) { v.hidden = v.dataset.view !== view; });
    $$('.tabbar a').forEach(function (a) { a.classList.toggle('on', a.dataset.tab === view); });
    $('#filters').classList.remove('open');
    if (view === 'catalogo') paintCatalog();
    if (view === 'producto') paintProduct(pid);
    if (view === 'carrito') paintCart();
    paintNav();
    window.scrollTo(0, 0);
  };

  safe(initPicker, 'picker');
  safe(initNav, 'nav');
  safe(initHome, 'home');
  safe(initPromo, 'promo');
  safe(initCatalog, 'catalog');
  safe(initCart, 'cart');
  safe(initWa, 'wa');
  safe(function () { paintBadges(false); }, 'badges');
  safe(function () { window.addEventListener('hashchange', route); route(); }, 'router');
})();
