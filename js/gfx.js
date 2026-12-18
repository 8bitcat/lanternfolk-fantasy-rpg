// Ritytan och grundgrafiken för Lanternfolk: Fantasy RPG. Canvas i heltalsskala, logisk bredd 216–264, stående.
// Drömgården-stilen (grafikstilar/dromgarden): 1 bildpunkt = 1 spelpixel överallt, varma ramper, sel-out-kontur,
// pergament i träram och knappar som plattor med en läpp. Allt ritas i koden – inga bildfiler.
import { text, textW } from './font.js';

// Drömgårdens ramper (ljus → mörk) + konceptets accenter (plommon, kricka, glöd)
export const PAL = {
  kontur: '#2a1c1e', ink: '#3a2622', ink2: '#5a3e30', plum0: '#2a1d2e', plum1: '#3c2a3e', plum2: '#54405a',
  tra0: '#e8b878', tra1: '#c98e52', tra2: '#a46a3a', tra3: '#7c4a2a', tra4: '#56321e',
  pap0: '#fff4dc', pap1: '#f2e0b8', pap2: '#e0c890', pap3: '#c8a468', pap4: '#9c7a48',
  sten0: '#d8d0c0', sten1: '#b0a898', sten2: '#8a8278', sten3: '#645e58', sten4: '#443e3c',
  gul0: '#fff0a0', gul1: '#f6d050', gul2: '#d8a030', gul3: '#a87020',
  rod0: '#ff9a84', rod1: '#e8604c', rod2: '#c23e3a', rod3: '#8c2636',
  gras0: '#a8d65a', gras1: '#86c04a', gras2: '#67a63e', gras3: '#4c8a36', gras4: '#386c2e',
  vat0: '#a8e4f0', vat1: '#6cc4e4', vat2: '#3e9ad0', vat3: '#2a70b0', vat4: '#1e4c84',
  kri0: '#9ad4cc', kri1: '#6cb8b0', kri2: '#4f9d9a', kri3: '#36706e',
  glod0: '#ffb070', glod1: '#f0843c', glod2: '#d9532b', glod3: '#9a3420',
  lila0: '#e0b8f0', lila1: '#a874d0', lila2: '#7a4ca8', lila3: '#52307c',
  bla0: '#b8d8ff', bla1: '#5a90dc', bla2: '#3d6cb8', bla3: '#284a88',
  vit: '#fff8ec', vit1: '#f0e4cc', vit2: '#d8c8ac',
  skugga: 'rgba(30,26,20,0.26)',
  // Lanternfolk: nattens blå ramp (konceptets #141a33, #3e5a7a) och lyktans gula (#f7e7b4, #f5a623), mossgrönt #7ac74f
  natt0: '#7c98b8', natt1: '#56749a', natt2: '#3e5a7a', natt3: '#28385c', natt4: '#1c2646', natt5: '#141a33',
  lykt0: '#fff6d8', lykt1: '#f7e7b4', lykt2: '#f5c860', lykt3: '#f5a623', lykt4: '#c87818', mossa: '#7ac74f',
};

export const cv = document.getElementById('game');
export const ctx = cv.getContext('2d');
// V: logisk storlek, skala, säkra marginaler (notch/hemindikator) och innehållskolumnen (högst 264 bred)
export const V = { W: 216, H: 400, S: 5, top: 0, bot: 0, cx: 0, cw: 216 };

let probe = null;
function insets() {
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
    document.body.appendChild(probe);
  }
  const cs = getComputedStyle(probe);
  return { top: parseFloat(cs.paddingTop) || 0, bot: parseFloat(cs.paddingBottom) || 0 };
}
export function resize() {
  const dpr = window.devicePixelRatio || 1, iw = window.innerWidth, ih = window.innerHeight;
  const dw = Math.round(iw * dpr), dh = Math.round(ih * dpr);
  const S = Math.max(1, Math.min(Math.floor(dw / 216), Math.floor(dh / 400)));
  V.S = S; V.W = Math.ceil(dw / S); V.H = Math.ceil(dh / S);
  cv.width = V.W; cv.height = V.H;
  cv.style.width = (V.W * S / dpr) + 'px'; cv.style.height = (V.H * S / dpr) + 'px';
  ctx.imageSmoothingEnabled = false;
  const ins = insets();
  let top = ins.top, bot = ins.bot;
  const native = !!window.Capacitor?.isNativePlatform?.();
  if (native && top === 0 && ih / iw > 2) { top = 50; bot = 30; }
  const q = new URLSearchParams(location.search);
  if (q.has('notch')) { top = 59; bot = 34; }
  V.top = Math.ceil(top * dpr / S); V.bot = Math.ceil(bot * dpr / S);
  V.cw = Math.min(V.W, 264); V.cx = Math.floor((V.W - V.cw) / 2);
}

// ---------- små hjälpare ----------
export function rect(c, x, y, w, h, col) { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
export function px(c, x, y, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 1, 1); }
export const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const rnd = (n) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
export function blit(c, img, x, y) { if (img) c.drawImage(img, Math.round(x), Math.round(y)); }
// samma sak spegelvänd (figurer som går åt vänster, a1)
export function blitF(c, img, x, y, flip) { if (!img) return; if (!flip) { blit(c, img, x, y); return; } c.save(); c.translate(Math.round(x) + img.width, Math.round(y)); c.scale(-1, 1); c.drawImage(img, 0, 0); c.restore(); }
// markskugga (platt ellips, varm)
export function shadow(c, cx, cy, rx, ry = 2) {
  c.fillStyle = PAL.skugga;
  for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / ((ry + 0.5) * (ry + 0.5))))); if (w > 0) c.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1); }
}

// ---------- paneler ----------
// kind: 'pap' (pergament med hörnprydnad) | 'note' (lapp på tavlan) | 'wood' (träskylt) | 'dark' (kväll/låst) | 'teal' | 'gold'
const PANEL = {
  pap: { a: PAL.pap0, b: PAL.pap1, edge: PAL.tra4, hi: PAL.vit, lo: PAL.pap2, orn: PAL.pap3 },
  note: { a: PAL.pap1, b: PAL.pap0, edge: PAL.tra4, hi: PAL.pap0, lo: PAL.pap2, orn: 0 },
  wood: { a: PAL.tra2, b: PAL.tra3, edge: PAL.kontur, hi: PAL.tra1, lo: PAL.tra3, orn: PAL.tra0 },
  dark: { a: PAL.natt3, b: PAL.natt4, edge: PAL.kontur, hi: PAL.natt2, lo: PAL.natt4, orn: PAL.natt2 },
  night: { a: PAL.natt3, b: PAL.natt4, edge: PAL.natt5, hi: PAL.natt1, lo: PAL.natt4, orn: PAL.lykt3 },
  teal: { a: PAL.kri1, b: PAL.kri2, edge: PAL.kri3, hi: PAL.kri0, lo: PAL.kri2, orn: PAL.kri0 },
  gold: { a: PAL.lykt1, b: PAL.lykt2, edge: PAL.lykt4, hi: PAL.lykt0, lo: PAL.lykt2, orn: PAL.lykt3 },
};
export function panel(c, x, y, w, h, kind = 'pap') {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const K = PANEL[kind] || PANEL.pap;
  rect(c, x + 1, y + h, w - 1, 1, PAL.skugga);
  rect(c, x + 1, y, w - 2, h, K.edge); rect(c, x, y + 1, w, h - 2, K.edge);
  rect(c, x + 1, y + 1, w - 2, h - 2, K.a);
  rect(c, x + 1, y + 1, w - 2, 1, K.hi); rect(c, x + 1, y + 2, 1, h - 4, K.hi);
  rect(c, x + 1, y + h - 3, w - 2, 2, K.lo);
  if (K.orn && w > 30 && h > 24) {   // små hörnprydnader
    for (const [ox, oy, dx, dy] of [[x + 3, y + 3, 1, 1], [x + w - 4, y + 3, -1, 1], [x + 3, y + h - 5, 1, -1], [x + w - 4, y + h - 5, -1, -1]]) {
      px(c, ox, oy, K.orn); px(c, ox + dx, oy, K.orn); px(c, ox, oy + dy, K.orn);
    }
  }
  if (kind === 'wood') for (let py = y + 6; py < y + h - 3; py += 6) rect(c, x + 2, py, w - 4, 1, K.b);
}
// träband (rubrik, flikrad): ett plankband med spikar
export function band(c, x, y, w, h) {
  x = Math.round(x); y = Math.round(y);
  rect(c, x, y, w, h, PAL.natt5);
  rect(c, x, y + 1, w, h - 2, PAL.natt3);
  rect(c, x, y + 1, w, 1, PAL.natt2); rect(c, x, y + h - 3, w, 2, PAL.natt4);
  for (let i = 10; i < w; i += 40) { rect(c, x + i, y + 3, 2, 2, PAL.lykt4); px(c, x + i, y + 3, PAL.lykt2); rect(c, x + i, y + h - 6, 2, 2, PAL.lykt4); px(c, x + i, y + h - 6, PAL.lykt2); }
}
// rubrikband som ett rött bokmärke med text (modaler)
export function ribbon(c, cx, y, label) {
  const tw = textW(label) + 16, x = Math.round(cx - tw / 2);
  rect(c, x - 3, y + 3, 4, 9, PAL.lykt4); rect(c, x + tw - 1, y + 3, 4, 9, PAL.lykt4);
  px(c, x - 3, y + 3, PAL.kontur); px(c, x + tw + 2, y + 3, PAL.kontur);
  rect(c, x, y, tw, 13, PAL.kontur); rect(c, x + 1, y + 1, tw - 2, 11, PAL.lykt3);
  rect(c, x + 1, y + 1, tw - 2, 1, PAL.lykt1); rect(c, x + 1, y + 10, tw - 2, 2, PAL.lykt4);
  text(c, label, cx, y + 2, { align: 'c', color: PAL.natt5 });
}
// framstegsmätare: ram, fyllnad i en ramp, ljus överkant
export function meter(c, x, y, w, h, f, col = 'gul') {
  const R = { lykt: [PAL.lykt1, PAL.lykt3, PAL.lykt4], natt: [PAL.natt0, PAL.natt1, PAL.natt2], gul: [PAL.gul0, PAL.gul1, PAL.gul2], gras: [PAL.gras0, PAL.gras1, PAL.gras3], rod: [PAL.rod0, PAL.rod1, PAL.rod2], kri: [PAL.kri0, PAL.kri1, PAL.kri2], vat: [PAL.vat0, PAL.vat1, PAL.vat3] }[col] || [PAL.gul0, PAL.gul1, PAL.gul2];
  x = Math.round(x); y = Math.round(y);
  rect(c, x, y, w, h, PAL.kontur); rect(c, x + 1, y + 1, w - 2, h - 2, PAL.tra4);
  const fw = Math.round((w - 2) * Math.max(0, Math.min(1, f)));
  if (fw > 0) { rect(c, x + 1, y + 1, fw, h - 2, R[1]); rect(c, x + 1, y + 1, fw, 1, R[0]); if (h > 4) rect(c, x + 1, y + h - 2, fw, 1, R[2]); }
}

export { text, textW };
