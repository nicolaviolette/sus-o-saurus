// ===== Mathe-Minispiele (Aufgaben der Crew-Dinos) =====
// Jede Aufgabe: create(el, diff, done, variant)  diff: 0 leicht, 1 mittel, 2 schwer
const SVGNS = 'http://www.w3.org/2000/svg';
function sv(tag, attrs, parent) { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function h(tag, attrs = {}, parent, html) { const e = document.createElement(tag); for (const k in attrs) { if (k === 'cls') e.className = attrs[k]; else if (k.startsWith('on')) e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }
function status(el) { const s = h('div', { cls: 'mg-status' }, el); return (txt, cls = '') => { s.textContent = txt; s.className = 'mg-status ' + cls; }; }
function shake(e) { e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); }

function randPoints(n, W, H, minD, pad = 34) {
  for (let tries = 0; tries < 200; tries++) {
    const p = [];
    for (let k = 0; k < 3000 && p.length < n; k++) {
      const q = { x: U.rand(pad, W - pad), y: U.rand(pad, H - pad) };
      if (p.every(o => U.dist(o.x, o.y, q.x, q.y) >= minD)) p.push(q);
    }
    if (p.length === n) return p;
  }
  return Array.from({ length: n }, (_, i) => ({ x: W / 2 + Math.cos(i / n * 6.283) * 130, y: H / 2 + Math.sin(i / n * 6.283) * 120 }));
}
function greedyPlanar(P) {
  const pairs = [];
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) pairs.push([i, j, U.dist(P[i].x, P[i].y, P[j].x, P[j].y)]);
  pairs.sort((a, b) => a[2] - b[2]);
  const E = [];
  for (const [i, j] of pairs) {
    if (E.some(([a, b]) => U.segCross(P[i], P[j], P[a], P[b]))) continue;
    // keine Kante, die fast durch einen dritten Knoten geht
    let near = false;
    for (let k = 0; k < P.length; k++) if (k !== i && k !== j) {
      const ax = P[j].x - P[i].x, ay = P[j].y - P[i].y, t = ((P[k].x - P[i].x) * ax + (P[k].y - P[i].y) * ay) / (ax * ax + ay * ay);
      if (t > 0 && t < 1 && U.dist(P[i].x + ax * t, P[i].y + ay * t, P[k].x, P[k].y) < 22) near = true;
    }
    if (!near) E.push([i, j]);
  }
  return E;
}
function isConnected(n, E) {
  const adj = Array.from({ length: n }, () => []); E.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
  const seen = new Set([0]), st = [0]; while (st.length) { const v = st.pop(); for (const w of adj[v]) if (!seen.has(w)) { seen.add(w); st.push(w); } }
  return seen.size === n;
}
function graphView(el, P, E, opt = {}) {
  const W = opt.W || 440, H = opt.H || 330;
  const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'mg-svg' }, el);
  const eg = sv('g', {}, svg), lg = sv('g', {}, svg), ng = sv('g', {}, svg);
  const edges = E.map(([a, b], i) => {
    const hit = sv('line', { x1: P[a].x, y1: P[a].y, x2: P[b].x, y2: P[b].y, class: 'edge-hit' }, eg);
    const ln = sv('line', { x1: P[a].x, y1: P[a].y, x2: P[b].x, y2: P[b].y, class: 'edge' }, eg);
    let lab = null;
    if (opt.weights) {
      const mx = (P[a].x + P[b].x) / 2, my = (P[a].y + P[b].y) / 2;
      sv('circle', { cx: mx, cy: my, r: 11, class: 'wbg' }, lg);
      lab = sv('text', { x: mx, y: my + 4, class: 'wtxt' }, lg); lab.textContent = opt.weights[i];
    }
    return { a, b, ln, hit, lab };
  });
  const nodes = P.map((p, i) => {
    const gN = sv('g', { class: 'node', transform: `translate(${p.x},${p.y})` }, ng);
    const c = sv('circle', { r: opt.r || 15 }, gN);
    const t = sv('text', { y: 5 }, gN); t.textContent = opt.labels ? opt.labels[i] : '';
    return { g: gN, c, t };
  });
  return { svg, edges, nodes };
}

const MINIGAMES = {
  // ---------- Eulertour / Eulerweg ----------
  euler: {
    title: 'Eulerweg finden',
    create(el, diff, done, variant) {
      let P, E;
      if (variant === 'nikolaus' && diff < 2) {
        P = [{ x: 140, y: 290 }, { x: 300, y: 290 }, { x: 300, y: 150 }, { x: 140, y: 150 }, { x: 220, y: 50 }];
        E = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3], [3, 4], [4, 2]];
        h('p', { cls: 'mg-info' }, el, '„Das ist das Haus vom Ni-ko-laus“ – zeichne es in einem Zug! Klicke die Ecken nacheinander an, jede Linie genau einmal.');
      } else {
        const n = [6, 8, 10][diff], target = [7, 11, 16][diff];
        for (let tries = 0; tries < 400; tries++) {
          P = randPoints(n, 440, 330, 80); const G = greedyPlanar(P);
          const key = (a, b) => a < b ? a + '-' + b : b + '-' + a;
          const used = new Set(); let cur = U.randi(0, n - 1); const trail = [];
          for (let s = 0; s < target; s++) {
            const opts = G.filter(([a, b]) => (a === cur || b === cur) && !used.has(key(a, b)));
            if (!opts.length) break;
            const [a, b] = U.pick(opts); used.add(key(a, b)); trail.push([a, b]); cur = a === cur ? b : a;
          }
          if (trail.length < target - (tries > 200 ? 2 : 0)) continue;
          const usedNodes = [...new Set(trail.flat())];
          if (usedNodes.length < n - 1) continue;
          const remap = Object.fromEntries(usedNodes.map((v, i) => [v, i]));
          P = usedNodes.map(v => P[v]); E = trail.map(([a, b]) => [remap[a], remap[b]]);
          break;
        }
        if (!E) { // Rückfall: Haus vom Nikolaus
          P = [{ x: 140, y: 290 }, { x: 300, y: 290 }, { x: 300, y: 150 }, { x: 140, y: 150 }, { x: 220, y: 50 }];
          E = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3], [3, 4], [4, 2]];
        }
        h('p', { cls: 'mg-info' }, el, 'Benutze jede Kante <b>genau einmal</b> in einem Zug. Klicke Knoten nacheinander an.' + (diff < 2 ? ' Tipp: Knoten mit ungeradem Grad (markiert) sind Start oder Ziel.' : ''));
      }
      const deg = P.map((_, i) => E.filter(e => e.includes(i)).length);
      const view = graphView(el, P, E, { labels: P.map((_, i) => String.fromCharCode(65 + i)) });
      if (diff < 2 || variant === 'nikolaus') view.nodes.forEach((nd, i) => { if (deg[i] % 2) nd.c.classList.add('odd'); });
      const st = status(el);
      let cur = null, used = new Set(), count = 0;
      const reset = () => { cur = null; used.clear(); count = 0; view.edges.forEach(e => e.ln.classList.remove('used')); view.nodes.forEach(n => n.c.classList.remove('cur')); st(`0 / ${E.length} Kanten`); };
      view.nodes.forEach((nd, i) => nd.g.addEventListener('pointerdown', () => {
        if (cur === null) { cur = i; nd.c.classList.add('cur'); st(`Start bei ${String.fromCharCode(65 + i)} · 0 / ${E.length}`); return; }
        const ei = E.findIndex(([a, b], k) => !used.has(k) && ((a === cur && b === i) || (b === cur && a === i)));
        if (ei < 0) { shake(nd.g); st('Da führt keine freie Kante hin!', 'bad'); return; }
        used.add(ei); count++; view.edges[ei].ln.classList.add('used');
        view.nodes[cur].c.classList.remove('cur'); cur = i; nd.c.classList.add('cur');
        if (count === E.length) { st('Eulerweg gefunden! 🎉', 'good'); done(); }
        else {
          const free = E.some(([a, b], k) => !used.has(k) && (a === cur || b === cur));
          st(free ? `${count} / ${E.length} Kanten` : `Sackgasse – ${E.length - count} Kanten übrig. Neu starten!`, free ? '' : 'bad');
        }
      }));
      h('button', { cls: 'mg-btn', onclick: reset }, el, '↺ Neu starten');
      reset();
    },
  },

  // ---------- Graphenfärbung ----------
  coloring: {
    title: 'Graph färben',
    create(el, diff, done) {
      const n = [6, 8, 11][diff], k = 3;
      let P, E, cls;
      for (let t = 0; t < 200; t++) {
        P = randPoints(n, 440, 330, 80); const G = greedyPlanar(P);
        cls = P.map(() => U.randi(0, k - 1));
        E = G.filter(([a, b]) => cls[a] !== cls[b]);
        if (diff === 0) E = E.filter(() => Math.random() < .75);
        if (E.length >= n && isConnected(n, E)) break;
      }
      const palette = ['#e2413b', '#2f6fe0', '#f2d33b'];
      h('p', { cls: 'mg-info' }, el, `Jeder Knoten ist eine Klausur, jede Kante heißt „gleiche Studis“. Färbe mit <b>${k} Farben</b> (Termine), sodass verbundene Knoten verschiedene Farben haben. Klick = Farbe wechseln.`);
      const view = graphView(el, P, E, {});
      const col = P.map(() => -1); const st = status(el);
      const check = () => {
        let bad = 0;
        view.edges.forEach(e => { const c = col[e.a] >= 0 && col[e.a] === col[e.b]; e.ln.classList.toggle('conflict', c); if (c) bad++; });
        const filled = col.filter(c => c >= 0).length;
        if (filled === n && !bad) { st('Konfliktfrei gefärbt! 🎉', 'good'); done(); }
        else st(`${filled}/${n} gefärbt · ${bad} Konflikte`, bad ? 'bad' : '');
      };
      view.nodes.forEach((nd, i) => nd.g.addEventListener('pointerdown', () => { col[i] = (col[i] + 1) % k; nd.c.style.fill = palette[col[i]]; check(); }));
      check();
    },
  },

  // ---------- Primzahlen ----------
  primes: {
    title: 'Primzahlen aussortieren',
    create(el, diff, done) {
      let nums;
      if (diff === 0) nums = U.shuffle(Array.from({ length: 49 }, (_, i) => i + 2)).slice(0, 16);
      else {
        const lo = diff === 1 ? 50 : 100, hi = diff === 1 ? 160 : 400;
        const pr = [], comp = [];
        for (let i = lo; i <= hi; i++) { if (U.isPrime(i)) pr.push(i); else if (i % 2 && i % 5 && (diff === 1 || i % 3)) comp.push(i); }
        nums = U.shuffle([...U.shuffle(pr).slice(0, 7), ...U.shuffle(comp).slice(0, 9)]);
      }
      h('p', { cls: 'mg-info' }, el, 'Markiere <b>alle Primzahlen</b> auf den Tabletts' + (diff === 2 ? ' (Achtung: 7·17, 11·13 und Co. lauern!)' : '') + ', dann „Prüfen“.');
      const grid = h('div', { cls: 'mg-grid4' }, el); const sel = new Set(); const st = status(el);
      const btns = nums.map(v => { const b = h('button', { cls: 'tile' }, grid, String(v)); b.onclick = () => { sel.has(v) ? sel.delete(v) : sel.add(v); b.classList.toggle('on'); b.classList.remove('wrong'); }; return b; });
      h('button', { cls: 'mg-btn primary', onclick: () => {
        let wrong = 0; btns.forEach((b, i) => { const v = nums[i], p = U.isPrime(v); const w = p !== sel.has(v); b.classList.toggle('wrong', w); if (w) wrong++; });
        if (!wrong) { st('Alle richtig sortiert! 🎉', 'good'); done(); } else st(`${wrong} Tablett(s) falsch – rot markiert.`, 'bad');
      } }, el, 'Prüfen');
    },
  },

  // ---------- Binär ----------
  binary: {
    title: 'Binär einstellen',
    create(el, diff, done) {
      let target, prompt;
      if (diff === 0) { target = U.randi(5, 63); prompt = `Stelle die Zahl <b>${target}</b> binär ein.`; }
      else if (diff === 1) { target = U.randi(70, 255); prompt = `Stelle <b>${target}</b> binär ein (8 Bit).`; }
      else {
        const kind = U.randi(0, 2);
        if (kind === 0) { const a = U.randi(16, 255), b = U.randi(16, 255); target = a ^ b; prompt = `Stelle <b>0x${a.toString(16).toUpperCase()} XOR 0x${b.toString(16).toUpperCase()}</b> ein.`; }
        else if (kind === 1) { const v = U.randi(5, 100); target = 256 - v; prompt = `Stelle <b>−${v}</b> im 8-Bit-Zweierkomplement ein.`; }
        else { const v = U.randi(10, 200); target = v ^ (v >> 1); prompt = `Stelle den <b>Gray-Code von ${v}</b> ein (g = n XOR (n >> 1)).`; }
      }
      h('p', { cls: 'mg-info' }, el, prompt);
      const row = h('div', { cls: 'bits' }, el); const bits = Array(8).fill(0); const st = status(el);
      const upd = () => {
        const v = bits.reduce((s, b, i) => s + (b << (7 - i)), 0);
        if (diff === 0) st('Aktuell: ' + v); else st('');
        if (v === target) { st('Passt! 🎉', 'good'); done(); }
      };
      for (let i = 0; i < 8; i++) {
        const w = h('div', { cls: 'bitwrap' }, row);
        const b = h('button', { cls: 'bit' }, w, '0');
        if (diff < 2) h('div', { cls: 'bitval' }, w, String(1 << (7 - i)));
        b.onclick = () => { bits[i] ^= 1; b.textContent = bits[i]; b.classList.toggle('on', !!bits[i]); upd(); };
      }
      upd();
    },
  },

  // ---------- Matrix ----------
  matrix: {
    title: 'Lineare Algebra',
    create(el, diff, done) {
      let M, ans, q;
      if (diff === 0) { M = [[U.randi(-3, 9), U.randi(-3, 9)], [U.randi(-3, 9), U.randi(-3, 9)]]; ans = M[0][0] * M[1][1] - M[0][1] * M[1][0]; q = 'Berechne die <b>Determinante</b>:'; }
      else if (diff === 1) {
        M = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => U.randi(-2, 5)));
        ans = M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
        q = 'Berechne die <b>Determinante</b> (Sarrus hilft):';
      } else {
        const l1 = U.randi(-3, 7); let l2 = U.randi(-3, 7); if (l2 === l1) l2++;
        const a = U.randi(1, 2) * U.pick([1, -1]), b = U.randi(1, 2) * U.pick([1, -1]);
        const Pm = [[1, a], [b, 1 + a * b]], Pi = [[1 + a * b, -a], [-b, 1]]; // det P = 1
        const D = [[l1, 0], [0, l2]];
        const mul = (A, B) => A.map((r, i) => B[0].map((_, j) => r.reduce((s, _, k) => s + A[i][k] * B[k][j], 0)));
        M = mul(mul(Pm, D), Pi); ans = Math.max(l1, l2);
        q = 'Bestimme den <b>größten Eigenwert</b> (Tipp: Spur und Determinante):';
      }
      h('p', { cls: 'mg-info' }, el, q);
      const t = h('table', { cls: 'matrix' }, el);
      M.forEach(r => { const tr = h('tr', {}, t); r.forEach(v => h('td', {}, tr, String(v))); });
      quizInput(el, ans, done);
    },
  },

  // ---------- Zahlenfolgen ----------
  sequence: {
    title: 'Zahlenfolge',
    create(el, diff, done) {
      let seq, ans, hint = '';
      const pools = [
        [() => { const a = U.randi(1, 20), d = U.randi(2, 9); return [...Array(6)].map((_, i) => a + i * d); },
         () => { const a = U.randi(1, 4), r = U.randi(2, 3); return [...Array(6)].map((_, i) => a * r ** i); },
         () => { const c = U.randi(0, 5); return [...Array(6)].map((_, i) => (i + 1) ** 2 + c); }],
        [() => { let a = U.randi(1, 5), b = U.randi(1, 6); const s = [a, b]; while (s.length < 6) s.push(s.at(-1) + s.at(-2)); return s; },
         () => [...Array(6)].map((_, i) => (i + 1) * (i + 2) / 2),
         () => { const k = U.randi(2, 3); return [...Array(6)].map((_, i) => k ** (i + 1) - 1); },
         () => [...Array(6)].map((_, i) => (i + 1) ** 3)],
        [() => [1, 1, 2, 5, 14, 42, 132], () => [1, 1, 2, 5, 15, 52, 203], () => [1, 2, 6, 24, 120, 720],
         () => { const p = [2, 3, 5, 7, 11, 13, 17]; return p.map(x => x * x - 1); },
         () => [1, 3, 7, 15, 31, 63, 127].map((x, i) => x + i), () => [0, 1, 3, 6, 2, 7, 13, 20, 12]],
      ];
      const full = U.pick(pools[diff])();
      seq = full.slice(0, Math.min(full.length - 1, 6)); ans = full[seq.length];
      if (diff === 2) hint = ' (Kombinatorik, Fakultäten, Primzahlen, Recamán … alles möglich)';
      h('p', { cls: 'mg-info' }, el, 'Wie geht es weiter?' + hint);
      h('div', { cls: 'seq' }, el, seq.join(', ') + ', <b>?</b>');
      quizInput(el, ans, done);
    },
  },

  // ---------- Restklassen / CRT ----------
  crt: {
    title: 'Restklassen',
    create(el, diff, done) {
      let q, ans;
      if (diff === 0) {
        if (Math.random() < .5) { const a = U.randi(30, 200), m = U.randi(3, 12); q = `Was ist <b>${a} mod ${m}</b>?`; ans = a % m; }
        else { const days = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag']; const s = U.randi(0, 6), n = U.randi(20, 400); q = `Heute ist ${days[s]}. Welcher Wochentag ist in <b>${n} Tagen</b>? (0 = Mo … 6 = So)`; ans = (s + n) % 7; }
      } else if (diff === 1) {
        const m = U.pick([7, 11, 13]), a = U.randi(2, m - 1), x = U.randi(1, m - 1), b = (a * x) % m;
        q = `Löse <b>${a}·x ≡ ${b} (mod ${m})</b> mit 0 ≤ x < ${m}.`; ans = x;
      } else {
        const ms = U.pick([[3, 5, 7], [4, 5, 9], [5, 7, 8], [3, 7, 11]]); const N = ms.reduce((a, b) => a * b);
        const x = U.randi(0, N - 1);
        q = 'Chinesischer Restsatz – finde das kleinste x ≥ 0:<br>' + ms.map(m => `x ≡ ${x % m} (mod ${m})`).join('<br>');
        ans = x;
      }
      h('p', { cls: 'mg-info lg' }, el, q);
      quizInput(el, ans, done);
    },
  },

  // ---------- Fossil-Datierung ----------
  decay: {
    title: 'Fossil datieren',
    create(el, diff, done) {
      if (diff === 0) {
        const k = U.randi(1, 4), T = 5730;
        h('p', { cls: 'mg-info' }, el, `Kohlenstoff-14 hat eine Halbwertszeit von <b>${T} Jahren</b>. In einem Knochen ist nur noch <b>1/${2 ** k}</b> des ursprünglichen C-14 übrig. Wie alt ist er?`);
        const opts = U.shuffle([k * T, (k + 1) * T, (k - 1 || 5) * T, 2 ** k * T].filter((v, i, a) => a.indexOf(v) === i));
        const st = status(el); const wrap = h('div', { cls: 'opts' }, el);
        opts.forEach(o => { const b = h('button', { cls: 'mg-btn' }, wrap, o.toLocaleString('de-DE') + ' Jahre'); b.onclick = () => { if (o === k * T) { st('Richtig datiert! 🎉', 'good'); done(); } else { shake(b); st('Nicht ganz …', 'bad'); } }; });
      } else if (diff === 1) {
        const T = 1.25, k = U.randi(2, 4);
        h('p', { cls: 'mg-info' }, el, `Kalium-40 zerfällt mit Halbwertszeit <b>${T} Mrd. Jahre</b>. Ein Vulkangestein enthält noch <b>${100 / 2 ** k}%</b> seines K-40. Alter in Mrd. Jahren?`);
        quizInput(el, T * k, done, 0.01);
      } else {
        if (Math.random() < .5) {
          const p = U.randi(15, 80), T = 5730, ans = T * Math.log2(100 / p);
          h('p', { cls: 'mg-info' }, el, `Halbwertszeit C-14: <b>${T} J</b>. Ein Holzrest enthält noch <b>${p}%</b> C-14. Alter in Jahren? (±3% Toleranz)`);
          quizInput(el, ans, done, ans * 0.03);
        } else {
          const age = U.pick([66, 150, 201, 252]), T = 704, ans = 100 * 2 ** (-age / T);
          h('p', { cls: 'mg-info' }, el, `Ein Dino-Fossil liegt in ${age} Mio. Jahre altem Gestein. U-235 hat eine Halbwertszeit von <b>${T} Mio. J</b>. Wie viel Prozent des U-235 sind noch da? (±0,5)`);
          quizInput(el, ans, done, 0.5);
        }
      }
    },
  },

  // ---------- Kürzester Weg ----------
  dijkstra: {
    title: 'Kürzester Weg',
    create(el, diff, done) {
      const n = [6, 8, 11][diff];
      let P, E, W, s, z, dist;
      for (let t = 0; t < 100; t++) {
        P = randPoints(n, 440, 330, 85); E = greedyPlanar(P);
        E = E.filter(() => Math.random() < (diff === 0 ? .7 : .85));
        if (!isConnected(n, E)) continue;
        W = E.map(() => U.randi(1, 9));
        // Start/Ziel: weit voneinander
        let best = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const d = U.dist(P[i].x, P[i].y, P[j].x, P[j].y); if (d > best) { best = d; s = i; z = j; } }
        dist = Array(n).fill(Infinity); dist[s] = 0; const done_ = Array(n).fill(false);
        for (let it = 0; it < n; it++) { let u = -1; for (let i = 0; i < n; i++) if (!done_[i] && (u < 0 || dist[i] < dist[u])) u = i; done_[u] = true; E.forEach(([a, b], k) => { if (a === u && dist[u] + W[k] < dist[b]) dist[b] = dist[u] + W[k]; if (b === u && dist[u] + W[k] < dist[a]) dist[a] = dist[u] + W[k]; }); }
        break;
      }
      h('p', { cls: 'mg-info' }, el, `Finde den <b>kürzesten Weg</b> von <b>S</b> (Foyer) nach <b>Z</b> (Hörsaal). Klicke die Knoten der Reihe nach an.`);
      const labels = P.map((_, i) => i === s ? 'S' : i === z ? 'Z' : '');
      const view = graphView(el, P, E, { weights: W, labels });
      view.nodes[s].c.classList.add('start'); view.nodes[z].c.classList.add('goal');
      const st = status(el); let path = [s], cost = 0;
      const draw = () => {
        view.edges.forEach(e => e.ln.classList.remove('used'));
        for (let i = 1; i < path.length; i++) { const k = E.findIndex(([a, b]) => (a === path[i - 1] && b === path[i]) || (b === path[i - 1] && a === path[i])); view.edges[k].ln.classList.add('used'); }
        view.nodes.forEach((nd, i) => nd.c.classList.toggle('cur', i === path.at(-1)));
        st(`Weglänge: ${cost}`);
      };
      view.nodes.forEach((nd, i) => nd.g.addEventListener('pointerdown', () => {
        const u = path.at(-1); const k = E.findIndex(([a, b]) => (a === u && b === i) || (b === u && a === i));
        if (k < 0 || path.includes(i)) { shake(nd.g); return; }
        path.push(i); cost += W[k]; draw();
        if (i === z) {
          if (cost === dist[z]) { st(`Optimal: ${cost}! 🎉`, 'good'); done(); }
          else { st(`Angekommen mit ${cost} – es geht kürzer! Nochmal.`, 'bad'); setTimeout(() => { path = [s]; cost = 0; draw(); }, 1200); }
        }
      }));
      const row = h('div', { cls: 'row' }, el);
      h('button', { cls: 'mg-btn', onclick: () => { if (path.length > 1) { const v = path.pop(), u = path.at(-1); const k = E.findIndex(([a, b]) => (a === u && b === v) || (b === u && a === v)); cost -= W[k]; draw(); } } }, row, '← Zurück');
      h('button', { cls: 'mg-btn', onclick: () => { path = [s]; cost = 0; draw(); } }, row, '↺ Neu');
      draw();
    },
  },

  // ---------- Minimaler Spannbaum ----------
  mst: {
    title: 'Minimaler Spannbaum',
    create(el, diff, done) {
      const n = [5, 7, 9][diff];
      let P, E, W;
      for (let t = 0; t < 100; t++) { P = randPoints(n, 440, 330, 90); E = greedyPlanar(P).filter(() => Math.random() < .85); if (isConnected(n, E)) break; }
      W = E.map(() => U.randi(1, diff === 2 ? 15 : 9));
      // Kruskal
      const par = [...Array(n).keys()], find = x => par[x] === x ? x : (par[x] = find(par[x]));
      let opt = 0; [...E.keys()].sort((a, b) => W[a] - W[b]).forEach(k => { const [a, b] = E[k]; const ra = find(a), rb = find(b); if (ra !== rb) { par[ra] = rb; opt += W[k]; } });
      h('p', { cls: 'mg-info' }, el, `Verbinde <b>alle</b> Knoten mit möglichst wenig Kabel (Gewichte = Meter). Klicke Kanten an, um sie zu verlegen.`);
      const view = graphView(el, P, E, { weights: W, r: 12 });
      const sel = new Set(); const st = status(el);
      const upd = () => {
        const sum = [...sel].reduce((s, k) => s + W[k], 0);
        const p2 = [...Array(n).keys()], f2 = x => p2[x] === x ? x : (p2[x] = f2(p2[x])); let cyc = false;
        sel.forEach(k => { const [a, b] = E[k]; const ra = f2(a), rb = f2(b); if (ra === rb) cyc = true; else p2[ra] = rb; });
        const comps = new Set([...Array(n).keys()].map(f2)).size;
        if (!cyc && comps === 1 && sum === opt) { st(`Minimaler Spannbaum mit ${sum} m! 🎉`, 'good'); done(); }
        else st(`Kabel: ${sum} m · ${comps === 1 ? 'alles verbunden' : comps + ' Teile'}${cyc ? ' · Kreis!' : ''}${comps === 1 && !cyc && sum > opt ? ' · geht billiger' : ''}`, cyc ? 'bad' : '');
      };
      view.edges.forEach((e, k) => { const t = () => { sel.has(k) ? sel.delete(k) : sel.add(k); e.ln.classList.toggle('used', sel.has(k)); upd(); }; e.hit.addEventListener('pointerdown', t); e.ln.addEventListener('pointerdown', t); if (e.lab) e.lab.addEventListener('pointerdown', t); });
      upd();
    },
  },

  // ---------- Türme von Hanoi ----------
  hanoi: {
    title: 'Tortenturm von Hanoi',
    create(el, diff, done) {
      const n = [3, 4, 4][diff], limit = diff === 2 ? 2 ** n - 1 + 2 : Infinity;
      h('p', { cls: 'mg-info' }, el, `Staple alle ${n} Torten auf den <b>rechten</b> Teller. Nie eine größere auf eine kleinere!` + (limit < Infinity ? ` Höchstens <b>${limit} Züge</b>.` : ''));
      const pegs = [[...Array(n).keys()].map(i => n - i), [], []];
      const wrap = h('div', { cls: 'hanoi' }, el); const st = status(el);
      let sel = null, moves = 0; const cols = ['#f6c1d0', '#c98b5a', '#f7e3a1', '#8d5a3b', '#e88fa0'];
      const draw = () => {
        wrap.innerHTML = '';
        pegs.forEach((p, i) => {
          const pg = h('div', { cls: 'peg' + (sel === i ? ' sel' : '') }, wrap);
          pg.onclick = () => click(i);
          p.forEach(d => { const dd = h('div', { cls: 'disc' }, pg); dd.style.width = (30 + d * 22) + 'px'; dd.style.background = cols[d - 1]; });
        });
        st(`Züge: ${moves}` + (limit < Infinity ? ` / ${limit}` : ''));
      };
      const click = i => {
        if (sel === null) { if (pegs[i].length) sel = i; }
        else {
          if (i !== sel) { const d = pegs[sel].at(-1); if (!pegs[i].length || pegs[i].at(-1) > d) { pegs[i].push(pegs[sel].pop()); moves++; } else shake(wrap); }
          sel = null;
        }
        draw();
        if (pegs[2].length === n) { st(`Geschafft in ${moves} Zügen! 🎉`, 'good'); done(); }
        else if (moves >= limit) { st('Zu viele Züge – neuer Versuch!', 'bad'); setTimeout(() => { pegs[0] = [...Array(n).keys()].map(i => n - i); pegs[1] = []; pegs[2] = []; moves = 0; draw(); }, 1000); }
      };
      draw();
    },
  },

  // ---------- Magisches Quadrat ----------
  magic: {
    title: 'Magisches Quadrat',
    create(el, diff, done) {
      let M = diff < 2 ? [[2, 7, 6], [9, 5, 1], [4, 3, 8]] : [[16, 3, 2, 13], [5, 10, 11, 8], [9, 6, 7, 12], [4, 15, 14, 1]];
      const N = M.length;
      const rot = A => A[0].map((_, j) => A.map(r => r[j]).reverse());
      for (let i = U.randi(0, 3); i > 0; i--) M = rot(M);
      if (Math.random() < .5) M = M.map(r => [...r].reverse());
      if (N === 4 && Math.random() < .5) M = M.map(r => r.map(v => 17 - v));
      const S = N * (N * N + 1) / 2;
      const blanks = new Set(U.shuffle([...Array(N * N).keys()]).slice(0, [3, 5, 7][diff]));
      h('p', { cls: 'mg-info' }, el, `Fülle das magische Quadrat mit den Zahlen 1–${N * N}: alle Zeilen, Spalten und Diagonalen ergeben ` + (diff === 0 ? `<b>${S}</b>.` : 'dieselbe Summe.'));
      const grid = h('div', { cls: 'magic n' + N }, el); const st = status(el); const inputs = [];
      for (let i = 0; i < N * N; i++) {
        if (blanks.has(i)) { const inp = h('input', { type: 'number', inputmode: 'numeric', cls: 'cell' }, grid); inputs.push([i, inp]); inp.oninput = () => chk(); }
        else h('div', { cls: 'cell fixed' }, grid, String(M[Math.floor(i / N)][i % N]));
      }
      const chk = () => {
        const A = M.map(r => [...r]);
        for (const [i, inp] of inputs) A[Math.floor(i / N)][i % N] = parseInt(inp.value);
        const flat = A.flat(); if (flat.some(v => isNaN(v))) { st(''); return; }
        const set = new Set(flat); const okNums = set.size === N * N && flat.every(v => v >= 1 && v <= N * N);
        const sums = [...A.map(r => r.reduce((a, b) => a + b)), ...A[0].map((_, j) => A.reduce((s, r) => s + r[j], 0)), A.reduce((s, r, i) => s + r[i], 0), A.reduce((s, r, i) => s + r[N - 1 - i], 0)];
        if (okNums && sums.every(v => v === S)) { st('Magisch! 🎉', 'good'); done(); } else st(okNums ? 'Summen stimmen noch nicht.' : 'Jede Zahl genau einmal!', 'bad');
      };
    },
  },

  // ---------- Sicherungen (Licht-Sabotage beheben) ----------
  fuses: {
    title: 'Sicherungskasten',
    create(el, diff, done) {
      h('p', { cls: 'mg-info' }, el, 'Ein Impostosaurus hat die Sicherungen rausgeworfen! Schalte alle wieder <b>EIN</b>.');
      const wrap = h('div', { cls: 'fuses' }, el); const st = status(el);
      const s = Array.from({ length: 6 }, () => Math.random() < .3);
      if (s.every(Boolean)) s[0] = false;
      const draw = () => { wrap.innerHTML = ''; s.forEach((v, i) => { const b = h('button', { cls: 'fuse' + (v ? ' on' : '') }, wrap, v ? 'EIN' : 'AUS'); b.onclick = () => { s[i] = !s[i]; draw(); if (s.every(Boolean)) { st('Licht ist wieder an! 💡', 'good'); done(); } }; }); };
      draw(); st('');
    },
  },
};

function quizInput(el, ans, done, tol = 0) {
  const row = h('div', { cls: 'row' }, el);
  const inp = h('input', { type: 'text', inputmode: 'decimal', cls: 'mg-input', placeholder: 'Antwort' }, row);
  const st = status(el);
  const go = () => {
    const v = parseFloat(String(inp.value).replace(',', '.').replace('−', '-'));
    if (!isNaN(v) && Math.abs(v - ans) <= tol + 1e-9) { st('Richtig! 🎉', 'good'); inp.disabled = true; done(); }
    else { shake(inp); st('Leider falsch – nochmal!', 'bad'); }
  };
  h('button', { cls: 'mg-btn primary', onclick: go }, row, 'OK');
  inp.addEventListener('keydown', e => { if (e.key === 'Escape') return; e.stopPropagation(); if (e.key === 'Enter') go(); });
  setTimeout(() => inp.focus(), 50);
}
