// ===== Hilfsfunktionen =====
const U = {
  rand: (a, b) => a + Math.random() * (b - a),
  randi: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
  pick: arr => arr[Math.floor(Math.random() * arr.length)],
  shuffle(arr) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; },
  clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  dist: (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by),
  lerp: (a, b, t) => a + (b - a) * t,
  esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  shade(hex, f) { // f<0 dunkler, f>0 heller
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
    return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
  },
  code(n = 5) { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < n; i++) s += c[Math.floor(Math.random() * c.length)]; return s; },
  segCross(a, b, c, d) { // echte Kreuzung zweier Strecken (ohne gemeinsame Endpunkte)
    const o = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
    if (a === c || a === d || b === c || b === d) return false;
    return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
  },
  gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; },
  isPrime(n) { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; },
  mod: (a, m) => ((a % m) + m) % m,
};

const COLORS = [
  { id: 'rot', hex: '#e2413b', name: 'Rot' }, { id: 'blau', hex: '#2f6fe0', name: 'Blau' },
  { id: 'gruen', hex: '#2fa84f', name: 'Grün' }, { id: 'pink', hex: '#ee6fb8', name: 'Pink' },
  { id: 'orange', hex: '#f08a24', name: 'Orange' }, { id: 'gelb', hex: '#f2d33b', name: 'Gelb' },
  { id: 'schwarz', hex: '#3d4048', name: 'Schwarz' }, { id: 'weiss', hex: '#e9edf2', name: 'Weiß' },
  { id: 'lila', hex: '#8a4fd8', name: 'Lila' }, { id: 'braun', hex: '#8b5a2b', name: 'Braun' },
  { id: 'cyan', hex: '#33d1d6', name: 'Cyan' }, { id: 'limette', hex: '#9be04a', name: 'Limette' },
];
const COLOR_HEX = Object.fromEntries(COLORS.map(c => [c.id, c.hex]));
const SPECIES = [
  { id: 'rex', name: 'T-Rex' }, { id: 'trike', name: 'Triceratops' }, { id: 'stego', name: 'Stegosaurus' },
  { id: 'bronto', name: 'Brachiosaurus' }, { id: 'raptor', name: 'Velociraptor' }, { id: 'ankylo', name: 'Ankylosaurus' },
];
const BOT_NAMES = ['Rexi', 'Trici', 'Stegi', 'Bronti', 'Raptorina', 'Ankylo', 'Dipli', 'Spino', 'Pachy', 'Iggy', 'Compsi', 'Archie', 'Ptera', 'Allo', 'Mosa', 'Theri'];
