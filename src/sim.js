// ===== Host-Simulation: Spielzustand, Regeln, Bots =====
const now = () => performance.now() / 1000;
const SPEED = 210, KILL_RANGE = 85, REPORT_RANGE = 140, USE_RANGE = 85;
const VIS_CREW = 330, VIS_IMP = 440, VIS_DARK = 130;
const TASKS_PER_CREW = { EG: 3, UG: 1, OG2: 2 };

let S = null; // autoritativer Zustand (nur beim Host)

function newState() {
  return {
    phase: 'lobby', code: null,
    settings: { diff: 'mix', imps: 1, total: 8, killCd: 25, meet: 75, speed: 1, confirm: true },
    players: {}, bodies: [], meeting: null, eject: null, winner: null,
    sab: { lights: false, liftUntil: 0, cdUntil: 0 }, prog: { done: 0, total: 0 },
    phaseUntil: 0, emergencyReady: 0, log: [],
  };
}

function freeColor(want) {
  const used = new Set(Object.values(S.players).map(p => p.color));
  if (want && !used.has(want)) return want;
  return (COLORS.find(c => !used.has(c.id)) || COLORS[0]).id;
}
function addPlayer(id, prof, isBot = false) {
  const p = {
    id, name: String(prof.name || 'Dino').slice(0, 16), color: freeColor(prof.color), species: SPECIES.some(s => s.id === prof.species) ? prof.species : 'rex',
    isBot, x: EMERGENCY.x, y: EMERGENCY.y + 120, floor: 'EG', facing: 1, moving: false, alive: true, role: 'crew', tasks: [],
    killCdUntil: 0, emergencyUsed: false, inVent: null, epoch: 1, ai: null,
  };
  S.players[id] = p; return p;
}

function spawnRing(list) {
  const n = list.length;
  list.forEach((p, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const pt = nearestStand(FLOORS.EG, EMERGENCY.x + Math.cos(a) * 150, EMERGENCY.y + Math.sin(a) * 115);
    p.x = pt.x; p.y = pt.y; p.floor = 'EG'; p.inVent = null; p.moving = false; p.epoch++; p.facing = Math.cos(a) > 0 ? -1 : 1;
    if (p.ai) { p.ai.path = []; p.ai.goal = null; p.ai.mode = 'idle'; p.ai.hunt = null; }
  });
}

function assignTasks(p) {
  const st = S.settings, out = [];
  for (const [fk, n] of Object.entries(TASKS_PER_CREW)) {
    U.shuffle(STATIONS.filter(s => s.floor === fk)).slice(0, n).forEach(s => out.push({ s: s.id, done: false, diff: st.diff === 'mix' ? U.randi(0, 2) : +st.diff }));
  }
  p.tasks = out;
}

function startGame() {
  for (const id of Object.keys(S.players)) if (S.players[id].isBot) delete S.players[id];
  const humans = Object.keys(S.players).length;
  const used = new Set(Object.values(S.players).map(p => p.name));
  const names = U.shuffle(BOT_NAMES.filter(n => !used.has(n)));
  for (let i = humans; i < Math.max(S.settings.total, humans); i++) {
    const p = addPlayer('bot' + i + U.code(3), { name: names[i % names.length], color: null, species: U.pick(SPECIES).id }, true);
    p.ai = newAI();
  }
  const all = Object.values(S.players);
  const maxImp = Math.max(1, Math.floor((all.length - 1) / 3));
  const nImp = U.clamp(S.settings.imps, 1, maxImp);
  const ids = U.shuffle(all.map(p => p.id));
  const t = now();
  all.forEach(p => {
    p.role = ids.indexOf(p.id) < nImp ? 'imp' : 'crew'; p.alive = true; p.emergencyUsed = false; p.left = false;
    p.killCdUntil = t + 15; assignTasks(p);
    if (p.isBot) p.ai = newAI();
  });
  spawnRing(all);
  S.bodies = []; S.meeting = null; S.eject = null; S.winner = null;
  S.sab = { lights: false, liftUntil: 0, cdUntil: t + 20 };
  S.prog = { done: 0, total: all.filter(p => p.role === 'crew').length * 6 };
  S.emergencyReady = t + 15;
  S.phase = 'reveal'; S.phaseUntil = t + 4.5;
}

function startExplore() {
  for (const id of Object.keys(S.players)) if (S.players[id].isBot) delete S.players[id];
  const p = S.players[myId]; const t = now();
  p.role = 'crew'; p.alive = true; p.emergencyUsed = true;
  p.tasks = STATIONS.map(s => ({ s: s.id, done: false, diff: S.settings.diff === 'mix' ? U.randi(0, 2) : +S.settings.diff }));
  spawnRing([p]);
  S.explore = true; S.bodies = []; S.meeting = null; S.winner = null;
  S.sab = { lights: false, liftUntil: 0, cdUntil: t + 1e9 };
  S.prog = { done: 0, total: p.tasks.length }; S.emergencyReady = t + 1e9;
  S.phase = 'play';
}
function backToLobby() {
  for (const id of Object.keys(S.players)) if (S.players[id].isBot) delete S.players[id];
  Object.values(S.players).forEach(p => { p.alive = true; p.role = 'crew'; p.tasks = []; p.inVent = null; });
  spawnRing(Object.values(S.players));
  S.phase = 'lobby'; S.bodies = []; S.meeting = null; S.eject = null; S.winner = null;
}

function updateProgress() {
  let d = 0; Object.values(S.players).forEach(p => { if (p.role === 'crew') d += p.tasks.filter(t => t.done).length; });
  S.prog.done = d;
}

function checkWin() {
  if (S.explore) return false;
  if (!['play', 'meeting'].includes(S.phase) && S.phase !== 'eject') return false;
  const ps = Object.values(S.players);
  const imps = ps.filter(p => p.alive && p.role === 'imp').length, crew = ps.filter(p => p.alive && p.role === 'crew').length;
  let w = null;
  if (imps === 0) w = { side: 'crew', reason: 'Alle Impostosaurier sind ausgestorben!' };
  else if (imps >= crew) w = { side: 'imp', reason: 'Die Impostosaurier sind in der Überzahl!' };
  else if (S.prog.total > 0 && S.prog.done >= S.prog.total) w = { side: 'crew', reason: 'Alle Mathe-Aufgaben sind gelöst!' };
  if (w) { S.phase = 'end'; S.winner = w; S.meeting = null; return true; }
  return false;
}

// ---------- Aktionen ----------
function hostAction(pid, a) {
  const p = S.players[pid]; if (!p) return;
  const t = now();
  switch (a.k) {
    case 'kill': {
      if (S.phase !== 'play' || p.role !== 'imp' || !p.alive || p.inVent || t < p.killCdUntil) return;
      const v = S.players[a.target];
      if (!v || !v.alive || v.role === 'imp' || v.floor !== p.floor || v.inVent || U.dist(p.x, p.y, v.x, v.y) > KILL_RANGE + 50) return;
      v.alive = false;
      S.bodies.push({ id: v.id, x: v.x, y: v.y, floor: v.floor, color: v.color });
      p.killCdUntil = t + S.settings.killCd;
      p.x = v.x; p.y = v.y; p.epoch++;
      // Bot-Zeugen
      Object.values(S.players).forEach(b => {
        if (!b.isBot || !b.alive || b.role !== 'crew' || b.floor !== p.floor || b.id === v.id) return;
        const r = S.sab.lights ? VIS_DARK : VIS_CREW;
        if (U.dist(b.x, b.y, p.x, p.y) < r && lineOfSight(FLOORS[b.floor], b.x, b.y, p.x, p.y)) { b.ai.witness = p.id; b.ai.witnessVictim = v.id; }
      });
      if (v.isBot) v.ai.path = [];
      checkWin(); break;
    }
    case 'report': {
      if (S.phase !== 'play' || !p.alive) return;
      const b = S.bodies.find(b => b.id === a.body);
      if (!b || b.floor !== p.floor || U.dist(p.x, p.y, b.x, b.y) > REPORT_RANGE + 60) return;
      startMeeting(pid, b); break;
    }
    case 'emergency': {
      if (S.phase !== 'play' || !p.alive || p.emergencyUsed || t < S.emergencyReady || S.sab.lights) return;
      if (p.floor !== 'EG' || U.dist(p.x, p.y, EMERGENCY.x, EMERGENCY.y) > 160) return;
      p.emergencyUsed = true; startMeeting(pid, null); break;
    }
    case 'task': {
      if (S.phase !== 'play' || p.role !== 'crew') return;
      const tk = p.tasks.find(x => x.s === a.s); if (!tk || tk.done) return;
      tk.done = true; updateProgress(); checkWin(); break;
    }
    case 'fix': if (S.phase === 'play' && p.alive) S.sab.lights = false; break;
    case 'sab': {
      if (S.phase !== 'play' || p.role !== 'imp' || !p.alive || t < S.sab.cdUntil || S.sab.lights) return;
      if (a.kind === 'lights') S.sab.lights = true;
      else if (a.kind === 'lift') S.sab.liftUntil = t + 30;
      S.sab.cdUntil = t + 35;
      if (a.kind === 'lights') pickFixer();
      break;
    }
    case 'vote': {
      const m = S.meeting; if (S.phase !== 'meeting' || !m || !p.alive || m.votes[pid] !== undefined) return;
      if (a.target !== 'skip' && !(S.players[a.target] && S.players[a.target].alive)) return;
      m.votes[pid] = a.target; break;
    }
    case 'chat': {
      const m = S.meeting; if (S.phase !== 'meeting' || !m || !p.alive) return;
      const text = String(a.text || '').trim().slice(0, 140); if (!text) return;
      m.chat.push({ id: pid, name: p.name, color: p.color, text });
      if (m.chat.length > 80) m.chat.shift();
      if (!p.isBot) botsHearChat(p, text);
      break;
    }
  }
}

function startMeeting(callerId, body) {
  const t = now(), c = S.players[callerId];
  S.phase = 'meeting';
  S.meeting = {
    caller: callerId, callerName: c.name, callerColor: c.color, until: t + S.settings.meet, started: t,
    body: body ? { id: body.id, name: S.players[body.id].name, color: body.color, room: roomAt(body.floor, body.x, body.y), floor: body.floor, x: body.x, y: body.y } : null,
    votes: {}, chat: [], result: null,
  };
  S.bodies = []; S.sab.lights = false;
  spawnRing(Object.values(S.players).filter(p => p.alive));
  planBotMeeting();
}

function endVoting() {
  const m = S.meeting, counts = {}; let skip = 0;
  for (const [, tgt] of Object.entries(m.votes)) { if (tgt === 'skip') skip++; else counts[tgt] = (counts[tgt] || 0) + 1; }
  let best = null, bestN = 0, tie = false;
  for (const [id, n] of Object.entries(counts)) { if (n > bestN) { best = id; bestN = n; tie = false; } else if (n === bestN) tie = true; }
  const ejected = (!best || tie || bestN <= skip) ? null : best;
  m.result = { votes: { ...m.votes }, ejected };
  S.phase = 'result'; S.phaseUntil = now() + 5;
}
function doEject() {
  const m = S.meeting, id = m.result.ejected, t = now();
  if (id) S.players[id].alive = false;
  const p = id ? S.players[id] : null;
  S.eject = p ? { id, name: p.name, color: p.color, species: p.species, wasImp: p.role === 'imp' } : { id: null };
  S.eject.impsLeft = Object.values(S.players).filter(q => q.alive && q.role === 'imp').length;
  S.phase = 'eject'; S.phaseUntil = t + 5;
}

function hostTick(dt) {
  const t = now();
  if (S.phase === 'reveal' && t >= S.phaseUntil) { S.phase = 'play'; }
  else if (S.phase === 'meeting') {
    const alive = Object.values(S.players).filter(p => p.alive);
    botMeetingTick(t);
    if (t >= S.meeting.until || (alive.every(p => S.meeting.votes[p.id] !== undefined) && t - S.meeting.started > 3)) endVoting();
  } else if (S.phase === 'result' && t >= S.phaseUntil) doEject();
  else if (S.phase === 'eject' && t >= S.phaseUntil) {
    S.meeting = null; S.phase = 'play';
    if (!checkWin()) {
      Object.values(S.players).forEach(p => { if (p.role === 'imp') p.killCdUntil = t + S.settings.killCd * 0.7; });
      S.emergencyReady = t + 10; S.sab.cdUntil = Math.max(S.sab.cdUntil, t + 15);
    }
  }
  if (S.phase === 'play') {
    let rest = Math.min(dt, 0.5);
    while (rest > 0) { const st = Math.min(rest, 0.05); rest -= st; updateBots(st, t); }
  }
}

// ================= BOTS =================
function newAI() { return { path: [], goal: null, mode: 'idle', workUntil: 0, think: 0, seen: {}, witness: null, chatSus: {}, hunt: null, huntUntil: 0, waitUntil: 0, fixer: false, ventPlan: null, curTask: null, lastRoom: 'Foyer', plan: null }; }
const STAND = {};
function standPoint(key, fk, x, y) {
  if (STAND[key]) return STAND[key];
  const F = FLOORS[fk]; let best = null, bd = 1e9;
  for (let cy = Math.floor((y - 100) / 20); cy <= (y + 100) / 20; cy++) for (let cx = Math.floor((x - 100) / 20); cx <= (x + 100) / 20; cx++) {
    if (cx < 0 || cy < 0 || cx >= F.nw || cy >= F.nh || !F.nav[cy * F.nw + cx]) continue;
    const px = cx * 20 + 10, py = cy * 20 + 10, d = U.dist(px, py, x, y);
    if (d < bd) { bd = d; best = { x: px, y: py, floor: fk }; }
  }
  return (STAND[key] = best || { x, y, floor: fk });
}

function astar(F, sx, sy, tx, ty) {
  const W = F.nw, H = F.nh, nav = F.nav;
  const near = (x, y) => {
    let cx = U.clamp(Math.floor(x / 20), 0, W - 1), cy = U.clamp(Math.floor(y / 20), 0, H - 1);
    if (nav[cy * W + cx]) return cy * W + cx;
    for (let r = 1; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const nx = cx + dx, ny = cy + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < H && nav[ny * W + nx]) return ny * W + nx;
    }
    return -1;
  };
  const s = near(sx, sy), goal = near(tx, ty); if (s < 0 || goal < 0) return null;
  const N = W * H, g = new Float32Array(N).fill(1e9), came = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
  const heap = [[0, s]]; g[s] = 0;
  const gx = goal % W, gy = (goal / W) | 0;
  const push = (f, i) => { heap.push([f, i]); let k = heap.length - 1; while (k > 0) { const pa = (k - 1) >> 1; if (heap[pa][0] <= heap[k][0]) break; [heap[pa], heap[k]] = [heap[k], heap[pa]]; k = pa; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  let found = false;
  while (heap.length) {
    const [, cur] = pop(); if (closed[cur]) continue; closed[cur] = 1;
    if (cur === goal) { found = true; break; }
    const cx = cur % W, cy = (cur / W) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const ni = ny * W + nx; if (!nav[ni] || closed[ni]) continue;
      if (dx && dy && (!nav[cy * W + nx] || !nav[ny * W + cx])) continue;
      const ng = g[cur] + (dx && dy ? 1.414 : 1);
      if (ng < g[ni]) { g[ni] = ng; came[ni] = cur; const hx = Math.abs(nx - gx), hy = Math.abs(ny - gy); push(ng + Math.max(hx, hy) + 0.414 * Math.min(hx, hy), ni); }
    }
  }
  if (!found) return null;
  const cells = []; for (let c = goal; c >= 0; c = came[c]) cells.push(c); cells.reverse();
  const pts = cells.map(c => ({ x: (c % W) * 20 + 10, y: ((c / W) | 0) * 20 + 10 }));
  // Glätten (Sichtlinie mit Abstand)
  const clear = (a, b) => { const d = U.dist(a.x, a.y, b.x, b.y), n = Math.ceil(d / 10); for (let i = 1; i < n; i++) { const t = i / n; if (!canStand(F, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 13)) return false; } return true; };
  const out = []; let i = 0; const start = { x: sx, y: sy };
  let from = start;
  while (i < pts.length) { let j = pts.length - 1; while (j > i && !clear(from, pts[j])) j--; out.push(pts[j]); from = pts[j]; i = j + 1; }
  return out;
}

function nextTransition(b, toFloor) {
  const next = b.floor === 'EG' ? toFloor : 'EG';
  const liftBlocked = S.sab.liftUntil > now();
  let opts = TRANSITIONS.filter(t => t.floor === b.floor && t.to === next);
  if (liftBlocked && opts.some(t => !t.lift)) opts = opts.filter(t => !t.lift);
  opts.sort((a, c) => U.dist(b.x, b.y, a.x, a.y) - U.dist(b.x, b.y, c.x, c.y));
  return opts[0];
}
function botGo(b, goal) { b.ai.goal = goal; b.ai.path = null; }
function botStep(b, dt) {
  const ai = b.ai; if (!ai.goal) { b.moving = false; return; }
  const F = FLOORS[b.floor];
  if (!ai.path) {
    if (ai.goal.floor === b.floor) ai.path = astar(F, b.x, b.y, ai.goal.x, ai.goal.y) || [];
    else { const tr = nextTransition(b, ai.goal.floor); ai.trans = tr; const sp = standPoint('tr_' + tr.id, tr.floor, tr.x, tr.y); ai.path = astar(F, b.x, b.y, sp.x, sp.y) || []; }
  }
  if (!ai.path.length) {
    b.moving = false;
    if (ai.goal.floor !== b.floor && ai.trans) {
      if (ai.trans.lift && S.sab.liftUntil > now()) return; // warten
      b.floor = ai.trans.to; const p = nearestStand(FLOORS[b.floor], ai.trans.tx, ai.trans.ty); b.x = p.x; b.y = p.y; ai.path = null; ai.trans = null;
    }
    return;
  }
  const sp = SPEED * S.settings.speed * 0.92;
  const tp = ai.path[0], d = U.dist(b.x, b.y, tp.x, tp.y);
  if (d < 4) { ai.path.shift(); return; }
  const m = Math.min(d, sp * dt);
  b.x += (tp.x - b.x) / d * m; b.y += (tp.y - b.y) / d * m;
  if (Math.abs(tp.x - b.x) > 1) b.facing = tp.x > b.x ? 1 : -1;
  b.moving = true;
}
function atGoal(b, r = 26) { const g = b.ai.goal; return g && g.floor === b.floor && U.dist(b.x, b.y, g.x, g.y) < r; }
function visibleTo(b, x, y, floor) {
  if (floor !== b.floor) return false;
  const r = b.role === 'imp' ? VIS_IMP : S.sab.lights ? VIS_DARK : VIS_CREW;
  return U.dist(b.x, b.y, x, y) < r && lineOfSight(FLOORS[floor], b.x, b.y, x, y);
}
function pickFixer() {
  const crew = Object.values(S.players).filter(p => p.isBot && p.alive && p.role === 'crew');
  crew.forEach(p => p.ai.fixer = false);
  crew.sort((a, b) => (a.floor === 'EG' ? 0 : 1) - (b.floor === 'EG' ? 0 : 1) || U.dist(a.x, a.y, FUSEBOX.x, FUSEBOX.y) - U.dist(b.x, b.y, FUSEBOX.x, FUSEBOX.y));
  if (crew[0]) crew[0].ai.fixer = true;
}

function updateBots(dt, t) {
  for (const b of Object.values(S.players)) {
    if (S.phase !== 'play') return;
    if (!b.isBot) continue;
    const ai = b.ai;
    if (b.inVent) { if (ai.ventPlan && t >= ai.ventPlan.until) ventBotStep(b, t); continue; }
    botStep(b, dt);
    if (t < ai.think) continue;
    ai.think = t + 0.25 + Math.random() * 0.1;
    // Wahrnehmung
    if (b.alive) for (const o of Object.values(S.players)) if (o.id !== b.id && o.alive && !o.inVent && visibleTo(b, o.x, o.y, o.floor)) ai.seen[o.id] = { t, x: o.x, y: o.y, floor: o.floor };
    ai.lastRoom = roomAt(b.floor, b.x, b.y);
    if (b.role === 'crew') thinkCrew(b, t); else thinkImp(b, t);
  }
}

function nextTaskGoal(b) {
  const open = b.tasks.filter(x => !x.done);
  if (!open.length) return null;
  open.sort((a, c) => { const A = STATION_BY_ID[a.s], C = STATION_BY_ID[c.s]; return ((A.floor === b.floor ? 0 : 1500) + U.dist(b.x, b.y, A.x, A.y)) - ((C.floor === b.floor ? 0 : 1500) + U.dist(b.x, b.y, C.x, C.y)); });
  const tk = Math.random() < .75 ? open[0] : U.pick(open);
  const st = STATION_BY_ID[tk.s];
  return { task: tk, goal: standPoint('st_' + st.id, st.floor, st.x, st.y) };
}
function wanderGoal() { const st = U.pick(STATIONS); return standPoint('st_' + st.id, st.floor, st.x, st.y); }

function thinkCrew(b, t) {
  const ai = b.ai;
  if (b.alive) {
    // Fossil entdeckt?
    const body = S.bodies.find(bd => visibleTo(b, bd.x, bd.y, bd.floor));
    if (body) {
      if (U.dist(b.x, b.y, body.x, body.y) < REPORT_RANGE - 20) { hostAction(b.id, { k: 'report', body: body.id }); return; }
      if (ai.mode !== 'report') { ai.mode = 'report'; botGo(b, { floor: body.floor, ...nearestStand(FLOORS[body.floor], body.x, body.y) }); }
      return;
    }
    if (S.sab.lights && ai.fixer) {
      const fp = standPoint('fuse', 'EG', FUSEBOX.x, FUSEBOX.y);
      if (ai.mode !== 'fix') { ai.mode = 'fix'; botGo(b, fp); ai.workUntil = 0; }
      if (atGoal(b, 30)) { if (!ai.workUntil) ai.workUntil = t + 2.5; else if (t >= ai.workUntil) { hostAction(b.id, { k: 'fix' }); ai.mode = 'idle'; ai.fixer = false; ai.workUntil = 0; } }
      return;
    }
    if (ai.mode === 'fix' || ai.mode === 'report') ai.mode = 'idle';
  }
  if (ai.mode === 'work') {
    if (t >= ai.workUntil) { if (ai.curTask) hostAction(b.id, { k: 'task', s: ai.curTask.s }); ai.curTask = null; ai.mode = 'idle'; }
    return;
  }
  if (ai.mode === 'go' && atGoal(b)) {
    if (ai.curTask) { ai.mode = 'work'; ai.workUntil = t + U.rand(3, 6) * (1 + ai.curTask.diff * 0.45); b.moving = false; }
    else { ai.mode = 'idle'; ai.waitUntil = t + U.rand(1, 4); }
    return;
  }
  if (ai.mode === 'go' && ai.path && !ai.path.length && ai.goal.floor === b.floor && !atGoal(b)) ai.path = null; // neu planen
  if (ai.mode === 'idle' && t >= ai.waitUntil) {
    const nx = nextTaskGoal(b);
    if (nx) { ai.curTask = nx.task; botGo(b, nx.goal); }
    else { ai.curTask = null; botGo(b, wanderGoal()); }
    ai.mode = 'go';
  }
}

function thinkImp(b, t) {
  const ai = b.ai;
  if (!b.alive) { if (ai.mode !== 'go' || atGoal(b)) { ai.mode = 'go'; botGo(b, wanderGoal()); } return; }
  // Nach dem Fressen: in Schacht verschwinden?
  if (ai.mode === 'toVent') {
    const v = VENTS[ai.ventTarget];
    if (b.floor === v.floor && U.dist(b.x, b.y, v.x, v.y) < 30) { b.inVent = v.id; b.x = v.x; b.y = v.y; ai.ventPlan = { until: t + 1.2, hops: U.randi(1, 2) }; b.moving = false; }
    else if (t > ai.huntUntil) ai.mode = 'idle';
    return;
  }
  const crew = Object.values(S.players).filter(o => o.alive && o.role === 'crew' && !o.inVent);
  if (t >= b.killCdUntil) {
    const witnessesOf = (v) => Object.values(S.players).some(o => o.alive && o.id !== b.id && o.id !== v.id && o.role === 'crew' && o.floor === b.floor &&
      ((U.dist(o.x, o.y, v.x, v.y) < 420 && lineOfSight(FLOORS[o.floor], o.x, o.y, v.x, v.y)) || (U.dist(o.x, o.y, b.x, b.y) < 420 && lineOfSight(FLOORS[o.floor], o.x, o.y, b.x, b.y))));
    if (ai.hunt) {
      const v = S.players[ai.hunt];
      if (!v || !v.alive || v.floor !== b.floor || t > ai.huntUntil || witnessesOf(v)) { ai.hunt = null; ai.mode = 'idle'; }
      else if (U.dist(b.x, b.y, v.x, v.y) < KILL_RANGE - 15) {
        hostAction(b.id, { k: 'kill', target: v.id }); ai.hunt = null;
        const vs = Object.values(VENTS).filter(x => x.floor === b.floor && U.dist(b.x, b.y, x.x, x.y) < 380);
        if (vs.length && Math.random() < .6) { ai.mode = 'toVent'; ai.ventTarget = vs[0].id; botGo(b, standPoint('vent_' + vs[0].id, b.floor, vs[0].x, vs[0].y)); ai.huntUntil = t + 6; }
        else { ai.mode = 'go'; ai.curTask = null; botGo(b, wanderGoal()); }
        return;
      } else { botGo(b, { floor: v.floor, x: v.x, y: v.y }); return; }
    } else {
      const cand = crew.filter(v => visibleTo(b, v.x, v.y, v.floor) && U.dist(b.x, b.y, v.x, v.y) < 360 && !witnessesOf(v));
      if (cand.length && Math.random() < .7) { ai.hunt = cand[0].id; ai.huntUntil = t + 7; ai.mode = 'hunt'; botGo(b, { floor: cand[0].floor, x: cand[0].x, y: cand[0].y }); return; }
    }
  }
  if (t >= S.sab.cdUntil && !S.sab.lights && Math.random() < 0.012) hostAction(b.id, { k: 'sab', kind: Math.random() < .7 ? 'lights' : 'lift' });
  // Fake-Aufgaben
  if (ai.mode === 'work') { if (t >= ai.workUntil) ai.mode = 'idle'; return; }
  if ((ai.mode === 'go' || ai.mode === 'hunt') && atGoal(b)) { ai.mode = 'work'; ai.workUntil = t + U.rand(2, 5); b.moving = false; return; }
  if (ai.mode === 'idle') { const tk = U.pick(b.tasks); const st = STATION_BY_ID[tk.s]; ai.mode = 'go'; botGo(b, standPoint('st_' + st.id, st.floor, st.x, st.y)); }
}
function ventBotStep(b, t) {
  const ai = b.ai, v = VENTS[b.inVent];
  if (ai.ventPlan.hops > 0) {
    const others = v.net.filter(id => id !== v.id); const nv = VENTS[U.pick(others)];
    b.inVent = nv.id; b.floor = nv.floor; b.x = nv.x; b.y = nv.y; ai.ventPlan.hops--; ai.ventPlan.until = t + 1;
  } else {
    b.inVent = null; ai.ventPlan = null; const p = nearestStand(FLOORS[b.floor], b.x, b.y + 30); b.x = p.x; b.y = p.y; ai.mode = 'idle'; ai.path = []; ai.goal = null;
  }
}

// ---------- Bots in der Besprechung ----------
function wo(n) {
  if (/^(Hörsaal |Büro |Seminarraum)/.test(n)) return 'in ' + n;
  if (/^(Mensa|Präparation|Teeküche|Aufzugshalle)/.test(n)) return 'in der ' + n;
  if (/^Drucker/.test(n)) return 'beim Drucker';
  return 'im ' + n;
}
const say = (b, txt, delay) => b.ai.plan.chats.push({ at: S.meeting.started + delay, txt });
function planBotMeeting() {
  const m = S.meeting, all = Object.values(S.players);
  for (const b of all) {
    if (!b.isBot || !b.alive) continue;
    const ai = b.ai; ai.plan = { chats: [], voteAt: m.started + U.rand(0.3, 0.75) * S.settings.meet, sus: {} };
    const sus = ai.plan.sus;
    if (b.role === 'crew') {
      if (ai.witness && S.players[ai.witness]?.alive) sus[ai.witness] = 10;
      if (m.body) for (const [id, s] of Object.entries(ai.seen)) {
        if (s.floor === m.body.floor && U.dist(s.x, s.y, m.body.x, m.body.y) < 420 && m.started - s.t < 30 && S.players[id]?.alive) sus[id] = (sus[id] || 0) + 2 + Math.random();
      }
      for (const [id, v] of Object.entries(ai.chatSus)) sus[id] = (sus[id] || 0) + v * 0.5;
      ai.chatSus = {};
      if (m.caller === b.id && m.body) say(b, `Fossil von ${m.body.name} gefunden – ${m.body.room}! 🦴`, U.rand(1, 3));
      if (ai.witness && S.players[ai.witness]?.alive) { const k = S.players[ai.witness]; const vic = S.players[ai.witnessVictim]; say(b, `${k.name} hat ${vic ? vic.name : 'jemanden'} gefressen!! Ich hab's genau gesehen!`, U.rand(2, 5)); ai.plan.voteAt = m.started + U.rand(8, 14); }
      else {
        const top = Object.entries(sus).sort((a, c) => c[1] - a[1])[0];
        if (top && top[1] >= 2) say(b, U.pick([`${S.players[top[0]].name} war ganz in der Nähe… sehr verdächtig 🤨`, `Ich hab ${S.players[top[0]].name} da rumlaufen sehen.`, `${S.players[top[0]].name} sus.`]), U.rand(4, 14));
        else say(b, U.pick(['Ich hab nichts gesehen.', `Ich war ${wo(ai.lastRoom)}.`, 'Ich war mit meinen Aufgaben beschäftigt 📐', 'Zu wenig Infos, ich skippe.', 'Wo war denn wer?', `War jemand im ${U.pick(['Keller', 'Café', 'zweiten Stock', 'H1'])}?`]), U.rand(3, 18));
      }
      ai.witness = null;
    } else {
      if (Math.random() < .35) { const tgt = U.pick(all.filter(o => o.alive && o.role === 'crew')); if (tgt) { sus[tgt.id] = 3; say(b, U.pick([`Ich glaub ${tgt.name} war's, lief so komisch rum.`, `${tgt.name} war vorhin alleine unterwegs…`]), U.rand(5, 15)); } }
      else say(b, U.pick([`Ich war ${wo(ai.lastRoom)}, Aufgaben machen.`, 'Ich hab nichts mitbekommen.', 'Puh, keine Ahnung.', 'Ich war im Café 🍰']), U.rand(3, 15));
    }
  }
}
function botMeetingTick(t) {
  const m = S.meeting;
  for (const b of Object.values(S.players)) {
    if (!b.isBot || !b.alive || !b.ai.plan) continue;
    const pl = b.ai.plan;
    while (pl.chats.length && t >= pl.chats[0].at) hostAction(b.id, { k: 'chat', text: pl.chats.shift().txt });
    if (m.votes[b.id] === undefined && t >= pl.voteAt) {
      let target = 'skip';
      if (b.role === 'crew') {
        const top = Object.entries(pl.sus).filter(([id]) => S.players[id]?.alive && id !== b.id).sort((a, c) => c[1] - a[1])[0];
        if (top && top[1] >= 2 && Math.random() < .9) target = top[0];
        else if (Math.random() < .08) { const o = U.pick(Object.values(S.players).filter(o => o.alive && o.id !== b.id)); if (o) target = o.id; }
      } else {
        const tally = {}; Object.values(m.votes).forEach(v => { if (v !== 'skip' && S.players[v]?.role === 'crew') tally[v] = (tally[v] || 0) + 1; });
        const top = Object.entries(tally).sort((a, c) => c[1] - a[1])[0];
        const own = Object.entries(pl.sus)[0];
        if (top) target = top[0]; else if (own) target = own[0]; else if (Math.random() < .3) { const o = U.pick(Object.values(S.players).filter(o => o.alive && o.role === 'crew')); if (o) target = o.id; }
      }
      hostAction(b.id, { k: 'vote', target });
    }
  }
}
function botsHearChat(speaker, text) {
  const low = text.toLowerCase();
  for (const o of Object.values(S.players)) {
    if (o.id === speaker.id || !o.alive || o.name.length < 2) continue;
    if (!low.includes(o.name.toLowerCase())) continue;
    for (const b of Object.values(S.players)) {
      if (!b.isBot || !b.alive || b.id === o.id || b.role !== 'crew') continue;
      if (b.ai.plan) b.ai.plan.sus[o.id] = (b.ai.plan.sus[o.id] || 0) + 1.5;
    }
  }
}

// ---------- Snapshot für einen Betrachter ----------
function buildSnap(vid) {
  const t = now(), me = S.players[vid], imp = me && me.role === 'imp', end = S.phase === 'end';
  const m = S.meeting;
  return {
    t: 'snap', phase: S.phase, code: S.code, settings: S.settings,
    players: Object.values(S.players).map(p => ({
      id: p.id, name: p.name, color: p.color, species: p.species, isBot: p.isBot,
      x: Math.round(p.x), y: Math.round(p.y), floor: p.floor, facing: p.facing, moving: p.moving, alive: p.alive,
      inVent: (imp || p.id === vid) ? p.inVent : (p.inVent ? 1 : null),
      imp: (end || (imp && p.role === 'imp')) ? p.role === 'imp' : undefined,
    })),
    bodies: S.bodies,
    meeting: m && {
      callerName: m.callerName, callerColor: m.callerColor, body: m.body && { name: m.body.name, color: m.body.color, room: m.body.room },
      left: Math.max(0, m.until - t), voted: Object.keys(m.votes), myVote: m.votes[vid], chat: m.chat,
      result: S.phase === 'result' || S.phase === 'eject' ? m.result : null,
    },
    phaseLeft: Math.max(0, S.phaseUntil - t),
    eject: S.phase === 'eject' ? { ...S.eject, wasImp: S.settings.confirm ? S.eject.wasImp : undefined } : null,
    winner: S.winner,
    sab: { lights: S.sab.lights, liftLeft: Math.max(0, S.sab.liftUntil - t), cdLeft: Math.max(0, S.sab.cdUntil - t) },
    prog: S.prog, emergencyLeft: Math.max(0, S.emergencyReady - t),
    you: me ? { id: vid, role: me.role, tasks: me.tasks, killLeft: Math.max(0, me.killCdUntil - t), emergencyUsed: me.emergencyUsed, epoch: me.epoch, x: me.x, y: me.y, floor: me.floor, alive: me.alive, inVent: me.inVent } : null,
  };
}
