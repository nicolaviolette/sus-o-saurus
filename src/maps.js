// ===== Karten des Geomatikums =====
// EG: nach dem offiziellen „Lageplan der Hörsäle, Bundesstraße 55“ (Universität Hamburg, 2012)
// 2. OG: nach dem schematischen Hochhaus-Grundriss (Wikimedia Commons, „Geomatikum in Hamburg-Rotherbaum, Grundriss farbig“,
//        CC BY-SA 4.0, Minderbinder): drei versetzte Scheiben um einen Kern, Galerien vor den Fensterwänden
// UG: Geologisch-Paläontologisches Museum (Lage stilisiert)
const CELL = 10;

// Hörsaal mit ansteigenden Sitzreihen. board: 'top' oder 'bottom' (Tafelseite), Türen auf der Gegenseite
function hallDecor(x, y, w, h, opt = {}) {
  const d = [], top = opt.board !== 'bottom';
  if (top) d.push({ t: 'board', x: x + 40, y: y + 2, w: w - 80, h: 14, txt: opt.txt || '' });
  else d.push({ t: 'board', x: x + 40, y: y + h - 16, w: w - 80, h: 14, txt: opt.txt || '', flip: true });
  const pw = Math.min(120, w * 0.4); d.push({ t: 'pult', x: x + w / 2 - pw / 2, y: top ? y + 70 : y + h - 100, w: pw, h: 30, block: true });
  const side = 52, aisle = w > 380 ? 64 : 0, front = 150, back = 60;
  const rows = [];
  for (let ry = front; ry + 24 <= h - back; ry += 58) rows.push(ry);
  rows.forEach((ry, i) => {
    const yy = top ? y + ry : y + h - ry - 24, tier = i + 1;
    if (aisle) {
      const half = (w - 2 * side - aisle) / 2;
      d.push({ t: 'seats', x: x + side, y: yy, w: half, h: 24, block: true, tier, flip: !top });
      d.push({ t: 'seats', x: x + side + half + aisle, y: yy, w: half, h: 24, block: true, tier, flip: !top });
    } else d.push({ t: 'seats', x: x + side, y: yy, w: w - 2 * side, h: 24, block: true, tier, flip: !top });
  });
  return d;
}

const FLOORS = {
  EG: {
    name: 'Erdgeschoss', short: 'EG', w: 3000, h: 2900, bg: '#2a2c2a', ground: '#3b3d3a',
    rooms: [
      { id: 'bib', name: 'Bibliothek', x: 620, y: 480, w: 840, h: 900, f: 'carpet' },
      { id: 'H1', name: 'Hörsaal H1', x: 1040, y: 1440, w: 440, h: 500, f: 'hall' },
      { id: 'H2', name: 'Hörsaal H2', x: 660, y: 1500, w: 340, h: 440, f: 'hall' },
      { id: 'H3', name: 'Hörsaal H3', x: 460, y: 1660, w: 160, h: 280, f: 'hall' },
      { id: 'cafe', name: 'Café Geomatikum', x: 40, y: 1540, w: 380, h: 400, f: 'cafe' },
      { id: 'flurN', name: 'Hörsaalflur', x: 320, y: 1980, w: 1200, h: 110, f: 'klinker' },
      { id: 'lobbyW', name: 'Foyer West', x: 320, y: 2090, w: 600, h: 250, f: 'klinker', wall: '#8e3328' },
      { id: 'lobbyW2', name: 'Foyer West', x: 320, y: 2340, w: 280, h: 260, f: 'klinker', wall: '#8e3328' },
      { id: 'forum', name: 'Forum', x: 960, y: 2130, w: 480, h: 170, f: 'forum', wall: '#d9d4c7' },
      { id: 'flurS', name: 'Hörsaalflur Süd', x: 600, y: 2340, w: 920, h: 100, f: 'klinker' },
      { id: 'H4', name: 'Hörsaal H4', x: 640, y: 2480, w: 260, h: 380, f: 'hall' },
      { id: 'H5', name: 'Hörsaal H5', x: 940, y: 2480, w: 220, h: 300, f: 'hall' },
      { id: 'H6', name: 'Hörsaal H6', x: 1200, y: 2480, w: 280, h: 380, f: 'hall' },
      { id: 'laengs', name: 'Längsflur', x: 1520, y: 900, w: 130, h: 1820, f: 'klinker' },
      { id: 'lift', name: 'Aufzugshalle (Hochhaus)', x: 1650, y: 1400, w: 470, h: 320, f: 'klinker', wall: '#6b7340' },
      { id: 'foyer', name: 'Foyer / Pförtner', x: 1650, y: 1720, w: 310, h: 1000, f: 'klinker' },
      { id: 'mensa', name: 'Mensa (Cafeteria)', x: 1690, y: 520, w: 1240, h: 840, f: 'mensa' },
      { id: 'windN', name: 'Eingang Nord', x: 1520, y: 820, w: 130, h: 80, f: 'stone' },
      { id: 'windS', name: 'Eingang Süd', x: 1520, y: 2720, w: 130, h: 80, f: 'stone' },
      { id: 'windW', name: 'Eingang West', x: 240, y: 1990, w: 80, h: 90, f: 'stone' },
    ],
    doors: [
      { x: 1120, y: 1940, w: 60, h: 40 }, { x: 1340, y: 1940, w: 60, h: 40 }, // H1
      { x: 700, y: 1940, w: 60, h: 40 }, { x: 900, y: 1940, w: 60, h: 40 },   // H2
      { x: 510, y: 1940, w: 60, h: 40 },                                     // H3
      { x: 330, y: 1940, w: 80, h: 40 },                                     // Café
      { x: 1100, y: 2090, w: 80, h: 40 }, { x: 1100, y: 2300, w: 80, h: 40 }, { x: 920, y: 2180, w: 40, h: 80 }, // Forum
      { x: 680, y: 2440, w: 60, h: 40 }, { x: 810, y: 2440, w: 60, h: 40 },   // H4
      { x: 1020, y: 2440, w: 60, h: 40 },                                    // H5
      { x: 1240, y: 2440, w: 60, h: 40 }, { x: 1400, y: 2440, w: 60, h: 40 }, // H6
      { x: 1460, y: 1150, w: 60, h: 100 },                                   // Bibliothek
      { x: 1650, y: 1000, w: 40, h: 110 }, { x: 1850, y: 1360, w: 140, h: 40 }, // Mensa
    ],
    decor: [
      ...hallDecor(1040, 1440, 440, 500, { txt: 'V − E + F = 2' }),
      ...hallDecor(660, 1500, 340, 440, { txt: 'e^{iπ} + 1 = 0' }),
      ...hallDecor(460, 1660, 160, 280, { txt: 'ℤ/nℤ' }),
      ...hallDecor(640, 2480, 260, 380, { board: 'bottom', txt: 'Σ 1/n² = π²/6' }),
      ...hallDecor(940, 2480, 220, 300, { board: 'bottom', txt: 'χ(G) ≤ Δ+1' }),
      ...hallDecor(1200, 2480, 280, 380, { board: 'bottom', txt: 'P ≟ NP' }),
      // Hörsaal-Schilder und Wegweiser (wie im Rundgangsvideo)
      { t: 'hsign', x: 1190, y: 1946, w: 60, h: 32, txt: 'H1' }, { t: 'hsign', x: 770, y: 1946, w: 60, h: 32, txt: 'H2' }, { t: 'hsign', x: 576, y: 1946, w: 40, h: 32, txt: 'H3' },
      { t: 'hsign', x: 1252, y: 1950, w: 84, h: 24, txt: '← MUSEUM', band: true },
      { t: 'hsign', x: 745, y: 2444, w: 56, h: 32, txt: 'H4', top: true }, { t: 'hsign', x: 1090, y: 2444, w: 56, h: 32, txt: 'H5', top: true }, { t: 'hsign', x: 1310, y: 2444, w: 56, h: 32, txt: 'H6', top: true },
      // Türkis beleuchtete Glasbrüstung um die Treppe zum Museum
      { t: 'balustrade', x: 404, y: 2200, w: 6, h: 196, block: true }, { t: 'balustrade', x: 530, y: 2200, w: 6, h: 196, block: true }, { t: 'balustrade', x: 404, y: 2390, w: 132, h: 6, block: true },
      // Bibliothek
      ...[0, 1, 2, 3, 4, 5].map(i => ({ t: 'shelf', x: 680 + i * 120, y: 540, w: 34, h: 380, block: true })),
      { t: 'readtable', x: 700, y: 1040, w: 200, h: 60, block: true }, { t: 'readtable', x: 980, y: 1040, w: 200, h: 60, block: true },
      { t: 'readtable', x: 700, y: 1200, w: 200, h: 60, block: true }, { t: 'readtable', x: 980, y: 1200, w: 200, h: 60, block: true },
      { t: 'counter', x: 1260, y: 1040, w: 140, h: 44, block: true, txt: 'Ausleihe' },
      // Forum mit Treppe ins UG
      { t: 'stairs', x: 1330, y: 2140, w: 100, h: 150, txt: '↓ UG', down: true },
      { t: 'poster', x: 980, y: 2140, w: 110, h: 16, block: true, txt: 'Ausstellung' },
      { t: 'bench', x: 1000, y: 2240, w: 140, h: 26, block: true },
      // Foyer West mit Treppe zum Museum
      { t: 'stairs', x: 420, y: 2210, w: 100, h: 170, txt: '↓ Museum', down: true },
      { t: 'plan', x: 560, y: 2096, w: 110, h: 10 },
      { t: 'bench', x: 360, y: 2540, w: 150, h: 28, block: true },
      // Längsflur / Foyer Ost
      { t: 'emergency', x: 1745, y: 2360, w: 100, h: 70, block: true },
      { t: 'pfoertner', x: 1780, y: 1960, w: 170, h: 100, block: true },
      { t: 'pillar', x: 1680, y: 2150, w: 36, h: 36, block: true }, { t: 'pillar', x: 1680, y: 2600, w: 36, h: 36, block: true },
      { t: 'plant', x: 1900, y: 2650, w: 40, h: 40, block: true }, { t: 'plant', x: 1900, y: 2200, w: 40, h: 40, block: true },
      { t: 'bench', x: 1810, y: 2520, w: 130, h: 28, block: true },
      { t: 'mat', x: 1530, y: 2730, w: 110, h: 60 }, { t: 'mat', x: 1530, y: 830, w: 110, h: 60 }, { t: 'mat', x: 250, y: 2000, w: 60, h: 70 },
      { t: 'glassdoor', x: 1520, y: 2790, w: 130, h: 10 }, { t: 'glassdoor', x: 1520, y: 820, w: 130, h: 10 }, { t: 'glassdoor', x: 240, y: 1990, w: 10, h: 90, vert: true },
      // Aufzugshalle: gerade Aufzüge an der Nordwand, ungerade an der Ostwand, Treppenhaus
      { t: 'liftdoor', x: 1740, y: 1402, w: 90, h: 14, txt: '0·2·4…' }, { t: 'liftdoor', x: 1860, y: 1402, w: 90, h: 14, txt: '0·2·4…' }, { t: 'liftdoor', x: 1980, y: 1402, w: 90, h: 14, txt: '0·2·4…' },
      { t: 'liftdoor', x: 2117, y: 1430, w: 14, h: 80, vert: true, txt: '−1·1·3…' },
      { t: 'stairs', x: 2010, y: 1580, w: 100, h: 130, txt: '↑ 2. OG' },
      { t: 'sign', x: 1700, y: 1470, txt: 'gerade Etagen ↑   ·   ungerade Etagen →' },
      // Mensa
      { t: 'counter', x: 2840, y: 600, w: 50, h: 600, block: true, txt: 'Essensausgabe' },
      ...[0, 1, 2, 3].flatMap(r => [0, 1, 2].map(c => ({ t: 'longtable', x: 1800 + c * 330, y: 640 + r * 170, w: 240, h: 38, block: true }))),
      { t: 'plant', x: 1710, y: 540, w: 40, h: 40, block: true },
      // Café
      { t: 'counter', x: 60, y: 1560, w: 220, h: 44, block: true, txt: 'Theke' },
      { t: 'table', x: 90, y: 1700, w: 60, h: 60, block: true, round: true }, { t: 'table', x: 230, y: 1700, w: 60, h: 60, block: true, round: true },
      { t: 'table', x: 90, y: 1830, w: 60, h: 60, block: true, round: true }, { t: 'table', x: 230, y: 1830, w: 60, h: 60, block: true, round: true },
      { t: 'vitrine', x: 340, y: 1580, w: 60, h: 120, block: true, txt: 'Fossilien' },
    ],
    vents: [
      { id: 'v_h1', x: 1455, y: 1470 }, { id: 'v_fn', x: 978, y: 2283 }, { id: 'v_h4', x: 665, y: 2505 },
      { id: 'v_mensa', x: 2780, y: 1320 }, { id: 'v_lift', x: 1680, y: 1690 },
    ],
  },
  UG: {
    name: 'Untergeschoss', short: 'UG', w: 1800, h: 1260, bg: '#121318', ground: '#121318',
    rooms: [
      { id: 'museum', name: 'Geol.-Paläont. Museum', x: 60, y: 60, w: 1140, h: 740, f: 'museum' },
      { id: 'gangUG', name: 'Kellergang', x: 60, y: 840, w: 1680, h: 160, f: 'concrete' },
      { id: 'bunker', name: 'Ehem. Luftschutzraum (Lager)', x: 1240, y: 60, w: 500, h: 740, f: 'bunker' },
      { id: 'praep', name: 'Präparationswerkstatt', x: 60, y: 1040, w: 600, h: 160, f: 'concrete' },
      { id: 'technik', name: 'Technikraum', x: 700, y: 1040, w: 500, h: 160, f: 'bunker' },
    ],
    doors: [
      { x: 300, y: 800, w: 120, h: 40 }, { x: 800, y: 800, w: 120, h: 40 },
      { x: 1400, y: 800, w: 100, h: 40 }, { x: 300, y: 1000, w: 100, h: 40 }, { x: 900, y: 1000, w: 100, h: 40 },
    ],
    decor: [
      { t: 'skeleton', x: 400, y: 250, w: 380, h: 200, block: true },
      { t: 'vitrine', x: 120, y: 480, w: 60, h: 200, block: true, txt: 'Bernstein' },
      { t: 'vitrine', x: 700, y: 600, w: 160, h: 50, block: true, txt: 'Urpferd' },
      { t: 'ammonites', x: 960, y: 64, w: 200, h: 16 },
      { t: 'rock', x: 960, y: 520, w: 120, h: 90, block: true, txt: 'Findling' },
      { t: 'stairs', x: 90, y: 80, w: 110, h: 150, txt: '↑ EG' },
      { t: 'stairs', x: 66, y: 850, w: 90, h: 140, txt: '↑ Forum' },
      { t: 'shelf', x: 1300, y: 120, w: 34, h: 520, block: true }, { t: 'shelf', x: 1420, y: 120, w: 34, h: 520, block: true },
      { t: 'shelf', x: 1540, y: 120, w: 34, h: 520, block: true },
      { t: 'bunkerdoor', x: 1395, y: 790, w: 110, h: 12 },
      { t: 'workbench', x: 120, y: 1070, w: 200, h: 40, block: true }, { t: 'workbench', x: 420, y: 1140, w: 180, h: 40, block: true },
      { t: 'boiler', x: 1080, y: 1060, w: 90, h: 90, block: true },
      { t: 'liftdoor', x: 1737, y: 870, w: 14, h: 100, vert: true, txt: '−1·1·3…' },
    ],
    vents: [{ id: 'v_bunker', x: 1700, y: 760 }, { id: 'v_technik', x: 760, y: 1160 }],
  },
  OG2: { name: '2. Obergeschoss (Hochhaus)', short: '2. OG', w: 1720, h: 3740, bg: '#1a2230', ground: '#1a2230', rooms: [], doors: [], decor: [], windows: [], vents: [],
    solids: [{ x: 468, y: 1820, w: 260, h: 572 }, { x: 988, y: 1820, w: 260, h: 572 }, { x: 884, y: 1170, w: 260, h: 182 }, { x: 728, y: 2392, w: 26, h: 40 }] },
};

// ---------- 2. OG: Regelgeschoss des Hochhauses ----------
(function buildOG2() {
  const F = FLOORS.OG2, G = 26;
  const R = (c, r, w, h) => ({ x: Math.round(c * G), y: Math.round(r * G), w: Math.round(w * G), h: Math.round(h * G) });
  const room = (id, name, rect, f, extra = {}) => { const o = { id, name, ...rect, f, ...extra }; F.rooms.push(o); return o; };
  const door = (x, y, w, h) => F.doors.push({ x, y, w, h });
  // Flure
  room('gangN', 'Hauptgang Nordscheibe', { x: 728, y: 286, w: 130, h: 1430 }, 'lino');
  room('querflur', 'Querflur (Kern)', { x: 104, y: 1716, w: 1508, h: 104 }, 'lino');
  room('gangSW', 'Flur Südwestscheibe', { x: 364, y: 1352, w: 104, h: 2132 }, 'lino');
  room('gangO', 'Flur Ostscheibe', { x: 1274, y: 1222, w: 78, h: 1300 }, 'lino');
  room('halle2', 'Aufzugshalle 2. OG', { x: 754, y: 1846, w: 208, h: 546 }, 'stone', { wall: '#6b7340' });
  door(754, 1820, 208, 26);
  room('nordende', 'Flurende Nord', { x: 468, y: 286, w: 676, h: 52 }, 'lino');
  // Galerien vor den Fensterwänden (sichtbar, nicht begehbar)
  const gal = (rect) => F.rooms.push({ id: 'gal', name: 'Galerie (Fluchtweg)', ...rect, f: 'gallery', nowalk: true });
  gal({ x: 426, y: 286, w: 28, h: 1014 }); gal({ x: 1158, y: 286, w: 28, h: 884 });
  gal({ x: 62, y: 1352, w: 28, h: 2132 }); gal({ x: 742, y: 2432, w: 28, h: 1052 });
  gal({ x: 1626, y: 1222, w: 28, h: 1300 }); gal({ x: 1144, y: 1182, w: 482, h: 28 }); gal({ x: 754, y: 2406, w: 364, h: 26 });
  const win = (x, y, w, h) => F.windows.push({ x, y, w, h });
  win(454, 286, 14, 1014); win(1144, 286, 14, 884); win(90, 1352, 14, 2132); win(728, 2432, 14, 1052);
  win(1612, 1222, 14, 1300); win(1144, 1210, 468, 12); win(754, 2392, 208, 14);
  // Büros: Nordscheibe
  let num = 201; const offices = [];
  const office = (x, y, w, h, doorSide, name) => {
    const id = 'b' + num, nm = name || 'Büro ' + num; num++;
    const o = room(id, nm, { x, y, w, h }, 'office'); offices.push({ o, doorSide });
    const dw = 56;
    if (doorSide === 'E') door(x + w, y + 24, 26, dw); else if (doorSide === 'W') door(x - 26, y + 24, 26, dw);
    else if (doorSide === 'N') door(x + 24, y - 26, dw, 26); else door(x + 24, y + h, dw, 26);
    if (doorSide === 'E') F.decor.push({ t: 'doorleaf', x: x + w - 6, y: y + 24 + dw, w: 6, h: 50 });
    if (doorSide === 'W') F.decor.push({ t: 'doorleaf', x: x, y: y + 24 + dw, w: 6, h: 50 });
    return o;
  };
  for (let i = 0; i < 7; i++) office(468, 364 + i * 136, 234, 124, 'E');
  for (let i = 0; i < 6; i++) office(884, 364 + i * 136, 260, 124, 'W');
  // Kern
  room('kopie', 'Kopierraum', { x: 494, y: 1352, w: 208, h: 150 }, 'office'); door(702, 1390, 26, 56);
  room('wcD', 'WC Damen', { x: 494, y: 1530, w: 208, h: 160 }, 'tiles'); door(702, 1580, 26, 56);
  room('kueche', 'Teeküche', { x: 884, y: 1352, w: 234, h: 150 }, 'kitchen'); door(858, 1390, 26, 56);
  room('wcH', 'WC Herren', { x: 884, y: 1530, w: 234, h: 160 }, 'tiles'); door(858, 1580, 26, 56);
  room('server', 'Serverraum', { x: 1144, y: 1236, w: 104, h: 454 }, 'server'); door(1248, 1300, 26, 56);
  // Ostscheibe
  for (let i = 0; i < 3; i++) office(1378, 1236 + i * 160, 234, 148, 'W');
  for (let i = 0; i < 5; i++) office(1378, 1846 + i * 135, 234, 123, 'W');
  // Südwestscheibe
  office(104, 1378, 234, 150, 'E'); office(104, 1556, 234, 134, 'E');
  for (let i = 0; i < 12; i++) {
    const y = 1846 + i * 136;
    if (i === 6) { room('seminar', 'Seminarraum 2.30', { x: 104, y, w: 234, h: 260 }, 'office'); door(338, y + 100, 26, 70); i++; continue; }
    office(104, y, 234, 124, 'E');
  }
  for (let i = 0; i < 7; i++) { const o = office(494, 2432 + i * 150, 234, 138, 'W', i === 0 ? 'Fachschaftsraum Mathe' : null); if (i === 0) { o.fsr = true; o.wall = '#a3322a'; } }
  room('suedende', 'Flurende Süd', { x: 364, y: 3484, w: 260, h: 70 }, 'lino');
  // Möblierung der Büros
  offices.forEach(({ o, doorSide }, k) => {
    const left = doorSide === 'E';
    if (o.fsr) { // blaue Sofas, Tafel voller Formeln
      F.decor.push({ t: 'board', x: o.x + 30, y: o.y + 2, w: 170, h: 12, txt: 'ζ(s)=Σn⁻ˢ' }, { t: 'sofa', x: o.x + o.w - 60, y: o.y + 30, w: 44, h: 96, block: true }, { t: 'sofa', x: o.x + 40, y: o.y + o.h - 52, w: 120, h: 40, block: true }, { t: 'table', x: o.x + 70, y: o.y + 50, w: 70, h: 44, block: true });
      F.decor.push({ t: 'doorsign', x: o.x - 13, y: o.y + 14, txt: 'FSR' });
      return;
    }
    const dx = left ? o.x + 16 : o.x + o.w - 106;
    F.decor.push({ t: 'desk', x: dx, y: o.y + 18, w: 90, h: 44, block: true });
    F.decor.push({ t: 'shelf', x: left ? o.x + 16 : o.x + o.w - 136, y: o.y + o.h - 40, w: 120, h: 26, block: true, horiz: true });
    if (k % 3 === 0) F.decor.push({ t: 'plant', x: left ? o.x + o.w - 46 : o.x + 16, y: o.y + o.h - 46, w: 30, h: 30, block: true });
    F.decor.push({ t: 'doorsign', x: doorSide === 'E' ? o.x + o.w + 13 : o.x - 13, y: o.y + 14, txt: o.name.replace('Büro ', '') });
  });
  // Säulen entlang der Flure (tragende Stützen)
  for (const y of [572, 884, 1196]) { F.decor.push({ t: 'pillar', x: 704, y: y - 13, w: 22, h: 26, block: true }, { t: 'pillar', x: 860, y: y - 13, w: 22, h: 26, block: true }); }
  for (const y of [2650, 3000, 3350]) { F.decor.push({ t: 'pillar', x: 340, y: y - 13, w: 22, h: 26, block: true }, { t: 'pillar', x: 470, y: y - 13, w: 22, h: 26, block: true }); }
  // Kern-Ausstattung
  F.decor.push({ t: 'printer', x: 506, y: 1362, w: 60, h: 46, block: true }, { t: 'printer', x: 572, y: 1362, w: 60, h: 46, block: true });
  F.decor.push({ t: 'counter', x: 1060, y: 1370, w: 44, h: 120, block: true, txt: 'Kaffee' }, { t: 'table', x: 940, y: 1362, w: 70, h: 34, block: true });
  F.decor.push({ t: 'wc', x: 510, y: 1545, w: 180, h: 40, block: true }, { t: 'wc', x: 900, y: 1545, w: 200, h: 40, block: true });
  F.decor.push({ t: 'rack', x: 1160, y: 1380, w: 40, h: 120, block: true }, { t: 'rack', x: 1160, y: 1540, w: 40, h: 120, block: true });
  F.decor.push({ t: 'table', x: 160, y: 2750, w: 120, h: 110, block: true }, { t: 'board', x: 108, y: 2680, w: 12, h: 180, vert: true, txt: '' });
  // Aufzüge: links gerade Etagen, rechts ungerade (wie im echten Kern), dazu die Kerntreppe
  for (let i = 0; i < 4; i++) F.decor.push({ t: 'liftdoor', x: 740, y: 1880 + i * 110, w: 14, h: 80, vert: true, txt: '0·2·4…' });
  for (let i = 0; i < 3; i++) F.decor.push({ t: 'liftdoor', x: 962, y: 1880 + i * 110, w: 14, h: 80, vert: true, txt: '1·3·5…', closed: true });
  F.decor.push({ t: 'stairs', x: 860, y: 2240, w: 100, h: 140, txt: '↓ EG' });
  F.decor.push({ t: 'firestairs', x: 520, y: 30, w: 210, h: 230, txt: 'Fluchttreppe' }, { t: 'firestairs', x: 364, y: 3560, w: 210, h: 150, txt: 'Fluchttreppe' });
  F.decor.push({ t: 'sign', x: 700, y: 1800, txt: 'Hauptgang · Büros 201–213 ↑' });
  F.vents.push({ id: 'v_lobby2', x: 930, y: 1880 }, { id: 'v_kueche', x: 935, y: 1478 }, { id: 'v_server', x: 1225, y: 1672 });
})();

// Schachtnetze der Impostosaurier (Lüftungsschächte, teils etagenübergreifend)
const VENT_NETS = [
  ['v_h1', 'v_fn', 'v_h4'],
  ['v_mensa', 'v_bunker', 'v_technik'],
  ['v_lift', 'v_lobby2', 'v_kueche', 'v_server'],
];
const VENTS = {};
for (const [fk, F] of Object.entries(FLOORS)) for (const v of F.vents) VENTS[v.id] = { ...v, floor: fk };
for (const net of VENT_NETS) net.forEach(id => VENTS[id].net = net);

// Übergänge zwischen Etagen
const TRANSITIONS = [
  { id: 'liftEven_EG', floor: 'EG', x: 1905, y: 1440, to: 'OG2', tx: 800, ty: 2000, lift: true, label: 'Aufzug (gerade Etagen) → 2. OG' },
  { id: 'liftEven_OG2', floor: 'OG2', x: 775, y: 2000, to: 'EG', tx: 1905, ty: 1470, lift: true, label: 'Aufzug (gerade Etagen) → EG' },
  { id: 'liftOdd_EG', floor: 'EG', x: 2085, y: 1470, to: 'UG', tx: 1650, ty: 920, lift: true, label: 'Aufzug (ungerade Etagen) → UG −1' },
  { id: 'liftOdd_UG', floor: 'UG', x: 1700, y: 920, to: 'EG', tx: 2060, ty: 1480, lift: true, label: 'Aufzug (ungerade Etagen) → EG' },
  { id: 'core_EG', floor: 'EG', x: 2060, y: 1645, to: 'OG2', tx: 900, ty: 2200, label: 'Treppenhaus Hochhaus ↑ 2. OG' },
  { id: 'core_OG2', floor: 'OG2', x: 910, y: 2310, to: 'EG', tx: 1960, ty: 1640, label: 'Treppenhaus ↓ EG' },
  { id: 'stairsW_EG', floor: 'EG', x: 470, y: 2295, to: 'UG', tx: 260, ty: 160, label: 'Treppe ↓ ins Museum (UG)' },
  { id: 'stairsW_UG', floor: 'UG', x: 145, y: 150, to: 'EG', tx: 560, ty: 2300, label: 'Treppe ↑ Foyer West (EG)' },
  { id: 'forum_EG', floor: 'EG', x: 1380, y: 2215, to: 'UG', tx: 220, ty: 920, label: 'Forumstreppe ↓ Kellergang (UG)' },
  { id: 'forum_UG', floor: 'UG', x: 110, y: 920, to: 'EG', tx: 1290, ty: 2215, label: 'Treppe ↑ Forum (EG)' },
];

// Aufgaben-Stationen (Mathe-Minispiele)
const STATIONS = [
  { id: 'h1', floor: 'EG', x: 1260, y: 1452, game: 'euler', name: 'Eulertour an der Tafel', room: 'Hörsaal H1' },
  { id: 'h2', floor: 'EG', x: 830, y: 1512, game: 'magic', name: 'Magisches Quadrat', room: 'Hörsaal H2' },
  { id: 'h3', floor: 'EG', x: 540, y: 1672, game: 'crt', name: 'Restklassen-Rätsel', room: 'Hörsaal H3' },
  { id: 'h4', floor: 'EG', x: 770, y: 2848, game: 'sequence', name: 'Zahlenfolge fortsetzen', room: 'Hörsaal H4' },
  { id: 'h5', floor: 'EG', x: 1050, y: 2768, game: 'coloring', name: 'Klausurplan färben', room: 'Hörsaal H5' },
  { id: 'h6', floor: 'EG', x: 1340, y: 2848, game: 'binary', name: 'Beamer binär einstellen', room: 'Hörsaal H6' },
  { id: 'plan', floor: 'EG', x: 615, y: 2112, game: 'dijkstra', name: 'Kürzester Weg (Lageplan)', room: 'Foyer West' },
  { id: 'cafe', floor: 'EG', x: 170, y: 1612, game: 'hanoi', name: 'Tortenturm von Hanoi', room: 'Café Geomatikum' },
  { id: 'mensa', floor: 'EG', x: 2828, y: 900, game: 'primes', name: 'Primzahl-Tabletts sortieren', room: 'Mensa' },
  { id: 'bib', floor: 'EG', x: 1330, y: 1100, game: 'euler', name: 'Königsberger Brücken (Katalog)', room: 'Bibliothek' },
  { id: 'skelett', floor: 'UG', x: 590, y: 458, game: 'decay', name: 'Fossil datieren', room: 'Museum (UG)' },
  { id: 'bunker', floor: 'UG', x: 1680, y: 300, game: 'mst', name: 'Notstrom verkabeln (Spannbaum)', room: 'Luftschutzraum' },
  { id: 'praep', floor: 'UG', x: 380, y: 1120, game: 'coloring', name: 'Gesteinsproben einfärben', room: 'Präparation' },
  { id: 'b203', floor: 'OG2', x: 600, y: 660, game: 'matrix', name: 'Determinante am Whiteboard', room: 'Büro 203' },
  { id: 'sem', floor: 'OG2', x: 230, y: 2680, game: 'crt', name: 'Übungsblatt korrigieren', room: 'Seminarraum 2.30' },
  { id: 'b207', floor: 'OG2', x: 600, y: 1205, game: 'euler', name: 'Haus vom Nikolaus', room: 'Büro 207', variant: 'nikolaus' },
  { id: 'kueche', floor: 'OG2', x: 1040, y: 1430, game: 'binary', name: 'Kaffeemaschine programmieren', room: 'Teeküche' },
  { id: 'server', floor: 'OG2', x: 1222, y: 1460, game: 'mst', name: 'Netzwerk verkabeln', room: 'Serverraum' },
  { id: 'druck', floor: 'OG2', x: 600, y: 1450, game: 'primes', name: 'Druckaufträge prüfen', room: 'Kopierraum' },
];
const STATION_BY_ID = Object.fromEntries(STATIONS.map(s => [s.id, s]));
const EMERGENCY = { floor: 'EG', x: 1795, y: 2395 };
const FUSEBOX = { floor: 'EG', x: 1865, y: 1952, name: 'Sicherungskasten (Pförtner)' };

// ===== Raster (Begehbarkeit / Sicht) =====
function inRect(px, py, r) { return px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h; }
for (const [fk, F] of Object.entries(FLOORS)) {
  F.key = fk; F.windows = F.windows || [];
  for (const d of F.doors) d.f = d.f || null;
  F.gw = Math.ceil(F.w / CELL); F.gh = Math.ceil(F.h / CELL);
  F.vis = new Uint8Array(F.gw * F.gh); F.walk = new Uint8Array(F.gw * F.gh); F.rid = new Int16Array(F.gw * F.gh).fill(-1);
  const walkAreas = [...F.rooms.filter(r => !r.nowalk), ...F.doors];
  const visAreas = [...F.rooms, ...F.doors, ...F.windows];
  const blocks = F.decor.filter(d => d.block);
  for (let cy = 0; cy < F.gh; cy++) for (let cx = 0; cx < F.gw; cx++) {
    const px = cx * CELL + CELL / 2, py = cy * CELL + CELL / 2;
    let v = 0; for (const r of visAreas) if (inRect(px, py, r)) { v = 1; break; }
    F.vis[cy * F.gw + cx] = v;
    for (let k = 0; k < F.rooms.length; k++) if (inRect(px, py, F.rooms[k])) { F.rid[cy * F.gw + cx] = k; break; }
    if (v) {
      let w = 0; for (const r of walkAreas) if (inRect(px, py, r)) { w = 1; break; }
      if (w) for (const r of blocks) if (inRect(px, py, r)) { w = 0; break; }
      F.walk[cy * F.gw + cx] = w;
    }
  }
  F.nc = 20; F.nw = Math.ceil(F.w / 20); F.nh = Math.ceil(F.h / 20);
  F.nav = new Uint8Array(F.nw * F.nh);
  for (let y = 0; y < F.nh; y++) for (let x = 0; x < F.nw; x++) F.nav[y * F.nw + x] = canStand(F, x * 20 + 10, y * 20 + 10, 15) ? 1 : 0;
}
function walkAt(F, x, y) { const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL); if (cx < 0 || cy < 0 || cx >= F.gw || cy >= F.gh) return false; return F.walk[cy * F.gw + cx] === 1; }
function visAt(F, x, y) { const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL); if (cx < 0 || cy < 0 || cx >= F.gw || cy >= F.gh) return false; return F.vis[cy * F.gw + cx] === 1; }
function canStand(F, x, y, r = 13) {
  if (!walkAt(F, x, y)) return false;
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; if (!walkAt(F, x + Math.cos(a) * r, y + Math.sin(a) * r)) return false; }
  return true;
}
function lineOfSight(F, ax, ay, bx, by) {
  const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d / 8);
  for (let i = 1; i < n; i++) { const t = i / n; if (!visAt(F, ax + (bx - ax) * t, ay + (by - ay) * t)) return false; }
  return true;
}
function roomAt(fk, x, y) {
  const F = FLOORS[fk]; for (const r of F.rooms) if (!r.nowalk && inRect(x, y, r)) return r.name;
  return F.name;
}
function nearestStand(F, x, y) {
  if (canStand(F, x, y)) return { x, y };
  for (let r = 10; r < 300; r += 10) for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    if (canStand(F, px, py)) return { x: px, y: py };
  }
  return { x, y };
}

// ===== Vorgerendertes Kartenbild (Boden, Wandfronten, Schatten, Möbel) =====
const WALLPAL = { klinker: '#56625c', hall: '#d6d0c2', office: '#e6e4dd', lino: '#e6e4dd', stone: '#6b7340', museum: '#3d342e', mensa: '#e2ddd0', cafe: '#e6d6bc', carpet: '#d8d4c8', tiles: '#eef0f0', kitchen: '#e9e6dc', server: '#5a5f67', concrete: '#8c8e90', bunker: '#6c705f', forum: '#d9d4c7' };
function wallColorOf(r) { return (r && (r.wall || WALLPAL[r.f])) || '#b9b8b0'; }
const FLOORPAL = {
  klinker: '#9a4b34', hall: '#8a6a4a', terrazzo: '#c9c3b6', stone: '#b4b0a8', cafe: '#c8a27a', mensa: '#b9c2b0', carpet: '#5b6f8a', forum: '#cfc6b4',
  museum: '#4a3f37', concrete: '#7a7c80', bunker: '#5d6157', office: '#9aa3ad', lino: '#a9b2a6', tiles: '#d9dde0', kitchen: '#c7cfd6',
  server: '#4b5058', gallery: '#7d8086',
};
function noise(g, r, n, colA, colB, size = 2) { for (let i = 0; i < n; i++) { g.fillStyle = Math.random() < .5 ? colA : colB; g.fillRect(r.x + Math.random() * r.w, r.y + Math.random() * r.h, size, size); } }
function paintFloor(g, r, f) {
  const base = FLOORPAL[f] || '#999';
  g.fillStyle = base; g.fillRect(r.x, r.y, r.w, r.h);
  g.save(); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip();
  const A = r.w * r.h;
  if (f === 'terrazzo' || f === 'forum') {
    noise(g, r, A / 220, 'rgba(255,255,255,.22)', 'rgba(60,50,40,.16)', 2);
    noise(g, r, A / 1600, 'rgba(150,120,90,.25)', 'rgba(90,100,110,.2)', 3);
    g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 1;
    for (let x = Math.floor(r.x / 60) * 60; x < r.x + r.w; x += 60) { g.beginPath(); g.moveTo(x, r.y); g.lineTo(x, r.y + r.h); g.stroke(); }
    for (let y = Math.floor(r.y / 60) * 60; y < r.y + r.h; y += 60) { g.beginPath(); g.moveTo(r.x, y); g.lineTo(r.x + r.w, y); g.stroke(); }
  } else if (f === 'klinker') {
    const s = 34;
    for (let x = Math.floor(r.x / s) * s; x < r.x + r.w; x += s) for (let y = Math.floor(r.y / s) * s; y < r.y + r.h; y += s) {
      g.fillStyle = `hsl(${14 + Math.random() * 6},${42 + Math.random() * 10}%,${33 + Math.random() * 6}%)`; g.fillRect(x + 1, y + 1, s - 2, s - 2);
    }
    g.fillStyle = 'rgba(60,25,15,.55)';
    for (let x = Math.floor(r.x / s) * s; x < r.x + r.w; x += s) g.fillRect(x, r.y, 1.5, r.h);
    for (let y = Math.floor(r.y / s) * s; y < r.y + r.h; y += s) g.fillRect(r.x, y, r.w, 1.5);
    noise(g, r, A / 300, 'rgba(255,220,200,.08)', 'rgba(0,0,0,.08)', 2);
  } else if (f === 'stone') {
    for (let x = Math.floor(r.x / 80) * 80; x < r.x + r.w; x += 80) for (let y = Math.floor(r.y / 80) * 80; y < r.y + r.h; y += 80) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * .07})`; g.fillRect(x + 1, y + 1, 78, 78); }
    noise(g, r, A / 400, 'rgba(255,255,255,.12)', 'rgba(0,0,0,.08)', 2);
  } else if (f === 'hall') {
    for (let y = r.y; y < r.y + r.h; y += 16) for (let x = r.x - (y / 16 % 2) * 60; x < r.x + r.w; x += 120) {
      g.fillStyle = `hsl(28,${35 + Math.random() * 10}%,${36 + Math.random() * 8}%)`; g.fillRect(x, y, 118, 15);
    }
  } else if (f === 'carpet') {
    noise(g, r, A / 30, 'rgba(255,255,255,.05)', 'rgba(0,0,0,.08)', 1);
  } else if (f === 'museum') {
    noise(g, r, A / 300, 'rgba(255,255,255,.05)', 'rgba(0,0,0,.1)', 2);
    for (let i = 0; i < 7; i++) { const gx = r.x + Math.random() * r.w, gy = r.y + Math.random() * r.h; const gr = g.createRadialGradient(gx, gy, 5, gx, gy, 160); gr.addColorStop(0, 'rgba(255,214,150,.16)'); gr.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = gr; g.fillRect(gx - 160, gy - 160, 320, 320); }
  } else if (f === 'office' || f === 'lino') {
    noise(g, r, A / 250, 'rgba(255,255,255,.09)', 'rgba(0,0,0,.06)', 2);
    if (f === 'lino') { const lg = g.createLinearGradient(r.x, 0, r.x + r.w, 0); lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(.5, 'rgba(255,255,255,.12)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = lg; g.fillRect(r.x, r.y, r.w, r.h); }
  } else if (f === 'cafe') {
    for (let x = Math.floor(r.x / 40) * 40; x < r.x + r.w; x += 40) for (let y = Math.floor(r.y / 40) * 40; y < r.y + r.h; y += 40) if (((x + y) / 40) % 2 === 0) { g.fillStyle = 'rgba(70,40,20,.12)'; g.fillRect(x, y, 40, 40); }
  } else if (f === 'mensa' || f === 'tiles' || f === 'kitchen') {
    const s = f === 'mensa' ? 50 : 24; g.strokeStyle = 'rgba(0,0,0,.09)';
    for (let x = Math.floor(r.x / s) * s; x < r.x + r.w; x += s) { g.beginPath(); g.moveTo(x, r.y); g.lineTo(x, r.y + r.h); g.stroke(); }
    for (let y = Math.floor(r.y / s) * s; y < r.y + r.h; y += s) { g.beginPath(); g.moveTo(r.x, y); g.lineTo(r.x + r.w, y); g.stroke(); }
  } else if (f === 'bunker' || f === 'concrete' || f === 'server') {
    noise(g, r, A / 300, 'rgba(0,0,0,.12)', 'rgba(255,255,255,.05)', 3);
  } else if (f === 'gallery') {
    g.fillStyle = 'rgba(0,0,0,.15)'; for (let i = 0; i < Math.max(r.w, r.h); i += 26) { if (r.w > r.h) g.fillRect(r.x + i, r.y, 2, r.h); else g.fillRect(r.x, r.y + i, r.w, 2); }
    g.strokeStyle = '#3c3f44'; g.lineWidth = 3; g.beginPath();
    if (r.w > r.h) { g.moveTo(r.x, r.y + 3); g.lineTo(r.x + r.w, r.y + 3); g.moveTo(r.x, r.y + r.h - 3); g.lineTo(r.x + r.w, r.y + r.h - 3); } else { g.moveTo(r.x + 3, r.y); g.lineTo(r.x + 3, r.y + r.h); g.moveTo(r.x + r.w - 3, r.y); g.lineTo(r.x + r.w - 3, r.y + r.h); }
    g.stroke();
  }
  // Deckenleuchten als Lichtflecken
  if (['terrazzo', 'klinker', 'lino', 'office', 'stone', 'forum', 'mensa', 'carpet', 'cafe', 'kitchen'].includes(f)) {
    const step = 160;
    for (let x = r.x + step / 2; x < r.x + r.w; x += step) for (let y = r.y + step / 2; y < r.y + r.h; y += step) {
      const gr = g.createRadialGradient(x, y, 4, x, y, 90); gr.addColorStop(0, 'rgba(255,250,235,.16)'); gr.addColorStop(1, 'rgba(255,250,235,0)'); g.fillStyle = gr; g.fillRect(x - 90, y - 90, 180, 180);
    }
  }
  g.restore();
}
function renderFloor(fk) {
  const F = FLOORS[fk];
  const c = document.createElement('canvas'); c.width = F.w; c.height = F.h;
  const g = c.getContext('2d');
  // Außen
  g.fillStyle = F.ground || F.bg; g.fillRect(0, 0, F.w, F.h);
  if (fk === 'EG') { noise(g, { x: 0, y: 0, w: F.w, h: F.h }, F.w * F.h / 500, 'rgba(255,255,255,.04)', 'rgba(0,0,0,.08)', 3); }
  if (fk === 'OG2') { for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,${200 + Math.random() * 55},150,${Math.random() * .5})`; g.fillRect(Math.random() * F.w, Math.random() * F.h, 2, 2); } }
  // Wandmasse (Sichtbeton)
  const wm = document.createElement('canvas'); wm.width = F.gw; wm.height = F.gh; const wg = wm.getContext('2d'); const id = wg.createImageData(F.gw, F.gh);
  for (let cy = 0; cy < F.gh; cy++) for (let cx = 0; cx < F.gw; cx++) {
    let near = false; if (!F.vis[cy * F.gw + cx]) for (let dy = -4; dy <= 4 && !near; dy++) for (let dx = -4; dx <= 4; dx++) { const nx = cx + dx, ny = cy + dy; if (nx >= 0 && ny >= 0 && nx < F.gw && ny < F.gh && F.vis[ny * F.gw + nx]) { near = true; break; } }
    const i = (cy * F.gw + cx) * 4; if (near) { id.data[i] = 64; id.data[i + 1] = 66; id.data[i + 2] = 70; id.data[i + 3] = 255; }
  }
  wg.putImageData(id, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(wm, 0, 0, F.gw * CELL, F.gh * CELL); g.imageSmoothingEnabled = true;
  g.fillStyle = 'rgb(64,66,70)'; for (const r of F.solids || []) g.fillRect(r.x, r.y, r.w, r.h);
  for (const r of F.rooms) paintFloor(g, r, r.f);
  for (const d of F.doors) {
    const host = F.rooms.find(r => !r.nowalk && (inRect(d.x - 2, d.y + d.h / 2, r) || inRect(d.x + d.w + 2, d.y + d.h / 2, r) || inRect(d.x + d.w / 2, d.y - 2, r) || inRect(d.x + d.w / 2, d.y + d.h + 2, r)));
    paintFloor(g, d, host ? host.f : 'terrazzo');
    g.fillStyle = 'rgba(0,0,0,.18)'; if (d.w > d.h) { g.fillRect(d.x, d.y + d.h / 2 - 1, d.w, 2); } else g.fillRect(d.x + d.w / 2 - 1, d.y, 2, d.h);
  }
  // Umgebungsverdeckung: weicher Schatten der Wände auf dem Boden
  try {
    const sh = document.createElement('canvas'); sh.width = F.w; sh.height = F.h; const sg = sh.getContext('2d');
    sg.filter = 'blur(9px)'; sg.globalAlpha = 0.55;
    const inv = document.createElement('canvas'); inv.width = F.gw; inv.height = F.gh; const ig = inv.getContext('2d'); const iid = ig.createImageData(F.gw, F.gh);
    for (let i = 0; i < F.gw * F.gh; i++) { if (!F.vis[i]) { iid.data[i * 4 + 3] = 255; } }
    ig.putImageData(iid, 0, 0); sg.imageSmoothingEnabled = false; sg.drawImage(inv, 0, 0, F.gw * CELL, F.gh * CELL);
    // nur auf Bodenflächen anwenden
    const mask = document.createElement('canvas'); mask.width = F.w; mask.height = F.h; const mg = mask.getContext('2d');
    mg.drawImage(sh, 0, 0); mg.globalCompositeOperation = 'destination-out'; mg.imageSmoothingEnabled = false; mg.drawImage(inv, 0, 0, F.gw * CELL, F.gh * CELL);
    g.drawImage(mask, 0, 0);
  } catch (e) { }
  // Wandfronten: die zur Kamera (Süden) gewandte Seite der Wände
  for (let cx = 0; cx < F.gw; cx++) for (let cy = 1; cy < F.gh; cy++) {
    if (!F.vis[cy * F.gw + cx] || F.vis[(cy - 1) * F.gw + cx]) continue;
    let k = 0; while (k < 3 && cy - 1 - k >= 0 && !F.vis[(cy - 1 - k) * F.gw + cx]) k++;
    const hgt = k * CELL, y0 = cy * CELL - hgt;
    const room = F.rooms[F.rid[cy * F.gw + cx]] || F.rooms[F.rid[(cy + 1) * F.gw + cx]];
    const wcol = wallColorOf(room);
    const lg = g.createLinearGradient(0, y0, 0, cy * CELL); lg.addColorStop(0, U.shade(wcol, 0.12)); lg.addColorStop(.8, wcol); lg.addColorStop(1, U.shade(wcol, -0.35));
    g.fillStyle = lg; g.fillRect(cx * CELL, y0, CELL, hgt);
    if (room && room.f === 'klinker' && !room.wall) { g.fillStyle = 'rgba(0,0,0,.28)'; for (let i = 0; i < CELL; i += 5) g.fillRect(cx * CELL + i, y0, 2, hgt); }
  }
  // Fenster
  for (const w of F.windows) {
    g.fillStyle = 'rgba(150,205,235,.85)'; g.fillRect(w.x, w.y, w.w, w.h);
    g.fillStyle = '#4b5660'; const long = Math.max(w.w, w.h);
    for (let i = 0; i < long; i += 52) { if (w.w > w.h) g.fillRect(w.x + i, w.y, 3, w.h); else g.fillRect(w.x, w.y + i, w.w, 3); }
  }
  // Raumnamen
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const r of F.rooms) {
    if (r.nowalk || ['lobbyW2', 'windN', 'windS', 'windW', 'nordende', 'suedende'].includes(r.id)) continue;
    const vert = r.h > r.w * 2.2 && r.w < 200;
    g.save(); g.translate(r.x + r.w / 2, r.f === 'hall' ? (r.y + r.h / 2) : r.y + r.h / 2); if (vert) g.rotate(-Math.PI / 2);
    const fs = Math.max(11, Math.min(24, (vert ? r.h : r.w) / 14));
    g.font = `800 ${fs}px system-ui, sans-serif`; g.fillStyle = ['museum', 'bunker', 'server', 'carpet'].includes(r.f) ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.16)';
    if (r.f !== 'hall' && r.f !== 'office') g.fillText(r.name.toUpperCase(), 0, 0);
    g.restore();
  }
  for (const d of F.decor) drawDecor(g, d);
  for (const v of F.vents) drawVent(g, v.x, v.y);
  return c;
}
function drawVent(g, x, y) {
  g.fillStyle = '#2b2e33'; g.fillRect(x - 18, y - 12, 36, 24);
  g.strokeStyle = '#7a8088'; g.lineWidth = 2; g.strokeRect(x - 18, y - 12, 36, 24);
  g.beginPath(); for (let i = -12; i <= 12; i += 6) { g.moveTo(x + i, y - 9); g.lineTo(x + i, y + 9); } g.stroke();
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }
function shadowOn(g, b = 10, oy = 5) { g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = b; g.shadowOffsetY = oy; }
function shadowOff(g) { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0; }
function drawDecor(g, d) {
  const { x, y, w, h } = d;
  g.save();
  switch (d.t) {
    case 'seats': {
      // Klappsitze einer ansteigenden Reihe; höhere Reihen etwas heller
      const lift = Math.min(0.25, (d.tier || 1) * 0.03);
      shadowOn(g, 6, 3);
      g.fillStyle = U.shade('#5a3d28', lift); rr(g, x, d.flip ? y : y + 12, w, 12, 2); g.fill(); // Pultbrett
      shadowOff(g);
      g.fillStyle = U.shade('#2f4772', lift);
      for (let sx = x + 3; sx + 15 <= x + w; sx += 19) { rr(g, sx, d.flip ? y + 13 : y, 15, 11, 3); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x, d.flip ? y : y + 12, w, 2);
      break;
    }
    case 'board': {
      shadowOn(g, 6, 2);
      g.fillStyle = '#1f4434'; if (d.vert) g.fillRect(x, y, w + 4, h); else g.fillRect(x, y, w, h + 6);
      shadowOff(g); g.strokeStyle = '#a89a78'; g.lineWidth = 3; if (d.vert) g.strokeRect(x, y, w + 4, h); else g.strokeRect(x, y, w, h + 6);
      if (d.txt) { g.fillStyle = 'rgba(255,255,255,.9)'; g.font = 'italic 14px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d.txt, x + w / 2, y + (h + 6) / 2 + 1); }
      break;
    }
    case 'pult': shadowOn(g); g.fillStyle = '#6b5136'; rr(g, x, y, w, h, 4); g.fill(); shadowOff(g); g.fillStyle = '#2a2a2a'; g.fillRect(x + w / 2 - 16, y + 5, 32, 18); g.fillStyle = '#7fb6ff'; g.fillRect(x + w / 2 - 13, y + 8, 26, 12); break;
    case 'pillar': shadowOn(g, 8, 4); g.fillStyle = '#7d8187'; g.fillRect(x, y, w, h); shadowOff(g); g.fillStyle = '#9ba0a6'; g.fillRect(x, y, w, 6); g.strokeStyle = '#4a4e53'; g.lineWidth = 2; g.strokeRect(x, y, w, h); break;
    case 'emergency': {
      shadowOn(g, 12, 6);
      g.fillStyle = '#5c4838'; g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); g.fill(); shadowOff(g);
      g.fillStyle = '#7d6550'; g.beginPath(); g.ellipse(x + w / 2, y + h / 2 - 3, w / 2 - 6, h / 2 - 6, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#b71c1c'; g.beginPath(); g.arc(x + w / 2, y + h / 2 - 4, 16, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ef5350'; g.beginPath(); g.arc(x + w / 2, y + h / 2 - 6, 12, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(x + w / 2 - 4, y + h / 2 - 10, 4, 0, Math.PI * 2); g.fill();
      break;
    }
    case 'pfoertner': {
      shadowOn(g, 12, 6); g.fillStyle = '#6d727b'; rr(g, x, y, w, h, 6); g.fill(); shadowOff(g);
      g.fillStyle = 'rgba(170,215,235,.9)'; g.fillRect(x + 8, y + 8, w - 16, 26); g.fillStyle = '#e8e2d2'; g.fillRect(x + 10, y + 40, w - 20, h - 52);
      g.fillStyle = '#333'; g.font = 'bold 13px system-ui'; g.textAlign = 'center'; g.fillText('PFÖRTNER', x + w / 2, y + h - 18);
      g.fillStyle = '#e0a800'; g.fillRect(x + w / 2 - 20, y - 8, 40, 12); g.fillStyle = '#222'; g.font = 'bold 9px system-ui'; g.fillText('⚡', x + w / 2, y + 1);
      break;
    }
    case 'bench': shadowOn(g, 6, 3); g.fillStyle = '#6b5640'; rr(g, x, y, w, h, 5); g.fill(); shadowOff(g); g.fillStyle = '#8b7155'; for (let i = x + 4; i < x + w - 4; i += 14) g.fillRect(i, y + 4, 10, h - 8); break;
    case 'plan': g.fillStyle = '#1f5fa8'; g.fillRect(x, y - 6, w, h + 6); g.fillStyle = '#fff'; g.font = 'bold 10px system-ui'; g.textAlign = 'center'; g.fillText('LAGEPLAN', x + w / 2, y + 2); break;
    case 'poster': shadowOn(g, 6, 3); g.fillStyle = '#f4efe2'; g.fillRect(x, y, w, h); shadowOff(g); g.fillStyle = '#c0392b'; g.fillRect(x, y, w, 4); g.fillStyle = '#333'; g.font = 'bold 10px system-ui'; g.textAlign = 'center'; g.fillText(d.txt || '', x + w / 2, y + 13); break;
    case 'plant': shadowOn(g, 8, 4); g.fillStyle = '#7a5434'; g.beginPath(); g.arc(x + w / 2, y + h / 2, w / 2 - 4, 0, 7); g.fill(); shadowOff(g); for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#2f8f46' : '#3fa857'; g.beginPath(); g.arc(x + w / 2 + Math.cos(i) * w * .25, y + h / 2 + Math.sin(i) * h * .25, w * .26, 0, 7); g.fill(); } break;
    case 'mat': g.fillStyle = '#3a3a3a'; g.fillRect(x, y, w, h); g.strokeStyle = '#555'; for (let i = x + 6; i < x + w; i += 8) { g.beginPath(); g.moveTo(i, y + 4); g.lineTo(i, y + h - 4); g.stroke(); } break;
    case 'glassdoor': g.fillStyle = 'rgba(160,215,240,.9)'; g.fillRect(x, y, w, h); g.fillStyle = '#555'; if (d.vert) g.fillRect(x, y + h / 2 - 1, w, 2); else g.fillRect(x + w / 2 - 1, y, 2, h); break;
    case 'liftdoor': {
      g.fillStyle = d.closed ? '#6e737a' : '#a9b0b8'; g.fillRect(x, y, w, h); g.strokeStyle = '#3b3f45'; g.lineWidth = 2; g.strokeRect(x, y, w, h);
      g.beginPath(); if (d.vert) { g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); } else { g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); } g.stroke();
      g.fillStyle = d.closed ? '#999' : '#ffcf33'; g.font = 'bold 11px system-ui'; g.textAlign = 'center';
      if (d.vert) { g.save(); const right = x > 900 || (x > 1600); g.translate(right ? x - 24 : x + w + 24, y + h / 2); g.fillText(d.txt, 0, 4); g.restore(); } else g.fillText(d.txt, x + w / 2, y + h + 15);
      break;
    }
    case 'sign': g.fillStyle = 'rgba(0,0,0,.5)'; g.font = '12px system-ui'; g.textAlign = 'left'; g.fillText(d.txt, x, y); break;
    case 'counter': {
      shadowOn(g, 8, 4); g.fillStyle = '#5e4b3a'; rr(g, x, y, w, h, 4); g.fill(); shadowOff(g); g.fillStyle = '#ddd0b6'; g.fillRect(x + 4, y + 4, w - 8, h - 8);
      if (d.txt) { g.save(); g.fillStyle = '#5e4b3a'; g.font = 'bold 11px system-ui'; g.textAlign = 'center'; g.translate(x + w / 2, y + h / 2); if (h > w) g.rotate(-Math.PI / 2); g.fillText(d.txt, 0, 4); g.restore(); }
      break;
    }
    case 'table': shadowOn(g, 8, 4); g.fillStyle = '#ece2cd'; if (d.round) { g.beginPath(); g.arc(x + w / 2, y + h / 2, w / 2, 0, 7); g.fill(); } else { rr(g, x, y, w, h, 6); g.fill(); } shadowOff(g); g.strokeStyle = '#9a876a'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#6b8fb5'; if (d.round) for (let i = 0; i < 3; i++) { const a = i * 2.1; g.beginPath(); g.arc(x + w / 2 + Math.cos(a) * (w / 2 + 9), y + h / 2 + Math.sin(a) * (h / 2 + 9), 7, 0, 7); g.fill(); } break;
    case 'readtable': shadowOn(g, 8, 4); g.fillStyle = '#b08a5e'; rr(g, x, y, w, h, 4); g.fill(); shadowOff(g); g.fillStyle = '#f0e6cf'; for (let i = 0; i < 4; i++) g.fillRect(x + 12 + i * 48, y + 10, 26, 16); g.fillStyle = '#ffe9a6'; g.beginPath(); g.arc(x + w - 14, y + h - 14, 7, 0, 7); g.fill(); break;
    case 'longtable': shadowOn(g, 8, 4); g.fillStyle = '#e1dacb'; rr(g, x, y, w, h, 4); g.fill(); shadowOff(g); g.strokeStyle = '#7a7466'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#c0392b'; for (let i = x + 10; i < x + w - 10; i += 30) { g.fillRect(i, y - 9, 18, 7); g.fillRect(i, y + h + 2, 18, 7); } g.fillStyle = '#fff'; for (let i = x + 18; i < x + w - 18; i += 60) { g.beginPath(); g.arc(i, y + h / 2, 6, 0, 7); g.fill(); } break;
    case 'vitrine': {
      shadowOn(g, 10, 5); g.fillStyle = '#2d2620'; g.fillRect(x, y, w, h); shadowOff(g); g.fillStyle = 'rgba(170,225,255,.35)'; g.fillRect(x + 4, y + 4, w - 8, h - 8);
      g.fillStyle = '#e0a73a'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x + 12 + (i * 37) % Math.max(10, w - 20), y + 14 + (i * 29) % Math.max(10, h - 24), 5, 0, 7); g.fill(); }
      if (d.txt) { g.fillStyle = '#e8d8b8'; g.font = '11px system-ui'; g.textAlign = 'center'; g.fillText(d.txt, x + w / 2, y + h + 14); }
      break;
    }
    case 'stairs': {
      shadowOn(g, 8, 4); g.fillStyle = '#5d6066'; g.fillRect(x, y, w, h); shadowOff(g);
      const n = Math.floor(h / 14);
      for (let i = 0; i < n; i++) { const t = d.down ? i / n : 1 - i / n; g.fillStyle = `rgb(${110 + t * 70},${112 + t * 70},${118 + t * 70})`; g.fillRect(x + 3, y + i * 14, w - 6, 12); }
      g.fillStyle = '#30343a'; g.fillRect(x, y, 4, h); g.fillRect(x + w - 4, y, 4, h);
      g.fillStyle = '#ffcf33'; g.font = 'bold 15px system-ui'; g.textAlign = 'center'; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 3; g.strokeText(d.txt, x + w / 2, y + h / 2 + 5); g.fillText(d.txt, x + w / 2, y + h / 2 + 5);
      break;
    }
    case 'firestairs': g.fillStyle = '#6b5f5f'; g.fillRect(x, y, w, h); for (let i = 0; i < h; i += 14) { g.fillStyle = i % 28 ? '#7f7272' : '#8f8282'; g.fillRect(x + 6, y + i, w / 2 - 10, 12); g.fillRect(x + w / 2 + 4, y + i, w / 2 - 10, 12); } g.fillStyle = '#e74c3c'; g.font = 'bold 12px system-ui'; g.textAlign = 'center'; g.fillText(d.txt, x + w / 2, y + h / 2); break;
    case 'footprints': g.fillStyle = 'rgba(30,20,10,.5)'; for (let i = 0; i < 6; i++) { const fx = x + i * 26, fy = y + (i % 2) * 22 + 14; g.beginPath(); g.arc(fx, fy, 6, 0, 7); g.fill(); } break;
    case 'skeleton': {
      shadowOn(g, 14, 6); g.fillStyle = '#3a312a'; rr(g, x, y, w, h, 10); g.fill(); shadowOff(g); g.strokeStyle = '#6b5a48'; g.lineWidth = 3; g.stroke();
      drawSkeletonBig(g, x + w / 2, y + h / 2 + 10);
      g.fillStyle = '#e8d8b8'; g.font = '12px system-ui'; g.textAlign = 'center'; g.fillText('Saurierskelett (Abguss)', x + w / 2, y + h + 16);
      break;
    }
    case 'ammonites': g.fillStyle = '#6b5a48'; g.fillRect(x, y, w, h); g.strokeStyle = '#e0cfae'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); for (let a = 0; a < 12; a += .3) { const r = a * .6; g.lineTo(x + 20 + i * 40 + Math.cos(a) * r, y + 8 + Math.sin(a) * r * .6); } g.stroke(); } break;
    case 'rock': shadowOn(g, 12, 6); g.fillStyle = '#7d7468'; g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, .2, 0, 7); g.fill(); shadowOff(g); g.fillStyle = '#958b7d'; g.beginPath(); g.ellipse(x + w / 2 - 10, y + h / 2 - 10, w / 3, h / 4, .2, 0, 7); g.fill(); g.fillStyle = '#e8d8b8'; g.font = '11px system-ui'; g.textAlign = 'center'; g.fillText(d.txt, x + w / 2, y + h + 14); break;
    case 'shelf': {
      shadowOn(g, 8, 4); g.fillStyle = '#4b4336'; g.fillRect(x, y, w, h); shadowOff(g);
      const cols = ['#b03a2e', '#2e86c1', '#d4ac0d', '#28b463', '#884ea0', '#ca6f1e', '#ecf0f1'];
      let k = Math.floor(x * 3 + y * 7);
      if (d.horiz || w > h) for (let i = x + 3; i < x + w - 3; i += 6) { k = (k * 1103515245 + 12345) & 0x7fffffff; g.fillStyle = cols[k % cols.length]; g.fillRect(i, y + 3, 5, h - 6); }
      else for (let i = y + 3; i < y + h - 3; i += 6) { k = (k * 1103515245 + 12345) & 0x7fffffff; g.fillStyle = cols[k % cols.length]; g.fillRect(x + 3, i, w - 6, 5); }
      break;
    }
    case 'bunkerdoor': g.fillStyle = '#6e7a5a'; g.fillRect(x, y, w, h); g.fillStyle = '#c33'; g.fillRect(x + w / 2 - 4, y, 8, h); break;
    case 'workbench': shadowOn(g); g.fillStyle = '#6b5a48'; g.fillRect(x, y, w, h); shadowOff(g); g.fillStyle = '#ddd0b8'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + 30 + i * 50, y + h / 2, 7, 0, 7); g.fill(); } break;
    case 'boiler': shadowOn(g); g.fillStyle = '#7c7f86'; g.beginPath(); g.arc(x + w / 2, y + h / 2, w / 2, 0, 7); g.fill(); shadowOff(g); g.strokeStyle = '#3b3f45'; g.lineWidth = 3; g.stroke(); break;
    case 'doorsign': g.fillStyle = '#f2f2f2'; g.fillRect(x - 13, y - 7, 26, 12); g.fillStyle = '#333'; g.font = 'bold 8px system-ui'; g.textAlign = 'center'; g.fillText(d.txt.slice(0, 5), x, y + 2); break;
    case 'desk': {
      shadowOn(g, 8, 4); g.fillStyle = '#cdbd9c'; rr(g, x, y, w, h, 3); g.fill(); shadowOff(g);
      g.fillStyle = '#222'; g.fillRect(x + 30, y + 6, 32, 16); g.fillStyle = '#4fa3e0'; g.fillRect(x + 32, y + 8, 28, 11);
      g.fillStyle = '#fff'; g.fillRect(x + 8, y + 22, 16, 12); g.fillStyle = '#333'; g.beginPath(); g.arc(x + 46, y + h + 12, 11, 0, 7); g.fill();
      break;
    }
    case 'printer': shadowOn(g); g.fillStyle = '#d6d8dc'; rr(g, x, y, w, h, 4); g.fill(); shadowOff(g); g.fillStyle = '#555'; g.fillRect(x + 8, y + 8, w - 16, 10); g.fillStyle = '#3c3'; g.fillRect(x + w - 14, y + h - 12, 5, 5); break;
    case 'rack': shadowOn(g); g.fillStyle = '#23262b'; g.fillRect(x, y, w, h); shadowOff(g); for (let i = y + 6; i < y + h; i += 12) { g.fillStyle = (i / 12) % 3 ? '#3cff7a' : '#2a90ff'; g.fillRect(x + 6, i, 4, 3); g.fillStyle = '#3a3e45'; g.fillRect(x + 14, i, w - 20, 6); } break;
    case 'hsign': {
      if (d.band) { g.fillStyle = '#7d8187'; g.fillRect(x, y, w, h); g.fillStyle = '#fff'; g.font = 'bold 11px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d.txt, x + w / 2, y + h / 2 + 1); break; }
      g.fillStyle = '#f4f4f0'; g.fillRect(x, y, w, h); g.fillStyle = '#111'; g.font = `900 ${Math.round(h * .78)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d.txt, x + w / 2, y + h / 2 + 1);
      g.fillStyle = '#111'; g.fillRect(x, y + h - 3, w, 1);
      break;
    }
    case 'balustrade': {
      g.shadowColor = 'rgba(40,230,220,.9)'; g.shadowBlur = 18; g.fillStyle = 'rgba(70,215,215,.85)'; g.fillRect(x, y, w, h); shadowOff(g);
      g.fillStyle = 'rgba(180,250,250,.9)'; if (w > h) g.fillRect(x, y + 1, w, 2); else g.fillRect(x + 1, y, 2, h);
      break;
    }
    case 'doorleaf': g.fillStyle = '#5f6f7d'; g.fillRect(x, y, w, h); g.fillStyle = '#c9ced3'; g.fillRect(x + (w > h ? w - 8 : 1), y + (w > h ? 1 : h - 10), 3, 4); break;
    case 'sofa': shadowOn(g, 8, 4); g.fillStyle = '#2d4ea8'; rr(g, x, y, w, h, 8); g.fill(); shadowOff(g); g.fillStyle = '#3d63c9'; if (w > h) { g.fillRect(x + 6, y + 10, w / 2 - 9, h - 14); g.fillRect(x + w / 2 + 3, y + 10, w / 2 - 9, h - 14); } else { g.fillRect(x + 10, y + 6, w - 14, h / 2 - 9); g.fillRect(x + 10, y + h / 2 + 3, w - 14, h / 2 - 9); } break;
    case 'wc': g.fillStyle = '#eef1f3'; for (let i = 0; i < 3; i++) { g.fillRect(x + i * (w / 3) + 6, y, w / 3 - 12, h); } g.fillStyle = '#8aa'; g.font = 'bold 11px system-ui'; g.textAlign = 'center'; g.fillText('WC', x + w / 2, y + h + 16); break;
  }
  g.restore();
}
function drawSkeletonBig(g, cx, cy) {
  g.strokeStyle = '#efe3c8'; g.fillStyle = '#efe3c8'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx - 160, cy + 10); g.quadraticCurveTo(cx - 60, cy - 40, cx + 70, cy - 40); g.stroke();
  for (let i = 0; i < 7; i++) { const rx = cx - 20 + i * 12; g.beginPath(); g.moveTo(rx, cy - 42); g.quadraticCurveTo(rx + 6, cy - 10, rx, cy + 5); g.stroke(); }
  g.beginPath(); g.ellipse(cx + 100, cy - 52, 32, 20, -.2, 0, 7); g.fill(); g.fillStyle = '#3a312a'; g.beginPath(); g.arc(cx + 108, cy - 58, 5, 0, 7); g.fill();
  g.beginPath(); g.moveTo(cx - 10, cy); g.lineTo(cx - 20, cy + 50); g.moveTo(cx + 40, cy - 10); g.lineTo(cx + 50, cy + 50); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.moveTo(cx + 70, cy - 30); g.lineTo(cx + 80, cy - 14); g.stroke();
}
