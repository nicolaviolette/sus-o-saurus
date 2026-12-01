// ===== Dino-Grafik (prozedural gezeichnet) =====
function drawDino(g, x, y, hex, species, facing, phase, opt = {}) {
  const f = facing < 0 ? -1 : 1;
  const s = opt.scale || 1;
  g.save();
  g.translate(x, y); g.scale(s * f, s);
  if (opt.alpha != null) g.globalAlpha = opt.alpha;
  const dark = U.shade(hex, -0.35), light = U.shade(hex, 0.35), line = 'rgba(20,15,10,.85)';
  const bob = opt.moving ? Math.abs(Math.sin(phase * 10)) * 2 : 0;
  if (!opt.ghost) { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(0, 1, 17, 5, 0, 0, 7); g.fill(); }
  g.lineWidth = 2; g.strokeStyle = line; g.lineJoin = 'round';
  if (opt.ghost) { // Geister-Dino: halbtransparent, schwebend, ohne Beine
    g.globalAlpha = (opt.alpha ?? 1) * 0.5; g.translate(0, -6 + Math.sin(phase * 3) * 3);
  }
  // Beine
  if (!opt.ghost) {
    const l1 = opt.moving ? Math.sin(phase * 10) * 5 : 0;
    g.fillStyle = dark;
    rr(g, -9 + l1, -10, 7, 11, 2); g.fill(); g.stroke();
    rr(g, 2 - l1, -10, 7, 11, 2); g.fill(); g.stroke();
  }
  g.translate(0, -bob);
  // Schwanz
  g.fillStyle = hex; g.beginPath(); g.moveTo(-10, -20); g.quadraticCurveTo(-26, -18, -32, -8 + Math.sin(phase * 6) * 2); g.quadraticCurveTo(-22, -10, -8, -12); g.closePath(); g.fill(); g.stroke();
  // Stegosaurus-Platten
  if (species === 'stego') { g.fillStyle = '#e9a23b'; for (let i = 0; i < 4; i++) { const px = -14 + i * 7; g.beginPath(); g.moveTo(px - 4, -27 + (i === 0 || i === 3 ? 3 : 0)); g.lineTo(px, -38 + (i === 0 || i === 3 ? 5 : 0)); g.lineTo(px + 4, -27 + (i === 0 || i === 3 ? 3 : 0)); g.closePath(); g.fill(); g.stroke(); } }
  // Körper
  g.fillStyle = hex; g.beginPath(); g.ellipse(0, -19, 15, 11, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = light; g.beginPath(); g.ellipse(4, -15, 8, 5, 0, 0, 7); g.fill();
  if (species === 'ankylo') { // Panzerplatten, Seitenstacheln, Schwanzkeule
    g.fillStyle = dark; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-10 + i * 5, -28 + Math.abs(i - 2) * 1.3, 3.2, 0, 7); g.fill(); g.stroke(); }
    for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(-8 + i * 5.5, -23, 2.4, 0, 7); g.fill(); }
    g.fillStyle = '#efe4c6'; for (const sx of [-13, -5, 3, 10]) { g.beginPath(); g.moveTo(sx - 2.5, -11); g.lineTo(sx, -5); g.lineTo(sx + 2.5, -11); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = dark; g.beginPath(); g.ellipse(-33, -8 + Math.sin(phase * 6) * 2, 6, 4.5, 0, 0, 7); g.fill(); g.stroke();
  }
  // Kopf
  let hx = 13, hy = -30, hr = 9;
  if (species === 'bronto') { g.strokeStyle = line; g.lineWidth = 9; g.beginPath(); g.moveTo(8, -24); g.quadraticCurveTo(14, -38, 14, -46); g.stroke(); g.strokeStyle = hex; g.lineWidth = 6; g.stroke(); g.lineWidth = 2; g.strokeStyle = line; hx = 17; hy = -48; hr = 7; }
  if (species === 'rex') { hr = 10.5; hx = 14; }
  if (species === 'raptor') { hr = 8; hx = 15; hy = -31; }
  if (species === 'ankylo') { hr = 7.5; hx = 15; hy = -24; }
  if (species === 'trike') { // Nackenschild
    g.fillStyle = dark; g.beginPath(); g.arc(hx - 5, hy, 12, Math.PI * 0.5, Math.PI * 1.6); g.closePath(); g.fill(); g.stroke();
  }
  if (species === 'raptor') { g.fillStyle = '#ffd34d'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(hx - 6 - i * 3, hy - 8 + i * 2, 2.5, 6, -0.8, 0, 7); g.fill(); g.stroke(); } }
  g.fillStyle = hex; g.beginPath(); g.ellipse(hx, hy, hr, hr * 0.85, 0, 0, 7); g.fill(); g.stroke();
  // Schnauze
  g.beginPath(); g.ellipse(hx + hr * 0.75, hy + 2, hr * 0.6, hr * 0.45, 0, 0, 7); g.fill(); g.stroke();
  if (species === 'trike') { g.fillStyle = '#f4ecd8'; for (const [ax, ay, l] of [[hx - 1, hy - 6, 9], [hx + 4, hy - 6, 9], [hx + hr + 2, hy - 1, 6]]) { g.beginPath(); g.moveTo(ax - 2, ay); g.lineTo(ax + 3, ay - l); g.lineTo(ax + 3, ay); g.closePath(); g.fill(); g.stroke(); } }
  if (species === 'rex') { g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(hx + 4 + i * 3, hy + 5); g.lineTo(hx + 5.5 + i * 3, hy + 8); g.lineTo(hx + 7 + i * 3, hy + 5); g.fill(); } }
  // Auge
  g.fillStyle = '#fff'; g.beginPath(); g.arc(hx + 1, hy - 2, 3.6, 0, 7); g.fill(); g.lineWidth = 1; g.stroke();
  g.fillStyle = '#111'; g.beginPath(); g.arc(hx + 2, hy - 2, 1.8, 0, 7); g.fill();
  if (opt.imp && opt.showImp) { g.strokeStyle = '#c00'; g.lineWidth = 2; g.beginPath(); g.moveTo(hx - 3, hy - 7); g.lineTo(hx + 5, hy - 4); g.stroke(); }
  // Ärmchen
  g.strokeStyle = line; g.lineWidth = 3; g.beginPath(); g.moveTo(10, -18); g.lineTo(15, -14 + (opt.moving ? Math.sin(phase * 10) * 2 : 0)); g.stroke();
  if (species === 'raptor') { g.lineWidth = 2; g.beginPath(); g.moveTo(5, -2); g.quadraticCurveTo(10, -4, 9, 1); g.stroke(); }
  // Hut-Accessoire: Doktorhut für alle, ist ja eine Uni
  if (opt.hat) { g.fillStyle = '#1b1b1b'; g.fillRect(hx - 9, hy - hr - 4, 18, 4); g.fillRect(hx - 5, hy - hr - 1, 10, 3); g.strokeStyle = '#f2c21b'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(hx + 8, hy - hr - 3); g.lineTo(hx + 10, hy - hr + 6); g.stroke(); }
  g.restore();
}

function drawFossil(g, x, y, hex) {
  // "Leiche" = Fossil-Skelett mit farbigem Halstuch (kinderfreundlich)
  g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(0, 0, 26, 8, 0, 0, 7); g.fill();
  g.strokeStyle = '#3b3126'; g.lineWidth = 6; g.lineCap = 'round';
  const bone = '#f1e6cc';
  const path = () => { g.beginPath(); g.moveTo(-28, -2); g.quadraticCurveTo(-8, -14, 14, -8); };
  path(); g.stroke(); g.strokeStyle = bone; g.lineWidth = 4; path(); g.stroke();
  for (let i = 0; i < 4; i++) {
    const rx = -10 + i * 6;
    g.strokeStyle = '#3b3126'; g.lineWidth = 4; g.beginPath(); g.moveTo(rx, -11); g.quadraticCurveTo(rx + 4, -2, rx, 4); g.stroke();
    g.strokeStyle = bone; g.lineWidth = 2; g.stroke();
  }
  g.fillStyle = bone; g.strokeStyle = '#3b3126'; g.lineWidth = 2;
  g.beginPath(); g.ellipse(20, -10, 9, 6, -.3, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#3b3126'; g.beginPath(); g.arc(22, -12, 1.8, 0, 7); g.fill();
  g.fillStyle = hex; g.beginPath(); g.moveTo(8, -12); g.lineTo(14, -2); g.lineTo(4, -3); g.closePath(); g.fill(); g.stroke();
  g.restore();
}
