// ===== 3D-Ansicht (eigener kleiner WebGL-Renderer, ohne Bibliotheken) =====
// Welt: X = x, Y = Höhe, Z = y der 2D-Karte. Kamera schaut von Süden schräg nach Norden.
const R3 = { gl: null, ok: false, floors: {}, sprites: {}, tried: false, meshes: {} };
const WALL_H = 115, CAM_UP = 540, CAM_BACK = 450;
const DECOR_3D = {
  pult: [38, '#6b5136'], pillar: [WALL_H, '#868a90'], emergency: [32, '#5c4838'], pfoertner: [58, '#6d727b'],
  bench: [20, '#6b5640'], plant: [46, '#3fa857'], counter: [44, '#5e4b3a'], table: [32, '#d8cdb4'], longtable: [30, '#cfc7b6'], readtable: [32, '#9a7650'],
  vitrine: [56, '#3b5566'], skeleton: [16, '#3a312a'], rock: [52, '#7d7468'], shelf: [125, '#4b4336'], workbench: [34, '#6b5a48'],
  boiler: [76, '#7c7f86'], desk: [34, '#bfae8c'], printer: [44, '#c6c8cc'], rack: [130, '#23262b'], poster: [70, '#f4efe2'], wc: [0, '#fff'], sofa: [30, '#2d4ea8'],
};

const VS = `attribute vec3 aPos; attribute vec2 aUV; attribute vec4 aCol; attribute float aKind;
uniform mat4 uMVP; varying vec2 vUV; varying vec4 vCol; varying vec3 vW; varying float vKind;
void main(){ vUV=aUV; vCol=aCol; vW=aPos; vKind=aKind; gl_Position=uMVP*vec4(aPos,1.0); }`;
const FS = `precision mediump float;
uniform sampler2D uTex; uniform sampler2D uVis; uniform vec2 uSize; uniform vec3 uPlayer; uniform float uFog; uniform float uAlpha;
varying vec2 vUV; varying vec4 vCol; varying vec3 vW; varying float vKind;
void main(){
  vec4 c = vCol;
  if (vUV.x >= 0.0) c *= texture2D(uTex, vUV);
  c.a *= uAlpha;
  if (c.a < 0.06) discard;
  if (vKind > 0.5 && vKind < 2.5) {
    float dz = vW.z - uPlayer.z; float dx = abs(vW.x - uPlayer.x);
    if (vW.y > 16.0 && dz > -4.0 && dz < 380.0 && dx < 210.0 - dz * 0.15) discard;
  }
  float vis = 1.0;
  if (uFog > 0.5) vis = texture2D(uVis, clamp(vW.xz / uSize, 0.0, 1.0)).r;
  float light = mix(0.12, 1.0, vis);
  if (vKind > 2.5) light = 1.0;
  gl_FragColor = vec4(c.rgb * light, c.a);
}`;

function r3Init() {
  if (R3.tried) return R3.ok; R3.tried = true;
  const c = $('gl');
  const gl = c.getContext('webgl2', { antialias: true, alpha: false }) || c.getContext('webgl', { antialias: true, alpha: false });
  if (!gl) return false;
  R3.gl = gl; R3.v2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  try {
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    R3.prog = p;
  } catch (e) { console.warn('3D nicht verfügbar', e); return false; }
  const P = R3.prog; gl.useProgram(P);
  R3.loc = {}; for (const a of ['aPos', 'aUV', 'aCol', 'aKind']) R3.loc[a] = gl.getAttribLocation(P, a);
  for (const u of ['uMVP', 'uTex', 'uVis', 'uSize', 'uPlayer', 'uFog', 'uAlpha']) R3.loc[u] = gl.getUniformLocation(P, u);
  gl.uniform1i(R3.loc.uTex, 0); gl.uniform1i(R3.loc.uVis, 1);
  R3.visC = document.createElement('canvas'); R3.vctx = R3.visC.getContext('2d');
  R3.visTex = gl.createTexture();
  R3.dyn = gl.createBuffer(); R3.dyn2 = gl.createBuffer();
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  R3.aniso = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
  R3.ok = true; return true;
}
function mkTex(canvas, mip) {
  const gl = R3.gl;
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (mip && R3.v2) {
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (R3.aniso) gl.texParameterf(gl.TEXTURE_2D, R3.aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(R3.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return t;
}
function hexRGB(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; }

// ---------- Geometrie-Helfer ----------
function geoBuilder() {
  const d = [];
  const v = (x, y, z, u, w, c, k) => d.push(x, y, z, u, w, c[0], c[1], c[2], c[3] ?? 1, k);
  // p: 4 Ecken, uv optional, c: Farbe oder [oben, unten] je Ecke
  const quad = (p, uv, c, k, cBottom) => {
    for (const i of [0, 1, 2, 0, 2, 3]) { const col = cBottom && p[i][1] <= 0.01 ? cBottom : c; v(p[i][0], p[i][1], p[i][2], uv ? uv[i][0] : -1, uv ? uv[i][1] : -1, col, k); }
  };
  return { d, quad };
}
const LIGHT = (() => { const l = [0.35, 1, 0.55], n = Math.hypot(...l); return l.map(x => x / n); })();
function lit(rgb, nx, ny, nz, a = 1) { const s = 0.5 + 0.5 * Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]); return [rgb[0] * s, rgb[1] * s, rgb[2] * s, a]; }
function addBox(G, x, z, w, dp, y0, h, rgb, kind, opt = {}) {
  const x2 = x + w, z2 = z + dp, y1 = y0 + h, a = opt.alpha ?? 1, ao = opt.ao ?? 1;
  const tu = opt.tu;
  G.quad([[x, y1, z], [x2, y1, z], [x2, y1, z2], [x, y1, z2]], tu ? [tu(x, z), tu(x2, z), tu(x2, z2), tu(x, z2)] : null, tu ? [1.06, 1.06, 1.06, a] : lit(opt.top || rgb, 0, 1, 0, a), kind);
  const side = (p, nx, nz) => { const c = lit(rgb, nx, 0, nz, a); G.quad(p, null, c, kind, y0 <= 0.01 ? [c[0] * ao, c[1] * ao, c[2] * ao, a] : null); };
  side([[x, y1, z2], [x2, y1, z2], [x2, y0, z2], [x, y0, z2]], 0, 1);
  side([[x2, y1, z], [x, y1, z], [x, y0, z], [x2, y0, z]], 0, -1);
  side([[x, y1, z], [x, y1, z2], [x, y0, z2], [x, y0, z]], -1, 0);
  side([[x2, y1, z2], [x2, y1, z], [x2, y0, z], [x2, y0, z2]], 1, 0);
}

function buildFloor3D(fk) {
  const F = FLOORS[fk], gl = R3.gl, G = geoBuilder(), GL = geoBuilder();
  if (!floorImg[fk]) floorImg[fk] = renderFloor(fk);
  const tu = (x, z) => [x / F.w, z / F.h];
  G.quad([[0, 0, 0], [F.w, 0, 0], [F.w, 0, F.h], [0, 0, F.h]], [tu(0, 0), tu(F.w, 0), tu(F.w, F.h), tu(0, F.h)], [1, 1, 1, 1], 0);
  const bg = hexRGB(F.ground || F.bg); G.quad([[-4000, -1, -4000], [F.w + 4000, -1, -4000], [F.w + 4000, -1, F.h + 4000], [-4000, -1, F.h + 4000]], null, [bg[0], bg[1], bg[2], 1], 0);
  // Wände: nicht sichtbare Zellen nahe am Gebäude + massive Kerne
  const wall = new Uint8Array(F.gw * F.gh), Rr = 3;
  for (let y = 0; y < F.gh; y++) for (let x = 0; x < F.gw; x++) {
    if (F.vis[y * F.gw + x]) continue;
    let near = false;
    for (let dy = -Rr; dy <= Rr && !near; dy++) for (let dx = -Rr; dx <= Rr; dx++) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < F.gw && ny < F.gh && F.vis[ny * F.gw + nx]) { near = true; break; } }
    if (!near) for (const r of F.solids || []) if (inRect(x * CELL + 5, y * CELL + 5, r)) { near = true; break; }
    wall[y * F.gw + x] = near ? 1 : 0;
  }
  // Wandfarbe je Zelle: Farbe des Raums, zu dem die Wand (von der Kamera aus gesehen) gehört
  const wtop = hexRGB('#3a3c40'), colKey = new Int16Array(F.gw * F.gh).fill(-1);
  const roomOfCell = (x, y) => { if (x < 0 || y < 0 || x >= F.gw || y >= F.gh || !F.vis[y * F.gw + x]) return -2; return F.rid[y * F.gw + x]; };
  for (let y = 0; y < F.gh; y++) for (let x = 0; x < F.gw; x++) {
    if (!wall[y * F.gw + x]) continue;
    let rid = -1;
    for (const [dx, dy] of [[0, 1], [0, 2], [0, 3], [0, 4], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1], [0, -2], [0, -3]]) { const r = roomOfCell(x + dx, y + dy); if (r >= 0) { rid = r; break; } }
    colKey[y * F.gw + x] = rid;
  }
  const colOf = rid => hexRGB(rid >= 0 ? wallColorOf(F.rooms[rid]) : '#a9a8a2');
  for (let y = 0; y < F.gh; y++) {
    let x = 0;
    while (x < F.gw) {
      if (!wall[y * F.gw + x]) { x++; continue; }
      const s = x, key = colKey[y * F.gw + x]; while (x < F.gw && wall[y * F.gw + x] && colKey[y * F.gw + x] === key) x++;
      addBox(G, s * CELL, y * CELL, (x - s) * CELL, CELL, 0, WALL_H, colOf(key), 1, { top: wtop, ao: 0.62 });
    }
  }
  // Gerillte Wandverkleidung an den Hörsaalfluren
  for (let y = 0; y < F.gh - 1; y++) for (let x = 0; x < F.gw; x++) {
    if (!wall[y * F.gw + x]) continue; const r = roomOfCell(x, y + 1); if (r < 0) continue; const room = F.rooms[r];
    if (room.f !== 'klinker' || room.wall) continue;
    for (let i = 0; i < CELL; i += 5) addBox(G, x * CELL + i, (y + 1) * CELL, 2.5, 2.5, 3, WALL_H - 12, hexRGB('#46514c'), 1);
  }
  // Möbel und Einbauten (Oberseite zeigt das Bild aus der Kartentextur)
  for (const d of F.decor) {
    const m = DECOR_3D[d.t];
    if (d.t === 'seats') { // ansteigende Reihen
      const h = 16 + (d.tier || 1) * 7;
      addBox(G, d.x, d.y, d.w, d.h, 0, h, hexRGB('#4a3524'), 2, { tu, ao: 0.6 });
    } else if (m && d.block && m[0] > 0) addBox(G, d.x, d.y, d.w, d.h, 0, m[0], hexRGB(m[1]), 2, { tu, ao: 0.6 });
    else if (d.t === 'hsign') {
      const uv = [tu(d.x, d.y), tu(d.x + d.w, d.y), tu(d.x + d.w, d.y + d.h), tu(d.x, d.y + d.h)];
      if (d.top) G.quad([[d.x, WALL_H + 0.6, d.y], [d.x + d.w, WALL_H + 0.6, d.y], [d.x + d.w, WALL_H + 0.6, d.y + d.h], [d.x, WALL_H + 0.6, d.y + d.h]], uv, [1.15, 1.15, 1.15, 1], 2);
      else {
        let fz = d.y + d.h; while (!visAt(F, d.x + d.w / 2, fz + 1) && fz < d.y + 60) fz += 2; fz += 3.2;
        const y1 = d.band ? WALL_H - 8 : 96, y0 = d.band ? y1 - 22 : y1 - d.h * 1.25;
        G.quad([[d.x, y1, fz], [d.x + d.w, y1, fz], [d.x + d.w, y0, fz], [d.x, y0, fz]], uv, [1.15, 1.15, 1.15, 1], 2);
      }
    } else if (d.t === 'balustrade') {
      addBox(GL, d.x, d.y, d.w, d.h, 0, 52, [0.3, 0.95, 0.95], 3, { alpha: 0.5 });
      addBox(G, d.x, d.y, d.w, d.h, 52, 3, hexRGB('#c8f6f6'), 2);
    } else if (d.t === 'doorleaf') addBox(G, d.x, d.y, d.w, d.h, 0, 92, hexRGB('#5f6f7d'), 2);
    else if (d.t === 'board' && !d.vert) {
      const th = d.h + 6, back = !d.flip, z = back ? d.y + 1.5 : d.y + d.h + 4;
      const uv = [tu(d.x, d.y), tu(d.x + d.w, d.y), tu(d.x + d.w, d.y + th), tu(d.x, d.y + th)];
      if (back) G.quad([[d.x, 85, z], [d.x + d.w, 85, z], [d.x + d.w, 30, z], [d.x, 30, z]], uv, [1.1, 1.1, 1.1, 1], 2);
      else addBox(G, d.x, d.y + 4, d.w, 8, 30, 52, hexRGB('#1f4434'), 2);
    } else if (d.t === 'liftdoor') {
      const col = hexRGB(d.closed ? '#7b8087' : '#b4bcc6');
      if (!d.vert) { G.quad([[d.x, 92, d.y + 1.5], [d.x + d.w, 92, d.y + 1.5], [d.x + d.w, 1, d.y + 1.5], [d.x, 1, d.y + 1.5]], null, lit(col, 0, 0, 1), 2); }
      else { const roomLeft = visAt(F, d.x - 6, d.y + d.h / 2); const x = roomLeft ? d.x - 0.5 : d.x + d.w + 0.5; G.quad([[x, 92, d.y], [x, 92, d.y + d.h], [x, 1, d.y + d.h], [x, 1, d.y]], null, lit(col, roomLeft ? -1 : 1, 0, 0), 2); }
    } else if (d.t === 'stairs') { // Stufen als Treppe nach oben/unten
      const n = Math.floor(d.h / 14);
      for (let i = 0; i < n; i++) { const hh = d.down ? 4 : Math.max(4, (n - i) * 6); addBox(G, d.x, d.y + i * 14, d.w, 14, 0, hh, hexRGB('#8a8e95'), 2, { tu }); }
    }
  }
  // Galerien: Brüstung außen; Fenster: Brüstung + Glas
  for (const r of F.rooms) if (r.f === 'gallery') {
    const t = 6, hgt = 34, c = hexRGB('#7c7f85');
    if (r.w > r.h) { addBox(G, r.x, r.y, r.w, t, 0, hgt, c, 2); addBox(G, r.x, r.y + r.h - t, r.w, t, 0, hgt, c, 2); }
    else { addBox(G, r.x, r.y, t, r.h, 0, hgt, c, 2); addBox(G, r.x + r.w - t, r.y, t, r.h, 0, hgt, c, 2); }
  }
  for (const w of F.windows) {
    addBox(G, w.x, w.y, w.w, w.h, 0, 30, hexRGB('#9a9a94'), 1, { ao: 0.6 });
    addBox(G, w.x, w.y, w.w, w.h, WALL_H - 10, 10, hexRGB('#9a9a94'), 1);
    addBox(GL, w.x + w.w * 0.3, w.y + w.h * 0.3, Math.max(2, w.w * 0.4), Math.max(2, w.h * 0.4), 30, WALL_H - 40, [0.6, 0.82, 0.95], 1, { alpha: 0.28 });
    const long = Math.max(w.w, w.h);
    for (let i = 0; i < long; i += 52) { if (w.w > w.h) addBox(G, w.x + i, w.y, 4, w.h, 30, WALL_H - 40, hexRGB('#4b5660'), 1); else addBox(G, w.x, w.y + i, w.w, 4, 30, WALL_H - 40, hexRGB('#4b5660'), 1); }
  }
  for (const d of F.decor) if (d.t === 'glassdoor') addBox(GL, d.x, d.y, d.w, d.h, 0, 100, [0.6, 0.85, 0.97], 1, { alpha: 0.3 });
  const mk = arr => { const a = new Float32Array(arr); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); return { buf: b, n: a.length / 10 }; };
  R3.floors[fk] = { solid: mk(G.d), glass: mk(GL.d), tex: mkTex(floorImg[fk], true) };
}
function bindAttribs(buf) {
  const gl = R3.gl, L = R3.loc, S4 = 40; gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.enableVertexAttribArray(L.aPos); gl.vertexAttribPointer(L.aPos, 3, gl.FLOAT, false, S4, 0);
  gl.enableVertexAttribArray(L.aUV); gl.vertexAttribPointer(L.aUV, 2, gl.FLOAT, false, S4, 12);
  gl.enableVertexAttribArray(L.aCol); gl.vertexAttribPointer(L.aCol, 4, gl.FLOAT, false, S4, 20);
  gl.enableVertexAttribArray(L.aKind); gl.vertexAttribPointer(L.aKind, 1, gl.FLOAT, false, S4, 36);
}

// ---------- 3D-Dinos aus Körpern ----------
// Teile im lokalen System: x = vorwärts, y = hoch, z = seitlich. [x, y, z, länge, höhe, breite, farbe, gruppe]
function dinoParts(hex, species) {
  const C = hexRGB(hex), D = C.map(v => v * 0.68), L = C.map(v => Math.min(1, v * 0.45 + 0.55)), W = [0.96, 0.95, 0.9], K = [0.08, 0.08, 0.1];
  const P = [];
  const add = (x, y, z, l, h, b, c, grp = 0) => P.push([x, y, z, l, h, b, c, grp]);
  const slim = species === 'raptor' ? 0.82 : 1;
  add(-15, 15, -11 * slim, 32, 22, 22 * slim, C);                 // Körper
  add(-8, 13, -8 * slim, 20, 5, 16 * slim, L);                    // Bauch
  add(-30, 20, -7, 16, 12, 14, C); add(-44, 23, -4, 15, 7, 8, D); // Schwanz
  add(-6, 0, -9, 8, 15, 7, D, 1); add(-6, 0, 2, 8, 15, 7, D, 2);  // Beine
  let hx = 12, hy = 30, hs = 1;
  if (species === 'rex') { hs = 1.25; }
  if (species === 'bronto') { add(10, 30, -5, 9, 30, 10, C); hx = 14; hy = 56; hs = 0.85; }
  if (species === 'raptor') { hs = 0.9; }
  if (species === 'ankylo') { hx = 14; hy = 22; hs = 0.85; }
  add(hx, hy, -9 * hs, 18 * hs, 15 * hs, 18 * hs, C);             // Kopf
  add(hx + 16 * hs, hy, -6 * hs, 10 * hs, 9 * hs, 12 * hs, C);    // Schnauze
  add(hx + 7 * hs, hy + 7 * hs, -9.6 * hs, 6 * hs, 6 * hs, 2, W); add(hx + 7 * hs, hy + 7 * hs, 7.6 * hs, 6 * hs, 6 * hs, 2, W); // Augen
  add(hx + 10 * hs, hy + 8 * hs, -10.4 * hs, 3 * hs, 3.5 * hs, 1.5, K); add(hx + 10 * hs, hy + 8 * hs, 8.9 * hs, 3 * hs, 3.5 * hs, 1.5, K);
  add(10, 18, -12, 7, 4, 3, D); add(10, 18, 9, 7, 4, 3, D);      // Ärmchen
  if (species === 'rex') for (let i = 0; i < 3; i++) add(hx + 17 * hs + i * 3.4, hy - 1.5, -5, 2, 2.5, 10, W);
  if (species === 'trike') {
    add(hx - 5, hy - 4, -16, 5, 24, 32, D);                       // Nackenschild
    add(hx + 8, hy + 14, -8, 3, 10, 3, W); add(hx + 8, hy + 14, 5, 3, 10, 3, W); add(hx + 22, hy + 8, -1.5, 3, 7, 3, W);
  }
  if (species === 'ankylo') {
    const sp = [0.94, 0.9, 0.78];
    for (let i = 0; i < 4; i++) for (const zz of [-9, -3, 3]) add(-13 + i * 7.5, 37, zz, 5, 3, 5, D);
    for (let i = 0; i < 3; i++) { add(-10 + i * 9, 22, -15, 4, 4, 4, sp); add(-10 + i * 9, 22, 11, 4, 4, 4, sp); }
    add(-60, 21, -6, 10, 10, 12, D);
  }
  if (species === 'stego') { const o = [0.91, 0.64, 0.23]; for (let i = 0; i < 4; i++) add(-14 + i * 7, 35, -1.5, 5, i === 0 || i === 3 ? 8 : 12, 3, o); add(-48, 26, -1, 4, 6, 2, W); }
  if (species === 'raptor') { const yel = [1, 0.83, 0.3]; for (let i = 0; i < 3; i++) add(hx - 4 - i * 4, hy + 12 - i * 2, -1.5, 4, 6, 3, yel); }
  return P;
}
function pushDino(out, p, x, z, ang, phase, moving, hex, species, alpha) {
  const key = hex + species; const parts = R3.meshes[key] || (R3.meshes[key] = dinoParts(hex, species));
  const ca = Math.cos(ang), sa = Math.sin(ang), sc = 1.15;
  const sw = moving ? Math.sin(phase * 10) : 0, bob = moving ? Math.abs(sw) * 2 : 0;
  const T = (lx, ly, lz) => [x + (lx * ca - lz * sa) * sc, ly * sc, z + (lx * sa + lz * ca) * sc];
  for (const [px, py, pz, l, h, b, c, grp] of parts) {
    let ox = 0, oy = grp ? 0 : bob; if (grp === 1) ox = sw * 5; if (grp === 2) ox = -sw * 5;
    const x0 = px + ox, x1 = x0 + l, y0 = py + oy, y1 = y0 + h, z0 = pz, z1 = pz + b;
    const faces = [
      [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], 0, 1, 0],
      [[x0, y1, z1], [x1, y1, z1], [x1, y0, z1], [x0, y0, z1], 0, 0, 1],
      [[x1, y1, z0], [x0, y1, z0], [x0, y0, z0], [x1, y0, z0], 0, 0, -1],
      [[x1, y1, z1], [x1, y1, z0], [x1, y0, z0], [x1, y0, z1], 1, 0, 0],
      [[x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [x0, y0, z0], -1, 0, 0],
    ];
    for (const [a, b2, c2, d2, nx, ny, nz] of faces) {
      const wnx = nx * ca - nz * sa, wnz = nx * sa + nz * ca;
      const col = lit(c, wnx, ny, wnz, alpha);
      const q = [T(...a), T(...b2), T(...c2), T(...d2)];
      for (const i of [0, 1, 2, 0, 2, 3]) out.push(q[i][0], q[i][1], q[i][2], -1, -1, col[0], col[1], col[2], col[3], 3);
    }
  }
}
function pushShadow(out, x, z, r) {
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
    out.push(x, 0.6, z, -1, -1, 0, 0, 0, 0.3, 3, x + Math.cos(a0) * r, 0.6, z + Math.sin(a0) * r * 0.7, -1, -1, 0, 0, 0, 0, 3, x + Math.cos(a1) * r, 0.6, z + Math.sin(a1) * r * 0.7, -1, -1, 0, 0, 0, 0, 3);
  }
}
function fossilSprite(color) {
  const key = 'f|' + color; if (R3.sprites[key]) return R3.sprites[key];
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'); g.scale(2, 2); drawFossil(g, 32, 24, COLOR_HEX[color]);
  return (R3.sprites[key] = mkTex(c, false));
}

// ---------- Matrizen ----------
function m4persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2), nf = 1 / (n - f); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]; }
function m4look(e, c, up) {
  let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2]; let l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
  let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx; l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1];
}
function m4mul(a, b) { const o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
function project(M, x, y, z) {
  const cx = M[0] * x + M[4] * y + M[8] * z + M[12], cy = M[1] * x + M[5] * y + M[9] * z + M[13], cw = M[3] * x + M[7] * y + M[11] * z + M[15];
  if (cw <= 0) return null; return [(cx / cw * 0.5 + 0.5) * W, (1 - (cy / cw * 0.5 + 0.5)) * H];
}
function lerpAng(a, b, t) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * t; }

// ---------- Zeichnen ----------
function render3d(dt, list) {
  const gl = R3.gl, L = R3.loc, F = FLOORS[me.floor];
  const c = $('gl'); if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; }
  if (!R3.floors[me.floor]) buildFloor3D(me.floor);
  const FL = R3.floors[me.floor];
  const vw = Math.ceil(F.w / 8), vh = Math.ceil(F.h / 8);
  if (R3.visC.width !== vw || R3.visC.height !== vh) { R3.visC.width = vw; R3.visC.height = vh; }
  gl.viewport(0, 0, c.width, c.height);
  const bg = hexRGB(F.ground || F.bg); gl.clearColor(bg[0] * 0.5, bg[1] * 0.5, bg[2] * 0.5, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const asp = c.width / c.height, k = asp < 1 ? 1.45 : asp < 1.3 ? 1.15 : 1;
  const eye = [me.x, CAM_UP * k, me.y + CAM_BACK * k], tgt = [me.x, 0, me.y - 30];
  const M = m4mul(m4persp(0.82, asp, 20, 9000), m4look(eye, tgt, [0, 1, 0]));
  R3.M = M;
  gl.useProgram(R3.prog);
  gl.uniformMatrix4fv(L.uMVP, false, new Float32Array(M));
  gl.uniform2f(L.uSize, F.w, F.h); gl.uniform3f(L.uPlayer, me.x, 0, me.y); gl.uniform1f(L.uAlpha, 1);
  // Sichtmaske
  const vc = R3.vctx;
  if (rays) {
    vc.setTransform(1, 0, 0, 1, 0, 0); vc.fillStyle = '#000'; vc.fillRect(0, 0, vw, vh);
    vc.setTransform(1 / 8, 0, 0, 1 / 8, 0, 0);
    const gr = vc.createRadialGradient(me.x, me.y, visR * 0.55, me.x, me.y, visR); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#000');
    vc.fillStyle = gr; vc.beginPath();
    for (let i = 0; i < NR; i++) { const a = i / NR * Math.PI * 2; const px = me.x + Math.cos(a) * (rays[i] + 16), py = me.y + Math.sin(a) * (rays[i] + 16); i ? vc.lineTo(px, py) : vc.moveTo(px, py); }
    vc.closePath(); vc.fill();
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, R3.visTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, R3.visC);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1f(L.uFog, 1);
  } else gl.uniform1f(L.uFog, 0);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, FL.tex);
  bindAttribs(FL.solid.buf); gl.drawArrays(gl.TRIANGLES, 0, FL.solid.n);
  // Dinos (3D-Körper) und Schatten
  const solid = [], trans = [];
  const imp = V.you && V.you.role === 'imp';
  for (const [p, r] of list) {
    if (r.px === undefined) { r.px = r.x; r.py = r.y; r.ang = r.facing < 0 ? Math.PI : 0; }
    const dx = r.x - r.px, dz = r.y - r.py;
    if (Math.hypot(dx, dz) > 0.6) r.ang = lerpAng(r.ang, Math.atan2(dz, dx), Math.min(1, dt * 14));
    r.px = r.x; r.py = r.y;
    const ghost = !p.alive;
    if (!ghost) pushShadow(trans, r.x, r.y, 26);
    pushDino(ghost ? trans : solid, p, r.x, r.y + (ghost ? 0 : 0), r.ang, r.anim || 0, r.moving, COLOR_HEX[p.color], p.species, ghost ? 0.45 : 1);
  }
  gl.uniform1f(L.uFog, 0);
  if (solid.length) { gl.bindBuffer(gl.ARRAY_BUFFER, R3.dyn); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(solid), gl.DYNAMIC_DRAW); bindAttribs(R3.dyn); gl.drawArrays(gl.TRIANGLES, 0, solid.length / 10); }
  // Fossilien als liegende Bilder
  const fos = [];
  for (const b of V.bodies) if (b.floor === me.floor && seen(b.x, b.y)) fos.push(b);
  if (fos.length) {
    const data = [];
    for (const b of fos) { const x0 = b.x - 46, x1 = b.x + 46, z0 = b.y - 20, z1 = b.y + 26; const q = [[x0, 2, z0, 0, 0], [x1, 2, z0, 1, 0], [x1, 26, z1, 1, 1], [x0, 26, z1, 0, 1]]; for (const i of [0, 1, 2, 0, 2, 3]) data.push(q[i][0], q[i][1], q[i][2], q[i][3], q[i][4], 1, 1, 1, 1, 3); }
    gl.bindBuffer(gl.ARRAY_BUFFER, R3.dyn2); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW); bindAttribs(R3.dyn2);
    fos.forEach((b, i) => { gl.bindTexture(gl.TEXTURE_2D, fossilSprite(b.color)); gl.drawArrays(gl.TRIANGLES, i * 6, 6); });
    gl.bindTexture(gl.TEXTURE_2D, FL.tex);
  }
  // Durchsichtiges: Glas, Schatten, Geister
  gl.depthMask(false);
  gl.uniform1f(L.uFog, rays ? 1 : 0);
  bindAttribs(FL.glass.buf); gl.drawArrays(gl.TRIANGLES, 0, FL.glass.n);
  gl.uniform1f(L.uFog, 0);
  if (trans.length) { gl.bindBuffer(gl.ARRAY_BUFFER, R3.dyn); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(trans), gl.DYNAMIC_DRAW); bindAttribs(R3.dyn); gl.drawArrays(gl.TRIANGLES, 0, trans.length / 10); }
  gl.depthMask(true);
  // Überlagerung: Namen, Markierungen
  const o = $('ov'); if (o.width !== cv.width || o.height !== cv.height) { o.width = cv.width; o.height = cv.height; }
  const g = o.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
  g.textAlign = 'center'; g.font = 'bold 13px system-ui, sans-serif';
  for (const [p, r] of list) {
    const pt = project(M, r.x, p.species === 'bronto' ? 95 : 72, r.y); if (!pt) continue;
    g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.75)'; g.strokeText(p.name, pt[0], pt[1]);
    g.fillStyle = p.imp && imp ? '#ff4d4d' : '#fff'; g.fillText(p.name, pt[0], pt[1]);
  }
  const tt = performance.now() / 1000;
  const mark = (x, z, col, txt) => { const pt = project(M, x, 100 + Math.sin(tt * 4) * 6, z + 4); if (!pt) return; g.fillStyle = col; g.beginPath(); g.arc(pt[0], pt[1], 12, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#1b1b1b'; g.font = 'bold 15px system-ui'; g.textBaseline = 'middle'; g.fillText(txt, pt[0], pt[1] + 1); g.textBaseline = 'alphabetic'; g.font = 'bold 13px system-ui'; };
  if (V.you && V.phase === 'play') {
    if (V.you.role === 'crew') for (const tk of V.you.tasks) { if (tk.done || localDone.has(tk.s)) continue; const st = STATION_BY_ID[tk.s]; if (st.floor === me.floor) mark(st.x, st.y, '#ffd84d', '!'); }
    if (V.sab.lights && me.floor === 'EG') mark(FUSEBOX.x, FUSEBOX.y, '#ff5a5a', '⚡');
    if (imp && V.you.alive) for (const v of Object.values(VENTS)) if (v.floor === me.floor) { const pt = project(M, v.x, 0, v.y); if (pt) { g.strokeStyle = 'rgba(255,60,60,.8)'; g.lineWidth = 3; g.strokeRect(pt[0] - 18, pt[1] - 10, 36, 20); } }
  }
}
