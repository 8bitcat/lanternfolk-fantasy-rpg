// Miljöerna i omritningen: stridens scener, nattkartorna, byarna, lägret, vagnarna och effekterna.
import { A, PL, ell, cap, kurva, poly, kant, karta, del, lokal } from './form.js';
import { VILLAGES } from './data.js';
const K = PL.kontur, V = PL.vitt, TRA = PL.tra, ROD = PL.rod, GUL = PL.gul, BLA = PL.bla, GRAS = PL.gras;
const LY = [0xfffbe0, 0xffe896, 0xf8bc3c, 0xd8801e, 0x9a4e1c], GLOD = [0xffc890, 0xfa9448, 0xe0602c, 0xaa3c22, 0x70261e];
const STEN = [0xc4c0c0, 0x98969e, 0x70707e, 0x50505e, 0x363644], SNO = [0xfffdf8, 0xe8f2fa, 0xc4daee, 0x94b4d8, 0x6888b4];
const LOV = [0x8cc46a, 0x5c9c56, 0x3e7a4c, 0x2a5a42, 0x1c3e38], GRAN = [0x5c9870, 0x3e7860, 0x2a5a50, 0x1e4242, 0x162e36], FJARR = [0x3c5680, 0x304670, 0x26385e];
const cache = new Map();
export function spr(key, w, h, fn, outline = true) { let c = cache.get(key); if (!c) { const P = A.Pix(w, h); fn(P); if (outline) P.kontur(); c = P.canvas(); cache.set(key, c); } return c; }
const platt = (P, cx, cy, rx, ry, c, al) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) { const q = 1 - ((y + 0.5 - cy) / ry) ** 2; if (q <= 0) continue; const w = Math.round(rx * Math.sqrt(q)); P.rect(Math.round(cx - w), y, w * 2, 1, c, al); } };

// ---------------------------------------------------------------- naturen
// en gran med grenvåningar, ljus från vänster; sno = snötyngd
function gran(P, x, bas, h, R, sno, r) {
  const v = Math.max(3, Math.round(h / 9)), bw = h * 0.3;
  P.rect(x - 1, bas - Math.round(h * 0.12), 3, Math.round(h * 0.12) + 1, TRA[4]); P.rect(x - 1, bas - Math.round(h * 0.12), 1, Math.round(h * 0.12) + 1, TRA[3]);
  for (let i = v - 1; i >= 0; i--) {
    const top = bas - h + i * (h * 0.8 / v), y2 = top + h * 0.34 + 1, wid = bw * (0.36 + 0.64 * (i + 1) / v);
    for (let y = Math.floor(top); y <= y2; y++) {
      const q = (y - top) / (y2 - top), ww = wid * q + 0.6, tagg = y > y2 - 2;
      for (let xx = Math.round(-ww); xx <= Math.round(ww); xx++) {
        if (tagg && ((xx + 60 + i) % 3 === 0)) continue;
        const s = xx / (ww + 1);
        P.px(x + xx, y, s < -0.45 ? R[0] : s < 0.05 ? R[1] : s < 0.6 ? R[2] : R[3]);
      }
    }
    // skuggan under nästa våning och snön ovanpå grenarna
    if (i > 0) P.rect(Math.round(x - wid * 0.42), Math.round(top + h * 0.1), Math.round(wid * 0.9), 1, R[3]);
    if (sno) for (let xx = Math.round(-wid * 0.9); xx <= wid * 0.7; xx++) { const d = Math.round(Math.abs(xx) * 0.75); if ((xx + 90 + i) % 5) { P.px(x + xx, y2 - 2 - (wid - d > 3 ? 1 : 0) - Math.round((wid - Math.abs(xx)) * 0.35), xx < 0 ? SNO[0] : SNO[2]); if (xx < 2) P.px(x + xx, y2 - 1 - Math.round((wid - Math.abs(xx)) * 0.35), SNO[1]); } }
  }
  if (sno) { P.rect(x - 1, bas - h, 2, 3, SNO[0]); }
  void r;
}
function lovtrad(P, x, bas, s, R, r) {
  cap(P, x, bas - 9 * s, x, bas, 1.6 * s, 2.2 * s, TRA.slice(1));
  for (const [dx, dy, q] of [[4, -11, 5], [-4, -11, 5.4], [0, -16, 6]]) del(P, (L) => ell(L, x + dx * s, bas + dy * s, q * s, q * s * 0.86, R));
  for (let i = 0; i < 6 * s; i++) { const a = r() * 6.3, q = r() * 6 * s; P.px(x + Math.cos(a) * q - 1, bas - 13 * s + Math.sin(a) * q * 0.7, R[r() < 0.5 ? 0 : 3]); }
}
const tuva = (P, x, y, a, b) => { P.px(x, y, b); P.px(x, y - 1, a); P.px(x - 1, y - 1, b); P.px(x - 2, y - 2, a); P.px(x + 1, y - 1, b); P.px(x + 2, y - 2, a); };
const svamp = (P, x, y, C, s = 2) => { P.rect(x, y - s, 2, s + 1, V[1]); ell(P, x + 1, y - s - 0.5, s + 1.4, s + 0.2, C); P.px(x, y - s - 1, V[0]); };

// ---------------------------------------------------------------- himlen: platta band med molnig kant, ljusare mot horisonten
function himmel(P, w, h, H, r, boss) {
  const B = boss ? [0x15142e, 0x1e1a3e, 0x2a2350, 0x3a2e64, 0x523c78] : [0x111731, 0x172142, 0x203058, 0x2c4470, 0x3f5e8a];
  const gr = [0, 0.24, 0.46, 0.66, 0.84];
  P.rect(0, 0, w, h, B[0]);
  for (let i = 1; i < 5; i++) for (let x = 0; x < w; x++) { const y = Math.round(H * gr[i] + Math.sin(x / (17 + i * 5) + i * 2) * 3 + Math.sin(x / 7 + i) * 1.4); P.rect(x, y, 1, h - y, B[i]); }
  for (let i = 0; i < w * H / 170; i++) { const x = Math.floor(r() * w), y = Math.floor(r() * H * 0.8), q = r(); P.px(x, y, q < 0.2 ? LY[1] : q < 0.6 ? 0x9cb8dc : 0x5c78a8); if (q > 0.965) { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P.px(x + a, y + b, 0x5c78a8); P.px(x, y, V[0]); } }
}
function mane(P, x, y, R, boss) {
  const c = boss ? 0xb85a78 : 0x6c8cb8;
  for (const [q, a] of [[2.3, 0.1], [1.75, 0.13], [1.35, 0.17]]) platt(P, x, y, R * q, R * q, c, a);
  ell(P, x, y, R, R, boss ? [0xffe4c8, 0xffc8a0, 0xf0a080, 0xcc7470] : [0xfffdf0, 0xfdf2cc, 0xf0dca4, 0xd4b880]);
  const m = boss ? 0xd88874 : 0xe0c890; for (const [dx, dy, q] of [[-4, 2, 2], [3, -3, 2.6], [2, 5, 1.6], [-3, -5, 1.3]]) { platt(P, x + dx, y + dy, q, q, m); P.px(x + dx - 1, y + dy - q, boss ? 0xb86868 : 0xc4a870); }
}
function moln(P, x, y, s, C) { const L = A.Pix(P.w, P.h); for (const [dx, dy, q] of [[-14, 2, 5], [-6, -1, 7], [4, -3, 8], [13, 1, 6], [20, 3, 4]]) ell(L, x + dx * s, y + dy * s, q * s * 1.3, q * s * 0.72, C); L.rect(Math.round(x - 20 * s), Math.round(y + 3 * s), Math.round(46 * s), Math.max(1, Math.round(2 * s)), C[2]); for (let i = 0; i < L.w * L.h; i++) if (L.d[i] >= 0 && Math.floor(i / L.w) < y + 5 * s) P.px(i % L.w, Math.floor(i / L.w), L.d[i]); }
// bergskedja med ljusa sidor åt vänster
function berg(P, w, bas, h, r, C, sno) {
  let x = -20;
  while (x < w + 20) {
    const bw = 34 + r() * 36, bh = h * (0.55 + r() * 0.45), tx = x + bw * (0.42 + r() * 0.16), ty = bas - bh;
    for (let y = Math.floor(ty); y <= bas; y++) { const q = (y - ty) / bh, a = tx - (tx - x + 6) * q, b = tx + (x + bw + 6 - tx) * q, m = tx + Math.sin(y / 4) * 2 * q + q * 5; for (let xx = Math.round(a); xx < b; xx++) { let c = xx < m ? C[0] : C[1]; if (sno && q < 0.42 + ((xx * 7) % 5) * 0.03) c = xx < m ? SNO[1] : SNO[3]; P.px(xx, y, c); } }
    x += bw * 0.62;
  }
}

// ======================================================================= STRIDENS SCEN (himlen ovanför ingår: extra punkter)
export const BATTLE_H = 168;
export function sceneBg(w, extra, region, boss) {
  return spr(`sc:${w}:${extra}:${region}:${boss ? 1 : 0}`, w, extra + BATTLE_H, (P) => {
    const h = extra + BATTLE_H, H = extra + 104, G = extra + 118, r = A.rng(w * 3 + region * 17 + (boss ? 5 : 0));
    himmel(P, w, h, H, r, boss);
    mane(P, w - 38, extra + 22, 11, boss);
    const MC = boss ? [0x6c5490, 0x4c3c74, 0x3a2e60, 0x2e2450] : [0x5c7cac, 0x426090, 0x324c78, 0x263c64];
    moln(P, 44, extra + 36, 0.9, MC); moln(P, w - 74, extra + 48, 0.62, MC); if (extra > 60) moln(P, w * 0.62, extra - 18, 0.7, [MC[1], MC[2], MC[3]]);
    (region === 2 ? kust : skog)(P, w, h, H, G, r, region === 1, boss);
    // lyktornas ljus på marken runt gruppen
    for (const [rx, ry, a] of [[80, 26, 0.07], [62, 19, 0.09], [44, 13, 0.11], [27, 8, 0.12]]) platt(P, Math.round(w * 0.24), G + 22, rx, ry, LY[2], a);
  }, false);
}
function skog(P, w, h, H, G, r, frost, boss) {
  if (frost) for (let x = 0; x < w; x++) { // norrsken i draperier
    for (const [y0, C, f] of [[H - 84, [0x8cf0b8, 0x5cc8a8, 0x3c90a0], 23], [H - 66, [0xb8a0f0, 0x7c78d0, 0x5060a8], 31]]) { const y = Math.round(y0 + Math.sin(x / f) * 8 + Math.sin(x / 9) * 2), L = 14 + Math.round(Math.sin(x / 5) * 4 + Math.sin(x / 2.3) * 2); for (let j = 0; j < L; j++) P.px(x, y - j, j < 2 ? C[0] : j < L * 0.5 ? C[1] : C[2], j < 2 ? 0.75 : 0.42 * (1 - j / L) + 0.1); }
  }
  berg(P, w, H, 46, r, boss ? [0x463870, 0x342a58] : frost ? [0x6c90bc, 0x4c6c9c] : [0x3a5480, 0x2c4268], frost);
  // fjärran skogsrand i två lager
  const F = boss ? [0x34285a, 0x2a204a, 0x201a3c] : frost ? [0x4c74a0, 0x3c5e88, 0x30507a] : FJARR;
  for (let x = -4; x < w + 6; x += 5) gran(P, x, H + 6, 18 + r() * 16, [F[0], F[0], F[1], F[1]], false, r);
  // en liten by som lyser långt borta
  for (const [dx, q] of [[0, 1], [9, 0], [17, 1]]) { const x = Math.round(w * 0.46) + dx, y = H + 2 - q; P.rect(x, y - 5, 6, 6, 0x26304e); poly(P, [[x - 1, y - 5], [x + 3, y - 9], [x + 7, y - 5]], 0x1c2440); P.rect(x + 1, y - 3, 2, 2, LY[2]); P.px(x + 4, y - 3, LY[1]); }
  const M = boss ? [0x46406c, 0x383258, 0x2a2648, 0x201c3a] : frost ? [0x5c98a0, 0x40787e, 0x2e5c6a, 0x224656] : [0x3e7462, 0x2e5c52, 0x224846, 0x1a363c];
  for (let x = 2; x < w; x += 12 + r() * 7) { if (Math.abs(x - w * 0.5) < 22) continue; gran(P, Math.round(x), G - 2 + Math.floor(r() * 3), 30 + r() * 20, M, frost, r); }
  // marken
  const GR = frost ? [0xf4faff, 0xd4e6f6, 0xb0cce8, 0x8caed6, 0x6c8cbc] : [0x6a9c50, 0x4a7e48, 0x376640, 0x2a5038, 0x1e3c30];
  P.rect(0, G - 1, w, h - G + 1, GR[2]);
  for (let x = 0; x < w; x++) { const y = G - 1 - Math.round(Math.sin(x / 13) * 1.2 + Math.sin(x / 5) * 0.8); P.rect(x, y, 1, 2, GR[1]); if ((x * 7) % 5 < 2) P.px(x, y - 1, GR[1]); }
  for (let i = 0; i < 26; i++) platt(P, r() * w, G + 4 + r() * (h - G), 8 + r() * 14, 2 + r() * 2.4, r() < 0.5 ? GR[3] : GR[1], 0.55);
  // stigen slingrar med ljus kant och småsten
  const S = frost ? [0xe4f0fa, 0xc0d8ee, 0xa0c0e0, 0x80a4cc] : [0xa08058, 0x84664a, 0x6a503e, 0x523e36];
  for (let x = 0; x < w; x++) { const y = Math.round(G + 13 + Math.sin(x / 34 + 1) * 3), th = 14 + Math.round(Math.sin(x / 11) * 1.2); P.rect(x, y, 1, th, S[1]); P.px(x, y, S[3]); P.px(x, y + 1, S[2]); P.px(x, y + th - 1, S[0]); P.px(x, y + th, GR[3]); if ((x * 13) % 7 < 2) P.px(x, y - 1, S[2]); if ((x * 11) % 9 < 3) P.px(x, y + th, S[1]); }
  for (let i = 0; i < 26; i++) { const x = Math.floor(r() * w), y = Math.round(G + 16 + Math.sin(x / 34 + 1) * 3 + r() * 9); P.rect(x, y, 3, 1, S[2]); P.px(x, y - 1, S[0]); if (r() < 0.3) { P.rect(x, y - 1, 3, 2, frost ? SNO[3] : STEN[2]); P.rect(x, y - 1, 2, 1, frost ? SNO[1] : STEN[1]); } }
  for (let i = 0; i < 46; i++) { const x = Math.floor(r() * w), y = G + (r() < 0.35 ? 3 + r() * 8 : 32 + r() * 18); tuva(P, x, Math.floor(y), GR[0], GR[1]); }
  if (!frost) for (let i = 0; i < 12; i++) { const x = Math.floor(r() * w), y = Math.floor(G + (r() < 0.4 ? 4 + r() * 6 : 34 + r() * 14)), c = [0xf4e4a0, 0xc8a0e8, 0xf0a0a8][i % 3]; P.px(x, y, c); P.px(x - 1, y - 1, c); P.px(x + 1, y - 1, c); P.px(x, y - 2, c); P.px(x, y - 1, V[0]); }
  // de stora träden i kanterna
  const N = boss ? [0x5a5088, 0x443c6c, 0x322c54, 0x24203e] : frost ? [0x78b4b4, 0x4c8a90, 0x34687a, 0x264e62] : [0x5ca070, 0x3e8060, 0x2a6050, 0x1e4644];
  for (const [x, q, d] of [[6, 84, 1], [w - 6, 90, 1], [w - 27, 66, -1], [29, 62, -1]]) del(P, (L) => gran(L, x, G + 5 + d * 2, q, N, frost, r), 0, 0);
  if (frost) for (const [x, y, s] of [[14, G + 44, 1], [w - 16, G + 40, 1.2], [w * 0.55, G + 3, 0.7]]) del(P, (L) => { for (const [dx, q, t] of [[-4, 8, -2], [0, 14, 0], [4, 10, 2]]) { poly(L, [[x + dx * s - 2, y], [x + (dx + t) * s, y - q * s], [x + dx * s + 3, y]], 0x74b8e8); L.linje(x + (dx + t) * s, y - q * s + 1, x + dx * s - 1, y - 1, V[0]); } });
  else { for (const [x, y, s] of [[12, G + 42, 4], [18, G + 45, 2], [w - 13, G + 39, 3], [w - 20, G + 43, 5], [w - 28, G + 45, 2]]) del(P, (L) => svamp(L, Math.round(x), Math.round(y), boss ? [0xd8b0f0, 0xa078d0, 0x70509c] : [0xa0f4e4, 0x58c8c4, 0x3490a0], s)); }
  // mörkt gräs längst fram ramar in
  for (let x = 0; x < w; x++) { const q = 3 + Math.round(Math.abs(Math.sin(x * 1.7)) * 4 + Math.abs(x - w / 2) / w * 6); P.rect(x, h - q, 1, q, frost ? GR[3] : GR[4]); if (x % 3 === 0) P.px(x, h - q - 1, frost ? GR[2] : GR[3]); }
}
function kust(P, w, h, H, G, r, _f, boss) {
  const S = [0x7cd4d4, 0x4aa4b0, 0x2f7c90, 0x225c74, 0x1a445c], HY = H - 14;
  // glöd vid horisonten
  for (const [y, q, a] of [[26, 26, 0.12], [16, 16, 0.18], [8, 8, 0.3]]) P.rect(0, HY - y, w, q, GLOD[boss ? 3 : 2], a);
  berg(P, w, HY, 20, r, boss ? [0x4c3868, 0x3a2c54] : [0x4a5080, 0x383e68], false);
  // en eldspyande klippö
  del(P, (L) => { const x = Math.round(w * 0.42), y = HY; poly(L, [[x - 26, y + 1], [x - 7, y - 24], [x + 7, y - 24], [x + 28, y + 1]], 0x3c3860); poly(L, [[x - 26, y + 1], [x - 7, y - 24], [x - 1, y - 24], [x - 5, y + 1]], 0x504c7a); L.rect(x - 6, y - 25, 13, 2, GLOD[1]); L.rect(x - 3, y - 25, 6, 1, LY[1]); L.linje(x + 2, y - 23, x + 6, y - 12, GLOD[2]); L.linje(x + 6, y - 12, x + 4, y - 4, GLOD[2]); L.linje(x - 4, y - 23, x - 7, y - 15, GLOD[1]); }, 0, 0, 0);
  for (let i = 0; i < 4; i++) platt(P, w * 0.42 + Math.sin(i * 1.4) * 5 + i * 3, HY - 32 - i * 7, 5 + i * 2.4, 3 + i, boss ? 0x5a4470 : 0x4c5480, 0.7);
  P.rect(0, HY, w, G - HY, S[3]); P.rect(0, HY, w, 1, S[0]); P.rect(0, HY + 9, w, G - HY - 9, S[2]);
  for (let i = 0; i < 60; i++) { const q = r(), y = HY + 2 + q * (G - HY - 3), L = 2 + q * 9; P.rect(r() * w, y, L, 1, q > 0.5 ? S[1] : S[2]); if (r() < 0.25) P.rect(r() * w, y, 2 + q * 3, 1, S[0]); }
  for (let y = HY + 1; y < G - 2; y += 2) { const q = (y - HY) / (G - HY), ww = 3 + q * 9; P.rect(w - 38 - ww + Math.sin(y) * 2, y, ww * 2, 1, LY[1], 0.75); if (r() < 0.6) P.rect(w - 38 - ww - 4 + r() * 6, y + 1, 3, 1, LY[2], 0.7); }
  // fyren på sin holme
  del(P, (L) => { const x = Math.round(w * 0.6), y = HY + 7; ell(L, x + 2, y + 2, 13, 4, [0x80809a, 0x5c5c78, 0x44445e]); poly(L, [[x - 3, y], [x - 2, y - 24], [x + 5, y - 24], [x + 6, y]], V[1]); for (const q of [6, 16]) L.rect(x - 3, y - q - 4, 9, 4, ROD[2]); L.rect(x + 3, y - 24, 2, 24, 0xb0a0a0, 0.6); L.rect(x - 4, y - 26, 11, 2, STEN[3]); L.rect(x - 1, y - 31, 5, 5, LY[1]); L.rect(x, y - 30, 2, 3, LY[0]); poly(L, [[x - 3, y - 31], [x + 1.5, y - 36], [x + 6, y - 31]], ROD[2]); });
  for (let i = 0; i < 22; i++) { P.rect(w * 0.6 - 4 - i * 2, HY - 22 - Math.floor(i / 4), 2, 1 + Math.floor(i / 3), LY[1], 0.22 - i * 0.008); P.rect(w * 0.6 + 6 + i * 2, HY - 22 - Math.floor(i / 4), 2, 1 + Math.floor(i / 3), LY[1], 0.2 - i * 0.008); }
  // sanden med våt kant och skum
  const N = [0xd4ac78, 0xb08a60, 0x8c6c50, 0x6c5244, 0x4e3c38];
  P.rect(0, G, w, h - G, N[2]);
  for (let x = 0; x < w; x++) { const y = G + Math.round(Math.sin(x / 15) * 2.4 + Math.sin(x / 6)); P.rect(x, G - 4, 1, y - G + 4, S[1]); P.rect(x, y - 1, 1, 2, V[0]); P.rect(x, y + 1, 1, 3, N[3]); P.px(x, y - 4, S[0]); }
  for (let i = 0; i < 24; i++) platt(P, r() * w, G + 10 + r() * 40, 9 + r() * 14, 1.6 + r() * 2, r() < 0.5 ? N[1] : N[3], 0.6);
  for (let i = 0; i < 40; i++) { const x = r() * w, y = G + 8 + r() * 40; P.rect(x, y, 4, 1, N[1]); P.rect(x + 1, y + 1, 4, 1, N[3]); }
  for (let i = 0; i < 9; i++) { const x = Math.floor(r() * w), y = Math.floor(G + 34 + r() * 12); if (i % 3 === 0) karta(P, x, y, [' a ', 'aba', ' a '], { a: GLOD[1], b: LY[1] }); else if (i % 3 === 1) { P.rect(x, y, 4, 2, 0xf8c0c4); P.px(x + 1, y, V[0]); P.px(x + 3, y + 1, 0xc87888); } else { P.rect(x, y, 3, 2, STEN[2]); P.rect(x, y, 2, 1, STEN[0]); } }
  // klippor med glödande sprickor i kanterna
  const klippa = (m, bredd, hojd) => del(P, (L) => {
    const X = (x) => (m ? w - 1 - x : x), C = boss ? [0x7a6a98, 0x5c4e7c, 0x443a62, 0x302a4a] : [0x7c80a4, 0x5c6088, 0x44486c, 0x303450];
    for (let y = 0; y < hojd; y++) { const q = y / hojd, ww = Math.round(bredd * (0.4 + q * 0.6) + Math.round(Math.sin(Math.floor(y / 9) * 2.3) * 3)); for (let x = 0; x < ww; x++) { const rad = (y + (Math.floor(x / 8) % 2) * 5) % 13; const s = m ? x > ww - 4 : x < ww - 4; L.px(X(x), G + 6 - hojd + y, rad === 0 ? C[3] : rad === 1 ? C[0] : !s ? (m ? C[0] : C[3]) : (Math.floor(x / 8) + Math.floor(y / 13)) % 2 ? C[1] : C[2]); } }
    for (let i = 0; i < 4; i++) { const x = 4 + (i * 7) % (bredd - 9), y = G - hojd + 14 + i * 15; L.linje(X(x), y, X(x + 3), y + 5, GLOD[1]); L.linje(X(x + 3), y + 5, X(x + 1), y + 10, GLOD[2]); L.px(X(x + 3), y + 5, LY[0]); L.px(X(x + 1), y + 2, LY[1]); }
  });
  klippa(false, 27, 66); klippa(true, 30, 78);
  // en palm
  del(P, (L) => { const x = 26, y = G + 5; kurva(L, [[x, y, 2.4], [x + 3, y - 18, 1.8], [x + 9, y - 36, 1.4]], TRA.slice(1)); for (let i = 0; i < 6; i++) L.linje(x + i * 1.1, y - 5 - i * 5, x + 3 + i * 1.2, y - 6 - i * 5, TRA[4]); const G2 = [0x90d078, 0x58a45c, 0x387c50, 0x28584a]; for (const [dx, dy] of [[-17, 6], [-15, -5], [-4, -13], [10, -11], [17, -2], [14, 9]]) kurva(L, [[x + 9, y - 37, 1.4], [x + 9 + dx * 0.6, y - 37 + dy * 0.9 - 4, 2.4], [x + 9 + dx, y - 37 + dy, 0.6]], G2, dx > 0 ? 0.15 : 0); ell(L, x + 8, y - 34, 2, 2, TRA); ell(L, x + 11, y - 33, 2, 2, TRA); });
  for (let x = 0; x < w; x++) { const q = 2 + Math.round(Math.abs(Math.sin(x / 9)) * 3 + Math.abs(x - w / 2) / w * 5); P.rect(x, h - q, 1, q, N[4]); P.px(x, h - q, N[3]); }
}

// ======================================================================= NATTKARTAN
export const MAP_H = 300;
export const byXY = (k, w) => { const v = VILLAGES[k]; return [Math.round(12 + v.x * (w - 24)), Math.round(8 + v.y * (MAP_H - 20))]; };
// vägen mellan by k-1 och k är en mjuk båge; samma punkter används av prickarna, karavanen och marken
export function vagPt(k, q, w) {
  const [x1, y1] = byXY(k - 1, w), [x2, y2] = byXY(k, w), s = k % 2 ? 1 : -1, b = Math.sin(q * Math.PI) * 9 * s + Math.sin(q * Math.PI * 2) * 5, d = Math.hypot(x2 - x1, y2 - y1) || 1;
  return [x1 + (x2 - x1) * q - ((y2 - y1) / d) * b, y1 + (y2 - y1) * q + ((x2 - x1) / d) * b];
}
export function mapBg(w, region) {
  return spr(`map:${w}:${region}`, w, MAP_H, (P) => {
    const h = MAP_H, r = A.rng(w * 7 + region * 31), ks = VILLAGES.map((v, k) => k).filter((k) => VILLAGES[k].r === region), byar = ks.map((k) => byXY(k, w)), vag = [];
    for (const k of ks) if (k > 0 && VILLAGES[k - 1].r === region) for (let i = 0; i <= 40; i++) vag.push(vagPt(k, i / 40, w));
    const nara = (x, y, dv, db) => vag.some(([a, b]) => (a - x) ** 2 + (b - y) ** 2 < dv * dv) || byar.some(([a, b]) => ((a - x) / 1.35) ** 2 + (b - 2 - y) ** 2 < db * db || (Math.abs(a - x) < 34 && y > b && y < b + 22));
    if (region === 2) return kustkarta(P, w, h, r, byar, vag, nara);
    const frost = region === 1, GR = frost ? [0xdcecf8, 0xb4d0ea, 0x90b4d8, 0x7498c4] : [0x64964e, 0x427448, 0x305c40, 0x244a3a];
    P.rect(0, 0, w, h, GR[2]);
    for (let i = 0; i < 60; i++) { const x = r() * w, y = r() * h, q = 9 + r() * 20; for (const [a, b] of [[0, 0], [q * 0.7, 3], [-q * 0.6, 4]]) platt(P, x + a, y + b, q * 0.8, q * 0.42, i % 3 ? GR[3] : GR[1], 0.5); }
    // floden från kant till kant, med strand och glitter
    const flod = (x0, y0, x1, y1, n) => { const p = []; for (let i = 0; i <= 90; i++) { const q = i / 90; p.push([x0 + (x1 - x0) * q + Math.sin(q * 9 + n) * 8, y0 + (y1 - y0) * q + Math.sin(q * 7 + n) * 10]); } const W = frost ? [0xf0faff, 0xc0e4f8, 0x94c8ec, 0x6ca4d4] : [0x7cc0dc, 0x3c80b0, 0x2c6496, 0x1e4674]; for (const [q, c] of [[7.5, frost ? SNO[4] : 0x1c382e], [6.4, W[3]], [5, W[2]], [3, W[1]]]) for (const [x, y] of p) platt(P, x, y, q, q * 0.72, c); p.forEach(([x, y], i) => { if (i % 5 === 2) P.rect(x - 2, y - 1, 4, 1, W[0]); if (i % 7 === 3) P.rect(x + 1, y + 2, 3, 1, frost ? W[3] : W[0]); }); return p; };
    const F = frost ? flod(-6, h * 0.3, w + 6, h * 0.24, 2) : flod(-6, h * 0.62, w + 6, h * 0.42, 1);
    if (frost) { platt(P, w * 0.76, h * 0.77, 28, 13, SNO[4]); platt(P, w * 0.76, h * 0.77, 26, 11.4, 0x7cb4e0); platt(P, w * 0.74, h * 0.765, 21, 8.4, 0xa4d4f2); for (const q of [[0.68, 0.76, 0.74, 0.78], [0.74, 0.78, 0.8, 0.765], [0.74, 0.78, 0.75, 0.795]]) P.linje(w * q[0], h * q[1], w * q[2], h * q[3], V[0]); }
    else { platt(P, w * 0.82, h * 0.8, 23, 11, 0x1c382e); platt(P, w * 0.82, h * 0.8, 21, 9.4, 0x1e4674); platt(P, w * 0.81, h * 0.795, 17, 7, 0x2c6496); for (const [a, b] of [[-9, -2], [2, 1], [7, -3], [-4, 4]]) P.rect(w * 0.82 + a, h * 0.8 + b, 5, 1, 0x7cc0dc); for (const [a, b] of [[-14, 2], [11, 4]]) { ell(P, w * 0.82 + a, h * 0.8 + b, 2.6, 1.6, GRAS.slice(1)); P.px(w * 0.82 + a, h * 0.8 + b - 1, 0xf8b8c8); } }
    vagmark(P, vag, frost ? [0xa8c4e0, 0xf4faff, 0xd4e4f2] : [0x3c3a34, 0x9a7c58, 0x7c6248], r);
    // broar där vägen korsar vattnet
    let sist = -99; vag.forEach(([x, y], i) => { if (i - sist > 9 && F.some(([a, b]) => (a - x) ** 2 + (b - y) ** 2 < 9)) { sist = i; del(P, (L) => { L.rect(x - 8, y - 5, 16, 10, TRA[2]); for (let j = 0; j < 16; j += 3) { L.rect(x - 8 + j, y - 5, 1, 10, TRA[3]); L.rect(x - 7 + j, y - 5, 1, 10, TRA[1]); } for (const yy of [-6, 5]) { L.rect(x - 9, y + yy, 18, 1, TRA[1]); L.rect(x - 9, y + yy + 1, 18, 1, TRA[4]); L.rect(x - 9, y + yy - 2, 2, 3, TRA[1]); L.rect(x + 7, y + yy - 2, 2, 3, TRA[1]); } if (frost) L.rect(x - 8, y - 7, 15, 1, SNO[0]); }); } });
    for (let i = 0; i < 160; i++) { const x = Math.floor(r() * w), y = Math.floor(r() * h); if (F.some(([a, b]) => (a - x) ** 2 + (b - y) ** 2 < 70)) continue; if (i % 9 === 0 && !frost) { P.px(x, y, 0xf4e4a0); P.px(x + 2, y + 1, 0xf0a8b8); } else tuva(P, x, y, GR[0], GR[1]); }
    byar.forEach(([x, y]) => { platt(P, x, y + 2, 28, 12, GR[1], 0.8); platt(P, x, y + 2, 21, 8, frost ? SNO[1] : 0x8a7050, 0.55); });
    // skogen: ritas uppifrån och ner så att träden överlappar rätt
    const T = [];
    for (let i = 0; i < 900 && T.length < w * 1.25; i++) { const x = Math.floor(r() * (w + 10)) - 5, y = Math.floor(r() * (h + 8)) + 6; if (nara(x, y - 3, 10, 27) || F.some(([a, b]) => (a - x) ** 2 + (b - y) ** 2 < 95) || (Math.hypot((x - w * (frost ? 0.76 : 0.82)) / 2, y - h * (frost ? 0.77 : 0.8)) < 15)) continue; if (Math.sin(x / 19 + region) + Math.sin(y / 23) + r() * 1.5 < 0.35) continue; if (T.some((t) => Math.abs(t[0] - x) < 6 && Math.abs(t[1] - y) < 4)) continue; T.push([x, y, r()]); }
    T.sort((a, b) => a[1] - b[1]);
    for (const [x, y, q] of T) { platt(P, x + 2, y + 1, 6, 2.2, frost ? 0x5478ac : 0x142a2a, 0.6); if (q < (frost ? 0.93 : 0.62)) lokal(P, x, y, (L, x, y) => gran(L, x, y, 15 + Math.round(q * 9), frost ? [0x8cc4b8, 0x5a9a98, 0x3c747e, 0x2c5868] : [0x5ca468, 0x3c8058, 0x2a604c, 0x1e4640], frost, r)); else if (q < 0.94 && !frost) lokal(P, x, y, (L, x, y) => lovtrad(L, x, y, 0.72, q < 0.78 ? LOV : [0xb0c864, 0x7aa04c, 0x567c44, 0x3a5c3c], r)); else if (frost) lokal(P, x, y, (L, x, y) => { for (const [dx, hh] of [[-4, 6], [0, 11], [4, 7]]) { poly(L, [[x + dx - 2, y], [x + dx, y - hh], [x + dx + 3, y]], 0x6cb0e4); L.linje(x + dx, y - hh, x + dx - 1, y - 1, V[0]); } }); else lokal(P, x, y, (L, x, y) => svamp(L, x, y, ROD, 4)); }
    // berg i nordkanten
    del(P, (L) => { for (const [x, q] of frost ? [[8, 30], [30, 22], [w - 10, 36], [w - 34, 26]] : [[6, 24], [w - 8, 30], [w - 30, 20]]) { const y = 28; poly(L, [[x - q * 0.8, y], [x, y - q], [x + q * 0.8, y]], frost ? 0x6888b4 : 0x3c4c70); poly(L, [[x - q * 0.8, y], [x, y - q], [x - q * 0.1, y]], frost ? 0x94b4d8 : 0x56699a); poly(L, [[x - q * 0.26, y - q * 0.66], [x, y - q], [x + q * 0.28, y - q * 0.64], [x + q * 0.1, y - q * 0.56], [x - q * 0.06, y - q * 0.68]], SNO[1]); } });
    for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h; P.px(x, y, frost ? V[0] : LY[1]); if (!frost) { P.px(x + 1, y, LY[2], 0.5); P.px(x - 1, y, LY[2], 0.5); } }
  }, false);
}
function vagmark(P, vag, C, r) {
  for (const [x, y] of vag) platt(P, x, y + 0.5, 5.6, 4.2, C[0]);
  for (const [x, y] of vag) platt(P, x, y, 4.6, 3.2, C[1]);
  vag.forEach(([x, y], i) => { if (i % 3 === 0) P.rect(x - 2 + r() * 4, y + r() * 2, 2, 1, C[2]); if (i % 7 === 0) P.px(x - 4 + r() * 8, y - 3 + r() * 6, C[2]); });
}
function kustkarta(P, w, h, r, byar, vag, nara) {
  const S = [0x78d0d0, 0x3c94a4, 0x28708a, 0x1e5672, 0x183f5a], N = [0xf0cc94, 0xd0a470, 0xa87e58, 0x7c5c4a];
  P.rect(0, 0, w, h, S[4]);
  for (let i = 0; i < 40; i++) platt(P, r() * w, r() * h, 14 + r() * 24, 5 + r() * 8, S[3], 0.5);
  for (let i = 0; i < 170; i++) { const x = Math.floor(r() * w), y = Math.floor(r() * h); P.rect(x, y, 3, 1, S[2]); P.rect(x + 3, y - 1, 3, 1, S[2]); P.rect(x + 6, y, 3, 1, S[2]); if (i % 6 === 0) P.rect(x + 3, y - 1, 2, 1, S[0]); }
  const oar = [...byar.map(([x, y]) => [x, y + 3, 32, 18]), ...Array.from({ length: 16 }, () => [r() * w, r() * h, 5 + r() * 8, 3 + r() * 4])].filter(([x, y, a], i) => i < byar.length || (!nara(x, y, 16, 40) && a));
  const ring = (d, c, dy = 0) => { for (const [x, y, a, b] of oar) platt(P, x, y + dy, a + d, b + d * 0.7, c); for (const [x, y] of vag) platt(P, x, y + dy, 5.4 + d, 3.6 + d * 0.7, c); };
  ring(6, S[2]); ring(3.4, S[1]); ring(1.8, V[0]); ring(0.6, 0x5a4440, 3); ring(0.6, N[3], 1.6); ring(0, N[1]);
  for (const [x, y, a, b] of oar) platt(P, x - 1, y - 1, a * 0.86, b * 0.76, N[0], 0.75);
  vag.forEach(([x, y], i) => { platt(P, x, y, 3.6, 2.2, N[2]); if (i % 4 === 0) P.rect(x - 1, y, 2, 1, N[1]); });
  // grönskan, palmerna och glödstenarna på öarna
  for (const [x, y, a, b] of oar) {
    const by = a > 25; if (by) { for (const s of [-1, 1]) { platt(P, x + s * a * 0.62, y - 3, 9, 5, 0x3c7c50); platt(P, x + s * a * 0.62 - 1, y - 4, 7, 3.4, 0x5ca45c); } }
    const palm = (px, py) => lokal(P, px, py, (L, px, py) => { kurva(L, [[px, py, 1.2], [px + 1, py - 6, 0.9], [px + 3, py - 11, 0.8]], TRA.slice(1)); for (const [dx, dy] of [[-7, 2], [-5, -4], [1, -6], [7, -3], [6, 3]]) kurva(L, [[px + 3, py - 11, 0.9], [px + 3 + dx * 0.6, py - 12 + dy * 0.8, 1.2], [px + 3 + dx, py - 10 + dy, 0.5]], [0x94d478, 0x5ca85c, 0x3a7c50]); });
    if (by) { palm(x - 25, y + 1); palm(x + 23, y - 1); palm(x + 17, y - 9); } else if (a > 9) palm(x, y); else if (r() < 0.5) { ell(P, x, y - 1, 3, 2.4, STEN); P.px(x, y - 1, GLOD[1]); P.px(x + 1, y, LY[1]); }
    if (by) for (let i = 0; i < 6; i++) { const qx = x - a * 0.7 + r() * a * 1.4, qy = y + b * 0.35 + r() * b * 0.4; P.rect(qx, qy, 2, 1, i % 2 ? GLOD[1] : 0xf8c0c4); P.px(qx, qy - 1, i % 2 ? LY[1] : V[0]); }
  }
  // två små segelbåtar och en valstjärt
  const bat = (x, y) => del(P, (L) => { poly(L, [[x - 7, y], [x + 7, y], [x + 4, y + 4], [x - 5, y + 4]], TRA[2]); L.rect(x - 7, y, 14, 1, TRA[0]); L.rect(x, y - 13, 1, 13, TRA[3]); poly(L, [[x + 1, y - 12], [x + 8, y - 2], [x + 1, y - 2]], V[0]); poly(L, [[x - 1, y - 10], [x - 6, y - 2], [x - 1, y - 2]], ROD[1]); L.rect(x - 6, y - 3, 2, 3, LY[1]); });
  const fri = [[0.86, 0.72], [0.1, 0.5], [0.12, 0.2], [0.88, 0.3], [0.9, 0.9], [0.1, 0.9]].map(([a, b]) => [Math.round(a * w), Math.round(b * h)]).filter(([x, y]) => !nara(x, y, 20, 40));
  if (fri[0]) bat(...fri[0]); if (fri[1]) bat(...fri[1]);
  if (fri[2]) { const [x, y] = fri[2]; del(P, (L) => { cap(L, x, y + 5, x, y - 2, 2.4, 1.4, [0x7c98c0, 0x5674a0, 0x3e5880]); poly(L, [[x, y - 1], [x - 8, y - 7], [x - 2, y - 7], [x, y - 4], [x + 2, y - 7], [x + 8, y - 7]], 0x5674a0); L.linje(x - 7, y - 7, x - 2, y - 6, 0x94b0d4); }); P.rect(x - 6, y + 5, 12, 1, V[0]); P.rect(x - 9, y + 7, 7, 1, S[0]); }
}

// ======================================================================= BYARNA (48×44, fotpunkten x=24, y=38)
export const BYX = 24, BYY = 38;
const mork = (P) => { for (let i = 0; i < P.w * P.h; i++) { const c = P.d[i]; if (c < 0) continue; const l = (((c >> 16) & 255) * 0.35 + ((c >> 8) & 255) * 0.5 + (c & 255) * 0.15) / 255; P.d[i] = A.mix(A.mix(0x141c3a, 0x8cacd4, Math.min(1, l * 0.86)), c, 0.12); } };
const TAK = [[ROD[0], ROD[1], ROD[2], ROD[3]], [0x9cc8e0, 0x6c9cc4, 0x4c78a4, 0x345680], [0xffb478, 0xe8804c, 0xc05838, 0x883a30]];
function hus(P, x, y, w, hh, T, o = {}) {
  const VG = o.sten ? STEN : [0xf0c890, 0xd4a068, 0xb07c4c, 0x7c5438], th = o.th || Math.round(w * 0.5) + 1, win = o.win ?? LY[1];
  del(P, (L) => {
    L.rect(x, y - hh, w, hh, VG[1]); L.rect(x, y - hh, 2, hh, VG[0]); L.rect(x + w - 2, y - hh, 2, hh, VG[2]); L.rect(x, y - hh + 0, w, 1, VG[3]);
    if (o.sten) for (let j = 2; j < hh; j += 3) for (let i = (j % 2) * 2; i < w - 2; i += 5) L.rect(x + i, y - hh + j, 3, 1, VG[2]); else { L.rect(x, y - 1, w, 1, VG[3]); if (w > 10) L.rect(x + Math.floor(w / 2), y - hh, 1, hh, VG[2]); }
  });
  del(P, (L) => { // sadeltak med tegelrader
    for (let j = 0; j < th; j++) { const q = (j + 1) / th, ww = Math.round((w / 2 + 2) * q), cx = x + w / 2; for (let i = -ww; i < ww; i++) L.px(cx + i, y - hh - th + j + 1, j === th - 1 ? T[3] : (j % 3 === 2 && (i + j) % 4 !== 0) ? T[2] : i < -ww * 0.2 ? T[0] : T[1]); }
    if (o.sno) for (let j = 0; j < th * 0.6; j++) { const ww = Math.round((w / 2 + 2) * (j + 1) / th), cx = x + w / 2; for (let i = -ww; i < ww; i++) if (j < th * 0.4 || (i + 40) % 3) L.px(cx + i, y - hh - th + j + 1, i < 0 ? SNO[0] : SNO[2]); }
  });
  if (o.skorsten) { P.rect(x + w - 5, y - hh - th + 1, 3, 5, STEN[2]); P.rect(x + w - 5, y - hh - th + 1, 1, 5, STEN[1]); P.rect(x + w - 6, y - hh - th, 5, 1, STEN[3]); }
  const fonster = (fx, fy) => { P.rect(fx - 1, fy - 1, 4, 4, VG[3]); P.rect(fx, fy, 2, 2, win); P.px(fx, fy, o.win ? win : LY[0]); };
  if (w > 9) { fonster(x + 3, y - hh + 3); P.rect(x + w - 6, y - 5, 4, 5, TRA[3]); P.rect(x + w - 6, y - 5, 1, 5, TRA[2]); P.px(x + w - 4, y - 3, GUL[1]); } else fonster(x + Math.floor(w / 2) - 1, y - hh + 3);
}
const MARKE = {
  0: (P) => { hus(P, 4, 37, 13, 8, TAK[0], { skorsten: 1 }); },
  1: (P) => { hus(P, 4, 37, 14, 8, [0xb8e07a, 0x7ac74f, 0x4c9440, 0x2f6a38], { sten: 1 }); ell(P, 6, 38, 3, 2, GRAS); },
  2: (P) => { del(P, (L) => { cap(L, 11, 27, 11, 35, 4.6, 5.4, V); L.rect(9, 32, 4, 6, TRA[3]); L.rect(9, 32, 1, 6, TRA[2]); L.rect(14, 29, 2, 2, LY[1]); }); del(P, (L) => { ell(L, 11, 22, 11, 9.4, ROD); for (let x = 0; x < 24; x++) for (let y = 26; y < 33; y++) L.d[y * L.w + x] = -1; L.rect(1, 25, 20, 1, ROD[3]); for (const [x, y, q] of [[6, 19, 1.8], [13, 16, 2], [17, 22, 1.6], [10, 23, 1.3]]) ell(L, x, y, q, q, [V[0], V[1]]); }); },
  3: (P) => { del(P, (L) => { L.rect(1, 29, 21, 9, STEN[2]); for (let x = 6; x < 17; x++) { const q = Math.round(6 * Math.sqrt(1 - ((x - 11) / 5.6) ** 2)); L.rect(x, 38 - q, 1, q, 0x2c6496); if (x % 3) L.px(x, 37, 0x7cc0dc); } for (let x = 1; x < 22; x += 5) L.rect(x, 29, 4, 1, STEN[0]); L.rect(1, 32, 4, 1, STEN[3]); L.rect(18, 33, 3, 1, STEN[3]); }); del(P, (L) => { ell(L, 11, 23, 4.6, 5.6, [0xb4cce4, 0x86a6c8, 0x5c7ea8, 0x405c86]); L.rect(7, 16, 2, 3, 0x405c86); L.rect(13, 16, 2, 3, 0x405c86); for (const x of [8, 12]) { L.rect(x, 20, 3, 3, LY[1]); L.rect(x + 1, 21, 1, 2, K); } L.px(11, 24, GUL[2]); }); },
  4: (P) => { del(P, (L) => { ell(L, 11, 36, 11, 3.6, [0x7cc0dc, 0x3c80b0, 0x2c6496]); L.rect(4, 35, 5, 1, V[0]); L.rect(14, 37, 5, 1, V[0]); }); del(P, (L) => { poly(L, [[2, 30], [20, 30], [17, 35], [5, 35]], TRA[2]); L.rect(2, 30, 18, 1, TRA[0]); L.rect(4, 32, 14, 1, TRA[3]); L.rect(11, 13, 1, 17, TRA[3]); poly(L, [[12, 14], [20, 28], [12, 28]], V[1]); poly(L, [[12, 14], [15, 20], [14, 28], [12, 28]], V[0]); poly(L, [[10, 17], [4, 28], [10, 28]], 0x6c9cc4); L.rect(3, 27, 2, 3, LY[1]); }); },
  5: (P) => { del(P, (L) => { poly(L, [[1, 38], [3, 16], [9, 11], [18, 14], [22, 38]], STEN[2]); kant(L, STEN[1], STEN[3]); for (const q of [[4, 22, 8, 24], [16, 20, 20, 26], [3, 31, 6, 32]]) L.linje(...q, STEN[3]); L.rect(9, 13, 5, 25, 0x5cacd8); L.rect(10, 13, 1, 24, V[0]); L.rect(12, 15, 1, 20, 0xb8e4f8); L.rect(6, 36, 11, 2, V[0]); }); del(P, (L) => { for (const m of [-1, 1]) { kurva(L, [[11 + m * 2, 11, 1], [11 + m * 6, 7, 1], [11 + m * 8, 2, 0.6]], [0xe8f8ff, 0x9cdcf4]); kurva(L, [[11 + m * 5, 7, 0.8], [11 + m * 3, 3, 0.5]], [0xe8f8ff, 0x9cdcf4]); } }, 0, 0, 0); },
  6: (P) => { for (const x of [1, 15]) { del(P, (L) => { L.rect(x, 18, 7, 20, 0x8cb0d4); L.rect(x, 18, 2, 20, 0xc4dcf0); L.rect(x + 5, 18, 2, 20, 0x6888b4); for (let i = 0; i < 4; i += 1) L.rect(x - 1 + i * 2 + i % 2, 15, 2, 3, 0xc4dcf0); L.rect(x + 2, 24, 2, 4, LY[1]); L.rect(x - 1, 14, 9, 1, SNO[0]); }); } del(P, (L) => { L.rect(8, 23, 7, 4, 0x6888b4); L.rect(8, 22, 7, 1, SNO[0]); L.rect(8, 27, 7, 11, 0x22304e); for (const x of [9, 11, 13]) L.rect(x, 27, 1, 9, 0x9cb8d4); }); },
  7: (P) => { del(P, (L) => gran(L, 11, 38, 34, [0x8cc4b8, 0x5a9a98, 0x3c747e, 0x2c5868], true)); for (const [x, y] of [[8, 27], [14, 24], [11, 18], [15, 31], [6, 32]]) { P.px(x, y, LY[0]); P.px(x + 1, y, LY[2]); P.px(x, y + 1, LY[2]); } },
  8: (P) => { del(P, (L) => { L.rect(4, 14, 3, 24, TRA[2]); L.rect(16, 14, 3, 24, TRA[2]); L.rect(4, 14, 1, 24, TRA[1]); L.rect(16, 14, 1, 24, TRA[1]); L.rect(4, 34, 15, 2, TRA[3]); poly(L, [[1, 15], [11.5, 6], [22, 15]], 0x4c78a4); poly(L, [[4, 12], [11.5, 6], [15, 9], [9, 12]], SNO[0]); L.rect(1, 14, 21, 2, 0x345680); }); del(P, (L) => { poly(L, [[9, 17], [14, 17], [15, 25], [17, 28], [6, 28], [8, 25]], 0x9cd8f8); L.rect(9, 18, 1, 8, V[0]); L.rect(14, 19, 1, 8, 0x5c9cd0); L.rect(6, 27, 11, 1, 0x5c9cd0); L.rect(10, 28, 3, 2, GUL[1]); }); },
  9: (P) => { del(P, (L) => { ell(L, 11, 34, 10.6, 11, SNO); for (let x = 0; x < 24; x++) for (let y = 38; y < 44; y++) if (y * L.w + x < L.d.length) L.d[y * L.w + x] = -1; for (const y of [27, 31, 35]) L.rect(2, y, 18, 1, SNO[2]); for (const [x, y] of [[8, 24], [14, 28], [6, 28], [17, 32], [4, 32]]) L.rect(x, y, 1, 3, SNO[2]); }); del(P, (L) => { ell(L, 13, 35, 4.4, 5, SNO[1]); ell(L, 13, 36, 3, 4, LY[3]); L.rect(11, 35, 4, 3, LY[1]); }); },
  10: (P) => { for (const [x, y, w] of [[1, 17, 7], [14, 13, 8]]) del(P, (L) => { L.rect(x, y, w, 38 - y, 0x8cb0d4); L.rect(x, y, 2, 38 - y, 0xd4e8f8); L.rect(x + w - 2, y, 2, 38 - y, 0x5c80ac); poly(L, [[x - 1, y], [x + w / 2, y - 11], [x + w + 1, y]], 0x4c5c9c); L.linje(x + w / 2 - 1, y - 9, x, y - 1, 0x8c9cd0); L.rect(x + 2, y + 5, 2, 4, LY[1]); L.rect(x + w / 2, y - 14, 1, 4, TRA[3]); L.rect(x + w / 2 + 1, y - 14, 4, 2, ROD[1]); }); del(P, (L) => { L.rect(7, 25, 8, 13, 0x7498c4); for (let i = 0; i < 3; i++) L.rect(7 + i * 3, 23, 2, 2, 0xc4dcf0); L.rect(9, 31, 4, 7, TRA[4]); L.rect(9, 30, 4, 1, SNO[0]); }); },
  11: (P) => { del(P, (L) => { L.rect(1, 34, 21, 2, TRA[1]); L.rect(1, 36, 21, 1, TRA[3]); for (const x of [2, 9, 16, 20]) L.rect(x, 36, 2, 4, TRA[3]); L.rect(4, 29, 5, 5, TRA[2]); L.rect(4, 29, 5, 1, TRA[0]); L.rect(6, 29, 1, 5, TRA[3]); ell(L, 13, 31, 3, 3.6, TRA); L.rect(10, 31, 6, 1, STEN[3]); L.rect(18, 17, 1, 17, TRA[3]); L.rect(11, 17, 8, 1, TRA[2]); L.linje(12, 18, 12, 24, V[2]); L.rect(10, 24, 5, 4, TRA[1]); }); },
  12: (P) => { del(P, (L) => { poly(L, [[1, 38], [2, 25], [8, 21], [20, 23], [22, 38]], V[1]); kant(L, V[0], V[2]); for (const q of [[5, 28, 9, 32], [15, 27, 18, 33], [8, 35, 14, 36]]) L.linje(...q, 0xb8a890); }); hus(P, 6, 24, 10, 7, TAK[2], { th: 6 }); },
  13: (P) => { del(P, (L) => { ell(L, 11, 28, 10.6, 10.6, [0xffeee4, 0xf8c8c0, 0xe49c9c, 0xb46c7c]); for (const x of [3, 7, 11, 15, 19]) L.linje(11, 38, x, 20 + Math.abs(x - 11) * 0.7, 0xc87c88); L.rect(8, 32, 6, 7, 0x7c4454); L.rect(9, 33, 4, 6, LY[2]); L.rect(9, 33, 2, 3, LY[0]); }); },
  14: (P) => { del(P, (L) => { poly(L, [[6, 38], [8, 15], [15, 15], [17, 38]], V[0]); for (const [y, a] of [[18, 7], [25, 7], [32, 6]]) L.rect(a, y, 18 - a - (y < 20 ? 3 : 1), 4, ROD[1]); L.rect(14, 15, 1, 23, 0xb8a8a0); L.rect(15, 26, 1, 12, 0xb8a8a0); L.rect(5, 13, 13, 2, STEN[3]); L.rect(8, 7, 7, 6, LY[1]); L.rect(9, 8, 3, 4, LY[0]); L.rect(11, 7, 1, 6, STEN[3]); poly(L, [[6, 7], [11.5, 1], [17, 7]], ROD[2]); L.rect(10, 33, 3, 5, TRA[3]); }); for (let i = 0; i < 6; i++) { P.rect(17 + i, 9 - Math.floor(i / 3), 1, 2 + Math.floor(i / 2), LY[1], 0.5); P.rect(5 - i, 9 - Math.floor(i / 3), 1, 2 + Math.floor(i / 2), LY[1], 0.5); } },
  15: (P) => { del(P, (L) => { for (const x of [1, 7, 14, 19]) { L.rect(x, 20, 3, 17, 0x8cc8c4); L.rect(x, 20, 1, 17, 0xc4f0e8); L.rect(x + 2, 20, 1, 17, 0x4c8c94); } L.rect(0, 17, 23, 3, 0x6cb0b0); L.rect(0, 17, 23, 1, 0xc4f0e8); poly(L, [[0, 17], [11.5, 8], [23, 17]], 0x58a0a4); L.linje(1, 16, 11, 9, 0xb0e8e0); ell(L, 11.5, 14, 2, 2, GLOD); L.rect(0, 37, 23, 2, 0x4c8c94); L.rect(10, 24, 4, 13, 0x1e4660); L.rect(11, 30, 2, 7, LY[2]); }); },
};
export function villageSpr(lit, big = false, f = 0, k = 0) {
  return spr(`vil:${lit ? 1 : 0}:${f}:${k}`, 48, 44, (P) => {
    const reg = VILLAGES[k].r, T = TAK[reg], sno = reg === 1;
    hus(P, 17, 33, 13, 7, T, { sno, skorsten: 1 });
    MARKE[k]?.(P);
    hus(P, 31, 38, 14, 8, T, { sno, sten: reg === 2 });
    // byns stora lykta i mitten
    del(P, (L) => { L.rect(24, 22, 2, 17, TRA[3]); L.px(24, 24, TRA[1]); L.rect(24, 22, 1, 17, TRA[2]); L.rect(21, 11, 8, 2, STEN[2]); L.rect(21, 11, 5, 1, STEN[1]); L.rect(23, 9, 4, 2, STEN[3]); L.rect(21, 13, 8, 8, LY[f ? 1 : 2]); L.rect(22, 13, 4, 7, LY[f ? 0 : 1]); L.rect(23, 15, 2, 4, LY[0]); L.rect(21, 13, 1, 8, STEN[3]); L.rect(28, 13, 1, 8, STEN[3]); L.rect(20, 21, 10, 1, STEN[2]); L.rect(22, 22, 6, 1, STEN[3]); });
    if (!lit) mork(P);
  });
}
export function glowSpr(r, f = 0) { return spr(`glow:${r}:${f}`, r * 2 + 4, Math.round(r * 1.3) + 4, (P) => { for (const [k, a] of [[1, 0.1], [0.8, 0.11], [0.6, 0.13], [0.4, 0.15]]) platt(P, r + 2, r * 0.65 + 2, r * k + f, r * 0.65 * k + f * 0.6, LY[2], a); }, false); }
// rund glöd runt en lykta (ritas ovanpå figuren)
export function lampGlow(f = 0) { return spr('lg:' + f, 31, 31, (P) => { for (const [q, a] of [[14, 0.07], [10, 0.1], [6, 0.14]]) platt(P, 15.5, 15.5, q + f, q + f, LY[1], a); }, false); }

// ======================================================================= VAGNEN: stor (lägret, rutan) och liten (kartan)
const VAGN = {
  bas: { t: TRA, d: [0xfffaec, 0xf2e2c0, 0xd8bc8c, 0xa88a64], l: LY, b: STEN[1] },
  vagn_frost: { t: [0xc4e4f8, 0x90c0e4, 0x6494c4, 0x44709c, 0x305078], d: [0xffffff, 0xe0f0fc, 0xb0d0ec, 0x7ca4cc], l: [0xffffff, 0xc0f0ff, 0x78c8f4, 0x4090d0], b: V[0] },
  vagn_glod: { t: [0x7cc4c4, 0x4c989c, 0x34707c, 0x24505e, 0x183844], d: [0xffd0a0, 0xf89858, 0xd86838, 0x9c4430], l: GLOD, b: LY[2] },
  vagn_guld: { t: [0xfff4b0, 0xf6d050, 0xd49c30, 0x9c6a24, 0x6c4620], d: [0xdcb4f4, 0xa878d4, 0x7c50ac, 0x543480], l: [0xffffff, 0xf0c8ff, 0xc088f0, 0x8c54c0], b: LY[0] },
};
export const WAGON_W = 54, WAGON_H = 40;
export function wagonSpr(skin = 'bas', f = 0) {
  return spr(`wg:${skin}:${f}`, WAGON_W, WAGON_H, (P) => {
    const W = VAGN[skin] || VAGN.bas, b = f === 1 ? 1 : 0;
    const hjul = (x, q, R) => del(P, (L) => { ell(L, x, 38 - q, q, q, W.t[3]); ell(L, x, 38 - q, q - 1.4, q - 1.4, 0x2c2028); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + f * 0.4; L.linje(x - Math.cos(a) * (q - 1.5), 37.5 - q - Math.sin(a) * (q - 1.5), x + Math.cos(a) * (q - 1.5), 37.5 - q + Math.sin(a) * (q - 1.5), W.t[1]); } L.rect(x - 1, 37 - q, 2, 2, W.b); for (let i = 0; i < 6; i++) L.px(x - q + 1 + i, 38 - q - Math.round(Math.sqrt(Math.max(0, q * q - (q - 1 - i) ** 2))) , R[0]); });
    // skaftet
    P.linje(42, 27 + b, 52, 31, W.t[2]); P.linje(42, 28 + b, 52, 32, W.t[3]);
    del(P, (L) => { L.rect(3, 22, 40, 8, W.t[2]); L.rect(3, 22, 40, 1, W.t[0]); L.rect(3, 25, 40, 1, W.t[3]); L.rect(3, 29, 40, 1, W.t[4]); for (let x = 9; x < 43; x += 7) L.rect(x, 23, 1, 7, W.t[3]); for (let x = 5; x < 43; x += 7) L.px(x, 27, W.b); L.rect(2, 21, 42, 1, W.t[1]); }, 0, b);
    // tygkapellet över bågarna
    del(P, (L) => { for (let x = 4; x < 42; x++) { const q = (x - 23) / 20, top = 4 + Math.round(q * q * 5), bag = (x - 4) % 9; for (let y = top; y < 21; y++) { const v = (y - top) / 17; L.px(x, y, bag === 0 ? W.d[3] : bag === 1 ? W.d[0] : v < 0.2 ? W.d[0] : v < 0.62 ? W.d[1] : W.d[2]); } if (bag > 3 && bag < 7) L.px(x, 21, W.d[2]); } ell(L, 39.5, 14, 3.4, 7, 0x2c2028); L.rect(37, 17, 5, 4, 0x4a3438); }, 0, b);
    if (skin === 'vagn_guld') for (const [x, y] of [[9, 9], [17, 14], [25, 8], [31, 15], [14, 18]]) karta(P, x - 1, y - 1 + b, [' a ', 'aba', ' a '], { a: LY[1], b: V[0] });
    if (skin === 'vagn_frost') for (const x of [6, 12, 19, 26, 33, 39]) P.rect(x, 30 + b, 2, 3 + x % 3, V[0]);
    if (skin === 'vagn_glod') for (const [x, y] of [[9, 12], [22, 9], [30, 14]]) { ell(P, x, y + b, 2.4, 2, [0xffeccc, 0xf8c0a0, 0xd88870]); P.px(x, y + b, 0xb06858); }
    if (skin === 'bas') { P.rect(12, 13 + b, 5, 5, ROD[1]); P.rect(12, 13 + b, 5, 1, ROD[0]); P.px(11, 14 + b, V[2]); P.px(17, 16 + b, V[2]); }
    hjul(12, 7, W.t); hjul(35, 6, W.t);
    del(P, (L) => { L.rect(44, 4, 1, 22, W.t[2]); L.rect(44, 4, 5, 1, W.t[2]); L.rect(47, 5, 1, 2, STEN[3]); L.rect(45, 7, 6, 1, STEN[2]); L.rect(45, 8, 6, 6, W.l[2]); L.rect(46, 8, 3, 5, W.l[1]); L.rect(46, 9, 2, 2, W.l[0]); L.rect(45, 14, 6, 1, STEN[3]); }, 0, b);
  });
}
export const VMX = 30;
export function vagnMini(skin = 'bas', f = 0) {
  return spr(`wm:${skin}:${f}`, 34, 25, (P) => {
    const W = VAGN[skin] || VAGN.bas, b = f === 1 ? 1 : 0;
    P.linje(26, 17 + b, 32, 19, W.t[3]);
    del(P, (L) => { L.rect(2, 13, 25, 5, W.t[2]); L.rect(2, 13, 25, 1, W.t[0]); L.rect(2, 17, 25, 1, W.t[4]); for (let x = 6; x < 26; x += 5) L.rect(x, 14, 1, 3, W.t[3]); }, 0, b);
    del(P, (L) => { for (let x = 3; x < 26; x++) { const q = (x - 14.5) / 12, t = 3 + Math.round(q * q * 4), g = (x - 3) % 7; for (let y = t; y < 13; y++) L.px(x, y, g === 0 ? W.d[3] : y < t + 2 ? W.d[0] : y < t + 6 ? W.d[1] : W.d[2]); } L.rect(23, 7, 2, 6, 0x2c2028); }, 0, b);
    for (const x of [8, 21]) del(P, (L) => { ell(L, x, 19.5, 4, 4, W.t[3]); ell(L, x, 19.5, 2.7, 2.7, 0x2c2028); if (b) { L.linje(x - 2, 17, x + 1, 20, W.t[1]); L.linje(x + 1, 17, x - 2, 20, W.t[1]); } else { L.rect(x - 1, 17, 1, 5, W.t[1]); L.rect(x - 3, 19, 5, 1, W.t[1]); } L.px(x - 1, 19, W.b); });
    P.rect(28, 4 + b, 1, 12, W.t[2]); P.rect(28, 4 + b, 4, 1, W.t[2]); P.rect(30, 6 + b, 3, 4, W.l[2]); P.rect(30, 6 + b, 2, 3, W.l[1]); P.px(30, 6 + b, W.l[0]);
  });
}
export function wagonGlow(skin = 'bas') { const W = VAGN[skin] || VAGN.bas; return spr('wgg:' + skin, 33, 33, (P) => { for (const [q, a] of [[15, 0.08], [10, 0.11], [6, 0.15]]) platt(P, 16.5, 16.5, q, q, W.l[1], a); }, false); }

// ======================================================================= LÄGRET
export const CAMP_H = 176;
export function campBg(w) {
  return spr('camp:' + w, w, CAMP_H, (P) => {
    const h = CAMP_H, r = A.rng(w * 11), G = 100, mid = Math.round(w / 2);
    himmel(P, w, h, 96, r, false); mane(P, w - 30, 46, 9, false); moln(P, 60, 52, 0.7, [0x5c7cac, 0x426090, 0x324c78, 0x263c64]);
    berg(P, w, 96, 30, r, [0x3a5480, 0x2c4268], false);
    for (let x = -3; x < w + 5; x += 5) gran(P, x, G - 3, 20 + r() * 14, [FJARR[0], FJARR[0], FJARR[1], FJARR[2]], false, r);
    for (let x = 0; x < w + 6; x += 13 + r() * 6) gran(P, Math.round(x), G + 2, 34 + r() * 18, [0x3e7462, 0x2e5c52, 0x224846, 0x1a363c], false, r);
    const GR = [0x7aa454, 0x52824a, 0x3c6a42, 0x2c523a, 0x1e3c30];
    P.rect(0, G, w, h - G, GR[2]);
    for (let x = 0; x < w; x++) { P.px(x, G - 1, (x * 7) % 5 < 3 ? GR[1] : GR[2]); P.px(x, G, GR[1]); }
    for (let i = 0; i < 34; i++) platt(P, r() * w, G + 4 + r() * 70, 9 + r() * 14, 2 + r() * 2.4, i % 2 ? GR[3] : GR[1], 0.5);
    // upptrampad jord runt elden
    platt(P, mid, 152, 62, 17, 0x4c4438); platt(P, mid, 151, 59, 15.4, 0x7a6048); platt(P, mid - 4, 149, 46, 11, 0x8c7052);
    for (let i = 0; i < 30; i++) { const a = r() * 6.3, q = Math.sqrt(r()); P.rect(mid + Math.cos(a) * q * 54, 151 + Math.sin(a) * q * 13, 2, 1, i % 3 ? 0x68523e : 0xa88a64); }
    for (let i = 0; i < 60; i++) { const x = Math.floor(r() * w), y = Math.floor(G + 3 + r() * 72); if (((x - mid) / 62) ** 2 + ((y - 152) / 17) ** 2 > 1.1) tuva(P, x, y, GR[0], GR[1]); }
    for (let i = 0; i < 12; i++) { const x = Math.floor(r() * w), y = Math.floor(G + 6 + r() * 66); if (((x - mid) / 62) ** 2 + ((y - 152) / 17) ** 2 > 1.2) { P.px(x, y, i % 2 ? 0xf4e4a0 : 0xe8a8d0); P.px(x + 1, y - 1, V[0]); } }
    for (const [rx, ry, a] of [[96, 34, 0.07], [74, 26, 0.09], [52, 18, 0.11], [32, 11, 0.13]]) platt(P, mid, 150, rx, ry, LY[2], a);
    for (const [x, q] of [[-2, 88], [w + 2, 94]]) del(P, (L) => gran(L, x, G + 12, q, [0x5ca070, 0x3e8060, 0x2a6050, 0x1e4644], false, r));
    // stockarna runt elden
    for (const [x, m] of [[mid - 32, 1], [mid + 15, 0]]) del(P, (L) => { cap(L, x + 2, 158, x + 16, 158, 3, 3, TRA); L.linje(x + 4, 157, x + 13, 157, TRA[3]); ell(L, m ? x + 1 : x + 17, 158, 2.4, 3, [TRA[0], TRA[1]]); L.px(m ? x : x + 16, 157, TRA[2]); });
    del(P, (L) => { L.rect(w - 24, 156, 11, 9, TRA[2]); L.rect(w - 24, 156, 11, 1, TRA[0]); L.linje(w - 24, 157, w - 14, 164, TRA[3]); L.linje(w - 24, 164, w - 14, 157, TRA[3]); L.rect(w - 24, 164, 11, 1, TRA[4]); ell(L, w - 8, 160, 4.4, 5.6, TRA); L.rect(w - 12, 158, 9, 1, STEN[2]); L.rect(w - 12, 162, 9, 1, STEN[2]); });
  }, false);
}
const BD = { smedja: [46, 40], kok: [40, 36], torn: [26, 64] };
export function buildSpr(kind, lv) {
  const [w, h] = BD[kind];
  return spr(`b:${kind}:${lv}`, w, h, (P) => {
    const cx = Math.round(w / 2), y = h - 2;
    if (lv <= 0) { // en utmärkt tomt med skylt, plank och pinnar
      platt(P, cx, y - 1, w / 2 - 2, 3, 0x7a6048); for (const x of [4, w - 6]) { P.rect(x, y - 6, 2, 6, TRA[1]); P.px(x, y - 6, TRA[0]); } P.linje(5, y - 5, w - 6, y - 5, V[2]);
      del(P, (L) => { L.rect(cx - 1, y - 14, 3, 14, TRA[3]); L.rect(cx - 1, y - 14, 1, 14, TRA[2]); L.rect(cx - 9, y - 23, 19, 11, TRA[1]); L.rect(cx - 9, y - 23, 19, 1, TRA[0]); L.rect(cx - 9, y - 13, 19, 1, TRA[3]); L.rect(cx - 9, y - 18, 19, 1, TRA[2]); });
      if (kind === 'smedja') { P.rect(cx - 5, y - 21, 11, 2, STEN[3]); P.rect(cx - 2, y - 19, 5, 2, STEN[3]); P.rect(cx - 4, y - 17, 9, 2, STEN[3]); } else if (kind === 'kok') { P.rect(cx - 4, y - 19, 9, 4, STEN[3]); P.rect(cx - 5, y - 20, 11, 1, STEN[2]); P.px(cx - 1, y - 22, GLOD[2]); P.px(cx + 2, y - 22, GLOD[2]); } else { P.rect(cx - 2, y - 21, 5, 2, ROD[2]); P.rect(cx - 1, y - 19, 3, 4, TRA[4]); }
      return;
    }
    if (kind === 'smedja') {
      del(P, (L) => { L.rect(33, 0, 8, 22, STEN[2]); L.rect(33, 0, 2, 22, STEN[1]); L.rect(39, 0, 2, 22, STEN[3]); for (let j = 3; j < 22; j += 4) L.rect(34 + (j % 8 ? 2 : 0), j, 4, 1, STEN[3]); L.rect(32, 0, 10, 2, STEN[3]); if (lv >= 2) L.rect(34, 0, 6, 1, GLOD[1]); });
      del(P, (L) => { L.rect(3, 18, 39, y - 18, STEN[2]); for (let j = 0; j < 20; j += 4) for (let i = (j % 8 ? 3 : 0); i < 39; i += 7) { L.rect(3 + i, 18 + j, 6, 3, (i * 3 + j) % 5 ? STEN[2] : STEN[1]); L.rect(3 + i, 18 + j, 6, 1, STEN[1]); L.rect(3 + i, 21 + j, 6, 1, STEN[3]); } for (let yy = y; yy < h; yy++) for (let x = 0; x < w; x++) L.d[yy * w + x] = -1; for (let yy = 0; yy < h; yy++) for (let x = 42; x < w; x++) L.d[yy * w + x] = -1; });
      del(P, (L) => { for (let j = 0; j < 12; j++) { const i = 11 - j; L.rect(i * 0.9, 8 + j, 45 - i * 1.8, 1, j === 11 ? TRA[4] : j % 3 === 2 ? TRA[3] : TRA[2]); L.rect(i * 0.9, 8 + j, 10, 1, j % 3 === 2 ? TRA[2] : TRA[1]); } L.rect(10, 7, 26, 1, TRA[0]); });
      del(P, (L) => { ell(L, 14, 27, 8, 7, 0x241a26); L.rect(6, 27, 16, y - 27, 0x241a26); L.rect(8, 32, 12, y - 32, GLOD[3]); ell(L, 14, 34, 5.4, 5, [LY[0], LY[1], GLOD[1], GLOD[2]]); for (let yy = y; yy < h; yy++) for (let x = 0; x < w; x++) L.d[yy * w + x] = -1; });
      del(P, (L) => { L.rect(27, 29, 14, 3, STEN[1]); L.rect(27, 29, 14, 1, STEN[0]); L.rect(39, 30, 4, 1, STEN[2]); L.rect(31, 32, 6, 2, STEN[3]); L.rect(29, 34, 10, 4, TRA[2]); L.rect(29, 34, 10, 1, TRA[1]); if (lv >= 2) { L.rect(30, 27, 8, 2, GLOD[1]); L.rect(31, 27, 3, 1, LY[1]); } });
      if (lv >= 2) del(P, (L) => { L.rect(24, 21, 6, 1, TRA[3]); L.rect(25, 22, 1, 5, STEN[0]); L.rect(28, 22, 1, 4, STEN[1]); });
      if (lv >= 3) del(P, (L) => { L.rect(32, 20, 7, 7, ROD[1]); L.rect(32, 20, 7, 1, ROD[0]); L.rect(32, 27, 2, 2, ROD[2]); L.rect(37, 27, 2, 2, ROD[2]); L.rect(34, 22, 3, 3, LY[1]); L.rect(1, 22, 3, 5, LY[2]); L.px(2, 23, LY[0]); });
    } else if (kind === 'kok') {
      for (const x of [4, w - 7]) del(P, (L) => { L.rect(x, 10, 3, y - 10, TRA[2]); L.rect(x, 10, 1, y - 10, TRA[1]); L.rect(x + 2, 10, 1, y - 10, TRA[3]); });
      del(P, (L) => { L.rect(9, 29, 9, 5, STEN[3]); ell(L, 19, 25, 10, 7.6, [0x9c9ca8, 0x70707e, 0x50505e, 0x363644]); for (let x = 0; x < w; x++) for (let yy = 0; yy < 21; yy++) L.d[yy * w + x] = -1; L.rect(8, 20, 23, 2, STEN[2]); L.rect(8, 20, 15, 1, STEN[0]); L.rect(10, 19, 19, 1, lv >= 2 ? 0x94d058 : 0xf0c078); if (lv >= 2) { L.px(14, 18, ROD[1]); L.px(20, 18, 0xf8a040); L.px(25, 18, V[0]); } L.rect(26, 11, 1, 9, TRA[1]); }, 0, 0);
      del(P, (L) => { for (const x of [11, 17, 23]) ell(L, x + 2, 33, 3.4, 2.6, [LY[0], LY[1], GLOD[1], GLOD[2]]); L.rect(8, 33, 23, 1, TRA[3]); for (let yy = y; yy < h; yy++) for (let x = 0; x < w; x++) L.d[yy * w + x] = -1; });
      del(P, (L) => { for (let i = 0; i < w; i++) { const s = Math.floor(i / 5) % 2; for (let j = 0; j < 9; j++) { const sk = (8 - j) * 0.7; if (i < sk || i > w - 1 - sk) continue; L.px(i, 2 + j, s ? (j < 2 ? ROD[0] : ROD[1]) : j < 2 ? V[0] : V[1]); } const f = (i % 5) === 0 || (i % 5) === 4 ? 2 : 3; L.rect(i, 11, 1, f, s ? ROD[2] : V[2]); } L.rect(5, 1, w - 10, 1, TRA[2]); });
      if (lv >= 3) del(P, (L) => { L.rect(29, 25, 9, 9, TRA[2]); L.rect(28, 24, 11, 2, TRA[1]); L.rect(29, 29, 9, 1, TRA[3]); L.rect(30, 20, 3, 4, V[0]); ell(L, 36, 22.4, 2, 1.8, ROD); L.px(31, 19, GLOD[1]); });
      if (lv >= 2) for (const x of [9, 13]) { P.rect(x, 14, 1, 3, TRA[3]); ell(P, x + 0.5, 18, 1.4, 1.8, x > 10 ? ROD : GUL); }
    } else {
      const top = 26 - lv * 6 - (lv >= 3 ? 0 : 0), py = top + 14;
      for (const [x1, x2] of [[6, 3], [19, 22]]) del(P, (L) => { cap(L, x1, py, x2, y - 1, 1.5, 1.6, TRA.slice(1)); });
      for (let yy = py + 7; yy < y - 4; yy += 11) { P.linje(6, yy, 19, yy + 8, TRA[3]); P.linje(19, yy, 6, yy + 8, TRA[2]); P.rect(5, yy + 9, 16, 1, TRA[1]); }
      for (let yy = py + 4; yy < y; yy += 3) P.rect(11, yy, 4, 1, TRA[0]);
      del(P, (L) => { L.rect(2, py, 22, 3, TRA[2]); L.rect(2, py, 22, 1, TRA[0]); L.rect(2, py + 2, 22, 1, TRA[4]); for (const x of [2, 12, 22]) L.rect(x, py - 6, 2, 6, TRA[2]); L.rect(2, py - 5, 22, 1, TRA[1]); });
      if (lv >= 2) del(P, (L) => { L.rect(9, py - 6, 7, 6, LY[2]); L.rect(10, py - 6, 4, 5, LY[1]); L.rect(10, py - 5, 2, 2, LY[0]); L.rect(9, py - 7, 7, 1, STEN[3]); }); else P.rect(10, py - 5, 5, 5, 0x3a2430);
      for (const x of [3, 21]) P.rect(x, top + 5, 2, 9, TRA[2]);
      del(P, (L) => { for (let j = 0; j < 7; j++) { L.rect(6 - j, top + j, 14 + j * 2, 1, j === 6 ? ROD[3] : j % 3 === 2 ? ROD[2] : ROD[1]); L.rect(6 - j, top + j, 6, 1, j % 3 === 2 ? ROD[1] : ROD[0]); } });
      if (lv >= 3) del(P, (L) => { L.rect(12, top - 7, 1, 8, TRA[2]); poly(L, [[13, top - 7], [22, top - 5], [13, top - 2]], 0x7ac74f); L.linje(13, top - 7, 20, top - 6, 0xb8e07a); });
    }
  });
}
export const FX = 15, FY = 27;
export function fireSpr(fr) {
  return spr('f:' + fr, 30, 30, (P) => {
    for (let i = 0; i < 7; i++) { const a = Math.PI * (0.04 + i * 0.155); ell(P, 15 - Math.cos(a) * 12, 23 + Math.sin(a) * 4, 2.6, 2.2, STEN); }
    del(P, (L) => { cap(L, 6, 25, 20, 20, 2, 2, TRA.slice(1)); cap(L, 24, 25, 10, 20, 2, 2, TRA); L.px(6, 25, TRA[0]); L.px(24, 25, TRA[0]); });
    const s = [[0, 0, 0], [1, -1, 1], [0, 1, -1], [-1, 0, 1]][fr % 4], låga = (x, y, h, w, v, R) => kurva(P, [[x, y, w], [x + v, y - h * 0.45, w * 0.8], [x - v, y - h * 0.8, w * 0.42], [x + v * 1.5, y - h, 0.5]], R);
    låga(9.5, 21, 9 + s[1], 3, s[0], [GLOD[1], GLOD[2], GLOD[2]]); låga(20.5, 21, 10 + s[2], 3, -s[0] + 0.6, [GLOD[1], GLOD[2], GLOD[3]]);
    låga(15, 20, 17 + s[1] * 1.5, 5.4, s[2] * 1.4, [GLOD[0], GLOD[1], GLOD[1], GLOD[2]]); låga(15, 21, 11 + s[2], 3.6, s[0], [LY[1], LY[2], LY[2]]); låga(15, 21.5, 6 + s[0], 2.2, 0, [LY[0], LY[0], LY[1]]);
    for (const [x, y] of [[8, 9], [22, 6], [18, 1]]) P.px(x + s[0] * 2, y + s[1] * 2 + fr % 2, LY[1]);
  });
}
export function campLantern(fill, f = 0) {
  const lv = Math.round(Math.max(0, Math.min(1, fill)) * 12);
  return spr(`cl:${lv}:${f}`, 30, 60, (P) => {
    del(P, (L) => { cap(L, 15, 30, 15, 56, 2, 2.4, TRA); L.rect(8, 54, 15, 4, STEN[2]); L.rect(8, 54, 15, 1, STEN[0]); L.rect(8, 57, 15, 1, STEN[3]); L.linje(12, 40, 18, 43, ROD[1]); L.linje(12, 41, 18, 44, ROD[2]); });
    del(P, (L) => { L.rect(5, 8, 20, 22, 0x1e2a4a); if (lv) { const t = 29 - Math.round(20 * lv / 12); L.rect(6, t, 18, 30 - t, LY[f ? 1 : 2]); L.rect(7, t, 10, 30 - t, LY[1]); L.rect(8, t + 1, 4, 28 - t, LY[0]); L.rect(6, t, 18, 1, V[0]); L.rect(21, t + 1, 3, 29 - t, LY[3]); if (lv > 3) for (const [x, q] of [[10, 5], [17, 9], [14, 14]]) if (30 - q > t) L.px(x, 30 - q - f, V[0]); } else { L.linje(8, 24, 14, 11, 0x3c5080); L.linje(9, 25, 15, 12, 0x2c3c64); } for (const x of [5, 14, 24]) { L.rect(x, 8, 1, 22, STEN[3]); } L.rect(5, 18, 20, 1, STEN[3]); L.rect(7, 9, 1, 8, V[0]); });
    del(P, (L) => { for (let j = 0; j < 5; j++) L.rect(8 - j * 1.2, 3 + j, 14 + j * 2.4, 1, j < 2 ? STEN[1] : STEN[2]); L.rect(3, 7, 24, 2, STEN[3]); L.rect(3, 7, 15, 1, STEN[1]); L.rect(12, 1, 6, 2, STEN[2]); L.rect(3, 29, 24, 3, STEN[2]); L.rect(3, 29, 16, 1, STEN[0]); L.rect(3, 31, 24, 1, STEN[4]); L.rect(13, 0, 4, 1, GUL[2]); for (const x of [4, 25]) L.px(x, 8, GUL[1]); });
  });
}

// ======================================================================= EFFEKTER OCH SMÅSAKER
export function slimeSpr() { return spr('fx:slime', 24, 11, (P) => { ell(P, 12, 5, 11, 4.2, [0xe4fca0, 0xb0ec5c, 0x7ac74f, 0x4a9440]); for (const [x, q] of [[4, 3], [9, 4], [15, 3], [20, 4]]) { P.rect(x, 7, 2, q - 1, 0x7ac74f); P.px(x, 7 + q - 1, 0xb0ec5c); } P.rect(6, 3, 4, 1, V[0]); P.px(5, 4, V[0]); P.px(16, 5, 0xe4fca0); }); }
export function zzzSpr() { return spr('fx:zzz', 16, 15, (P) => { karta(P, 8, 1, ['aaaaaa', '   aa ', '  aa  ', ' aa   ', 'aaaaaa'], { a: V[0] }); karta(P, 2, 8, ['bbbb', '  b ', ' b  ', 'bbbb'], { b: BLA[0] }); }); }
export function starSpr(col = 0) { const c = [[LY[1], LY[2]], [V[0], BLA[0]], [0xd2f08c, 0x7ac74f]][col] || [LY[1], LY[2]]; return spr('fx:star' + col, 7, 7, (P) => { P.rect(3, 0, 1, 7, c[1]); P.rect(0, 3, 7, 1, c[1]); P.rect(2, 2, 3, 3, c[0]); P.px(3, 3, V[0]); P.px(3, 1, c[0]); P.px(1, 3, c[0]); }, false); }
// en träffblixt: fyra rutor
export function slagSpr(f) { return spr('fx:slag' + f, 25, 25, (P) => { const q = [5, 11, 12, 12][f], i0 = [0, 2, 6, 9][f]; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2, l = i % 2 ? q * 0.7 : q; P.linje(12 + Math.cos(a) * i0, 12 + Math.sin(a) * i0, 12 + Math.cos(a) * l, 12 + Math.sin(a) * l, f < 2 ? V[0] : LY[1]); if (f < 3) P.linje(13 + Math.cos(a) * i0, 12 + Math.sin(a) * i0, 12 + Math.cos(a) * l * 0.7, 12 + Math.sin(a) * l * 0.7, LY[2]); } if (f < 2) ell(P, 12.5, 12.5, 4 - f, 4 - f, [V[0], V[0], LY[1]]); }, false); }
export function chestSpr(open) {
  return spr('chest:' + (open ? 1 : 0), 34, 30, (P) => {
    if (open) { del(P, (L) => { poly(L, [[4, 12], [6, 2], [28, 2], [30, 12]], TRA[3]); L.rect(6, 2, 22, 2, TRA[1]); L.rect(7, 5, 20, 6, 0x3a2430); L.rect(4, 3, 2, 9, GUL[2]); L.rect(28, 3, 2, 9, GUL[3]); }); del(P, (L) => { ell(L, 17, 14, 12, 5, GUL); for (const [x, y] of [[8, 11], [13, 9], [18, 10], [23, 11]]) ell(L, x, y, 2.6, 2.2, [LY[0], GUL[1], GUL[2]]); ell(L, 20, 9, 2, 2, [0xffc0c8, ROD[1], ROD[2]]); L.rect(11, 7, 2, 3, 0x7cd8e8); }); }
    else del(P, (L) => { ell(L, 17, 13, 14, 9, TRA); for (let x = 0; x < 34; x++) for (let y = 13; y < 24; y++) L.d[y * 34 + x] = -1; for (const x of [5, 27]) { L.rect(x, 6, 2, 7, GUL[2]); L.rect(x, 6, 1, 7, GUL[1]); } L.rect(3, 12, 28, 1, TRA[4]); });
    del(P, (L) => { L.rect(3, 13, 28, 14, TRA[2]); L.rect(3, 13, 28, 1, TRA[0]); L.rect(3, 18, 28, 1, TRA[3]); L.rect(3, 23, 28, 1, TRA[3]); L.rect(3, 26, 28, 1, TRA[4]); for (const x of [3, 9, 23, 29]) { L.rect(x, 13, 2, 14, GUL[2]); L.rect(x, 13, 1, 14, GUL[1]); } L.rect(14, 13, 6, 7, GUL[1]); L.rect(14, 13, 6, 1, GUL[0]); L.rect(19, 14, 1, 6, GUL[3]); L.rect(16, 15, 2, 3, K); });
  });
}
// natthimmel med skogsrand till butiken, vännerna och panelen i striden
export function nattBg(w, h) { return spr(`nb:${w}:${h}`, w, h, (P) => { const r = A.rng(w + h); himmel(P, w, h, h * 1.05, r, false); for (let x = -3; x < w + 5; x += 7) gran(P, x, h + 3, 24 + r() * 22, [0x26406a, 0x22385e, 0x1c2f52, 0x182848], false, r); for (let x = 0; x < w + 5; x += 11) gran(P, Math.round(x + r() * 4), h + 5, 16 + r() * 14, [0x1c3450, 0x182c46, 0x14253c, 0x111e34], false, r); }, false); }
// förmågornas skott (17×13, åt höger)
export function shotSpr(k) {
  return spr('shot:' + k, 17, 13, (P) => {
    if (k === 'slime') { ell(P, 9, 6, 5, 4.4, [0xe4fca0, 0xb0ec5c, 0x7ac74f, 0x4a9440]); P.rect(1, 6, 4, 2, 0x7ac74f); P.px(0, 4, 0xb0ec5c); P.rect(7, 4, 2, 1, V[0]); }
    else if (k === 'arrow' || k === 'aim') { P.rect(1, 6, 12, 1, TRA[1]); P.rect(1, 7, 12, 1, TRA[3]); poly(P, [[12, 3], [17, 6.5], [12, 10]], STEN[0]); for (const y of [4, 5, 8, 9]) P.rect(0, y, 3, 1, k === 'aim' ? LY[1] : ROD[1]); }
    else if (k === 'feather') { for (let i = 0; i < 13; i++) { const h = Math.round(3.4 * Math.sin((i + 1) / 14 * Math.PI)); P.rect(2 + i, 6 - h, 1, h, V[0]); P.rect(2 + i, 6, 1, h, 0xb8cce8); } P.rect(0, 6, 15, 1, 0x7c98c4); }
    else if (k === 'snowball') { ell(P, 9, 6, 5, 5, SNO); P.px(2, 4, V[0]); P.px(1, 8, SNO[2]); }
    else if (k === 'nuts' || k === 'acorn') { ell(P, 9, 7, 4, 4.4, [0xf0c078, 0xd09048, 0xa06830]); ell(P, 9, 4, 4.6, 2.4, TRA); P.rect(8, 0, 2, 2, TRA[3]); }
    else if (k === 'foe') { ell(P, 8, 6, 5.4, 5, [0xf4d8ff, 0xc088f0, 0x8450b8, 0x52307c]); P.rect(0, 5, 3, 1, 0xc088f0); P.rect(1, 8, 2, 1, 0x8450b8); }
    else { ell(P, 9, 6, 5, 5, LY); P.rect(1, 5, 3, 1, LY[2]); P.rect(2, 8, 2, 1, LY[3]); P.rect(7, 4, 2, 2, V[0]); }
  });
}
// tälten i lägret (54×38, foten på y=36)
export function tentSpr(kind) {
  return spr('tent:' + kind, 54, 40, (P) => {
    const C = kind ? [0xa8e4dc, 0x64b4b0, 0x43908e, 0x2c6868] : ROD, x = 1, y = 37;
    del(P, (L) => { poly(L, [[x + 14, y - 30], [x + 34, y - 28], [x + 48, y], [x + 26, y]], C[2]); poly(L, [[x + 14, y - 30], [x + 26, y], [x, y]], C[1]); for (let i = 1; i < 4; i++) L.linje(x + 14 + i * 5, y - 29 + i * 0.5, x + 26 + i * 5.5, y - 1, C[3]); L.linje(x + 14, y - 30, x, y - 1, C[0]); L.linje(x + 15, y - 30, x + 34, y - 28, C[0]); poly(L, [[x + 14, y - 22], [x + 19, y], [x + 8, y]], 0x3a2430); poly(L, [[x + 14, y - 14], [x + 17, y], [x + 11, y]], LY[3]); L.rect(x + 12, y - 5, 4, 5, LY[1]); L.linje(x + 14, y - 22, x + 7, y, C[3]); L.rect(x, y - 2, 48, 1, C[3]); L.rect(x + 13, y - 36, 1, 7, TRA[2]); poly(L, [[x + 14, y - 36], [x + 20, y - 34], [x + 14, y - 32]], LY[2]); });
    P.linje(x + 48, y - 3, x + 51, y, V[2]); P.rect(x + 50, y - 1, 2, 2, TRA[1]);
  });
}
