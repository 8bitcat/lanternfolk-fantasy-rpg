// Följeslagarna i omritningen: tio djur med lyktor i 3/4-vy åt höger. Duken är 60×46, fotpunkten är (HX, HY).
// Poser: 0 vila, 1 andas, 2 slag, 3 tar sats, 4–5 går, 6 blinkar.
import { A, PL, ell, cap, kurva, poly, kant, karta, del } from './form.js';
export const HW = 60, HH = 46, HX = 23, HY = 42;
const K = PL.kontur, V = PL.vitt;
const BRUN = [0xc99462, 0x9c683e, 0x74482c, 0x52301e, 0x3a221a], PALS = [0xfff8ec, 0xf6e6c4, 0xe4cb9c, 0xc4a070];
const STAL = [0xf4f0e4, 0xc8c6c4, 0x989aa2, 0x6a6c78, 0x474856], TRA = PL.tra, GULD = [0xfff0a0, 0xf6d050, 0xd8a030, 0xa87020];
const ROD = PL.rod, LILA = [0xd0a4ea, 0xa874d0, 0x7a4ca8, 0x573482, 0x3c2460], BLA = [0xa4ccff, 0x5a90dc, 0x3d6cb8, 0x2c4e90, 0x203868];
const GRON = [0xd2f08c, 0x9ada5c, 0x6cb844, 0x478f38, 0x2f6a34], RAV = [0xffc486, 0xf89a4c, 0xe0702e, 0xb04a24, 0x7c301e], EKO = [0xffb480, 0xec7c40, 0xc85628, 0x963a20, 0x66261c];
const UGG = [0xb4cce4, 0x86a6c8, 0x5c7ea8, 0x405c86, 0x2c4066], GRA = [0xd4d0cc, 0xa4a09e, 0x787474, 0x565054, 0x3a3438], IS = [0xfffdf6, 0xeaf2f6, 0xc6dcec, 0x98b8d6, 0x6c8cb4];
const HALM = [0xfff2b0, 0xf4d468, 0xd8a83c, 0xa87828, 0x74501e], SACK = [0xf8e8c4, 0xe4c896, 0xc4a06c, 0x967448, 0x6c5034], KIND = 0xf29a90;
const LY = [0xfffbe0, 0xffe896, 0xf8bc3c, 0xd8801e];
const POSE = [{ b: 0 }, { b: 1 }, { b: 1, lx: 4, a: 1, l: 1 }, { b: 1, lx: -2, a: -1 }, { b: 0, l: 1 }, { b: 1, l: -1 }, { b: 0, z: 1 }];
export const LAMPA = {};

// lyktan: 5 bred, 8 hög, (x, y) = handtagets topp
function lykta(P, x, y) {
  P.rect(x + 1, y, 3, 1, STAL[3]); P.px(x, y + 1, STAL[3]); P.px(x + 4, y + 1, STAL[3]);
  P.rect(x, y + 2, 5, 1, STAL[2]); P.px(x + 1, y + 2, STAL[0]);
  P.rect(x, y + 3, 5, 4, LY[2]); P.rect(x + 1, y + 3, 3, 4, LY[1]); P.rect(x + 1, y + 4, 2, 2, LY[0]); P.px(x + 4, y + 6, LY[3]);
  P.rect(x, y + 7, 5, 1, STAL[3]); P.px(x + 1, y + 7, STAL[1]);
  P.lamp = [x + 2, y + 5];
}
// öga 2×3 med glimt; z = blundar
function oga(P, x, y, z, c = K) { if (z) { P.rect(x, y + 2, 2, 1, c); return; } P.rect(x, y, 2, 3, c); P.px(x, y, V[0]); }
function fot(P, x, R, w = 6) { P.rect(x, HY - 3, w - 1, 1, R[1]); P.rect(x, HY - 2, w, 2, R[2]); P.rect(x, HY, w, 1, R[3]); P.px(x + 1, HY - 2, R[0]); }
const ben = (P, x, l, R, S, hoj = 4) => { for (const [k, q] of [[0, -l], [1, l]]) del(P, (L) => { const xx = x + k * 9 + (q > 0 ? 2 : q < 0 ? -1 : 0), y = q > 0 && l ? 1 : 0; L.rect(xx, HY - 3 - hoj, 4, hoj, R[2]); L.rect(xx, HY - 3 - hoj, 1, hoj, R[1]); fot(L, xx - 1, S); }, 0, 0); };
// klinga från (x, y), vinkel i grader
function klinga(P, x, y, v, len, R = STAL, w = 1.6) { const a = v * Math.PI / 180, cx = Math.cos(a), cy = Math.sin(a); cap(P, x, y, x + cx * len, y + cy * len, w, 0.7, [R[0], R[1], R[2], R[3]]); }

const H = {
  igel(P, p) {
    const { b = 0, lx = 0, a = 0, l = 0, z } = p;
    ben(P, 16, l, STAL, [STAL[1], STAL[2], STAL[3], STAL[4]], 3);
    // taggpälsen: ett klot med rader av taggar som pekar bakåt
    del(P, (L) => {
      for (let i = 0; i < 15; i++) { const v = (88 + i * 13.5) * Math.PI / 180, cx = 20, cy = 26, r1 = 15.5 - (i % 2) * 1.5; const ex = cx + Math.cos(v) * r1, ey = cy - Math.sin(v) * r1; if (ey > 39) continue; poly(L, [[cx + Math.cos(v + 0.2) * 10, cy - Math.sin(v + 0.2) * 10], [ex, ey], [cx + Math.cos(v - 0.2) * 10, cy - Math.sin(v - 0.2) * 10]], BRUN[2 + (i > 7 ? 1 : 0)]); L.px(ex, ey, BRUN[0]); }
      ell(L, 20, 26.5, 12, 12, BRUN);
      for (const [x, y] of [[13, 18], [18, 16], [10, 23], [15, 22], [9, 29], [14, 28], [12, 34], [19, 21], [17, 33]]) { L.linje(x, y, x + 2, y + 2, BRUN[3]); L.px(x, y, BRUN[0]); L.px(x - 1, y, BRUN[0]); }
    }, lx * 0.6, b);
    // bröstplåt
    del(P, (L) => { ell(L, 25, 33, 7, 6, STAL); L.rect(19, 36, 13, 1, TRA[3]); L.rect(24, 35, 3, 3, GULD[1]); L.px(24, 35, GULD[0]); L.px(26, 37, GULD[3]); }, lx * 0.6, b);
    // ansiktet
    del(P, (L) => {
      ell(L, 27, 23, 7.5, 6.8, PALS); cap(L, 30, 25, 35, 26, 3.4, 1.7, PALS); L.rect(35, 24, 3, 2, K); L.px(35, 24, 0x7a6464);
      oga(L, 28, 21, z); L.rect(24, 26, 2, 1, KIND); L.px(31, 28, PALS[3]); L.px(32, 28, PALS[3]);
    }, lx, b);
    // hjälmen med visirkant och plym
    del(P, (L) => { kurva(L, [[22, 9, 1.8], [17, 7, 2.4], [12, 9, 2], [9, 13, 1]], ROD); }, lx, b);
    del(P, (L) => { ell(L, 24.5, 17.5, 9.5, 8, STAL); L.rect(14, 20, 22, 8, -1); for (let y = 20; y < 27; y++) for (let x = 10; x < 40; x++) L.d[y * L.w + x] = -1; L.rect(14, 18, 21, 2, STAL[2]); L.rect(14, 18, 14, 1, STAL[1]); L.rect(24, 10, 2, 8, GULD[1]); L.rect(25, 10, 1, 8, GULD[2]); L.rect(14, 19, 21, 1, STAL[3]); }, lx, b);
    // lyktan i bältet och svärdsarmen
    del(P, (L) => lykta(L, 11, 30), lx * 0.6, b);
    const [hx, hy, v] = a > 0 ? [35, 29, 4] : a < 0 ? [23, 25, -140] : [38, 32, -72];
    del(P, (L) => { klinga(L, hx, hy, v, 17); const q = (v + 90) * Math.PI / 180; cap(L, hx - Math.cos(q) * 3 , hy - Math.sin(q) * 3, hx + Math.cos(q) * 3, hy + Math.sin(q) * 3, 1, 1, GULD); }, lx * 0.6, b);
    del(P, (L) => { cap(L, 26, 31, hx, hy, 2.6, 2.4, STAL); }, lx * 0.6, b);
  },
  groda(P, p) {
    const { b = 0, lx = 0, a = 0, l = 0, z } = p;
    // bakben och simfötter
    del(P, (L) => { ell(L, 14, 36, 5, 5, GRON, 0.1); ell(L, 28, 36.5, 4.5, 4.5, GRON, 0.1); }, 0, 0);
    for (const x of [9 - (l > 0 ? 1 : 0), 24 + (l > 0 ? 2 : 0)]) del(P, (L) => { L.rect(x, HY - 1, 9, 2, GRON[2]); L.rect(x, HY - 1, 8, 1, GRON[1]); L.px(x + 9, HY, GRON[2]); L.px(x + 3, HY, GRON[3]); L.px(x + 6, HY, GRON[3]); }, 0, 0);
    // klädnad: en liten kappa och ljus mage
    del(P, (L) => { ell(L, 21, 32, 9.5, 8, GRON); }, lx * 0.6, b);
    del(P, (L) => { poly(L, [[13, 25], [24, 25], [20, 32], [17, 40], [7, 39], [9, 31]], LILA[2]); kant(L, LILA[1], LILA[3]); L.linje(15, 28, 11, 38, LILA[3]); L.linje(19, 27, 15, 38, LILA[3]); }, lx * 0.6, b);
    del(P, (L) => { ell(L, 26, 33.5, 5.5, 5.5, [0xfaf6cc, 0xeee6a8, 0xd0cc84]); }, lx * 0.6, b);
    // huvudet: brett, stora ögon ovanpå
    del(P, (L) => {
      ell(L, 23, 22.5, 11, 6.8, GRON); ell(L, 18, 16.5, 4, 4, GRON); ell(L, 28, 16.5, 4, 4, GRON);
      for (const x of [16, 26]) { ell(L, x + 3, 16.5, 2.8, 2.8, [V[0], V[0], V[1]]); if (z) { L.rect(x + 1, 15, 5, 3, GRON[1]); L.rect(x + 1, 17, 5, 1, GRON[4]); } else { L.rect(x + 3, 15, 2, 4, K); L.px(x + 3, 15, V[0]); } }
      L.linje(17, 24, 22, 26, GRON[4]); L.linje(22, 26, 32, 24, GRON[4]); L.px(33, 23, GRON[4]); L.rect(16, 21, 2, 1, KIND); L.rect(31, 21, 2, 1, KIND); L.px(24, 20, GRON[3]); L.px(27, 20, GRON[3]); L.px(14, 21, GRON[0]); L.px(16, 26, GRON[3]);
    }, lx, b + 2);
    // häxhatten med krökt topp
    del(P, (L) => { ell(L, 22, 12.8, 13, 2.6, LILA); }, lx, b + 2);
    del(P, (L) => { poly(L, [[13, 12], [18, 3], [16, 0], [10, 1], [17, -3], [22, 0], [31, 12]], LILA[2]); kant(L, LILA[1], LILA[3]); L.linje(18, 4, 15, 10, LILA[1]); L.rect(13, 10, 18, 2, HALM[2]); L.rect(13, 10, 11, 1, HALM[1]); L.rect(21, 9, 4, 4, GULD[1]); L.rect(22, 10, 2, 2, LILA[3]); L.px(21, 9, GULD[0]); L.rect(9, 1, 2, 2, GULD[1]); }, lx, b + 3);
    del(P, (L) => lykta(L, 6, 29), lx * 0.6, b);
    // staven med bubblande grodbrygd
    const [hx, hy, tx, ty] = a > 0 ? [34, 28, 42, 18] : a < 0 ? [31, 26, 27, 8] : [34, 31, 36, 13];
    del(P, (L) => { const ux = (tx - hx), uy = (ty - hy); cap(L, hx - ux * 0.5, Math.min(HY, hy - uy * 0.5), tx, ty, 1.1, 1, TRA); ell(L, tx, ty - 2.5, 3.6, 3.6, [0xf4ffc8, 0xb8f060, 0x7ac74f, 0x4a9440]); L.px(tx - 2, ty - 4, V[0]); L.px(tx + 3, ty - 7, GRON[0]); L.px(tx - 3, ty - 8, GRON[1]); }, lx * 0.6, b);
    del(P, (L) => { cap(L, 27, 28, hx, hy, 2.1, 2, GRON); }, lx * 0.6, b);
  },
  skramma(P, p) {
    const { b = 0, lx = 0, a = 0, l = 0, z } = p;
    ben(P, 16, l, [TRA[1], TRA[2], TRA[3], TRA[4]], [TRA[2], TRA[3], TRA[4], K], 5);
    for (const [x, y] of [[16, 34], [20, 35], [25, 34], [28, 35]]) { P.px(x, y + 2, HALM[1]); P.px(x + 1, y + 3, HALM[2]); }
    // skjorta med lappar
    del(P, (L) => { poly(L, [[15, 24], [28, 24], [31, 36], [13, 36]], BLA[2]); kant(L, BLA[1], BLA[3]); L.rect(16, 26, 2, 9, BLA[1]); L.linje(22, 25, 22, 35, BLA[3]); L.rect(24, 29, 5, 5, ROD[1]); L.rect(24, 29, 5, 1, ROD[0]); L.px(23, 31, V[1]); L.px(29, 32, V[1]); L.px(26, 34, V[1]); L.rect(16, 31, 3, 3, GULD[1]); L.rect(13, 35, 18, 1, TRA[3]); L.rect(13, 34, 18, 1, TRA[2]); }, lx * 0.6, b);
    // vänsterarm med halm
    del(P, (L) => { cap(L, 16, 26, 10, 31, 2.6, 2.4, BLA); for (let i = 0; i < 4; i++) L.linje(8 + i, 32, 6 + i * 1.6, 36, HALM[1 + i % 2]); }, lx * 0.6, b);
    // säckhuvudet
    del(P, (L) => {
      ell(L, 22, 17, 8.5, 7.8, SACK); L.linje(17, 12, 16, 20, SACK[2]); L.px(26, 23, SACK[3]);
      if (z) { L.rect(21, 17, 3, 1, K); L.rect(27, 17, 2, 1, K); } else { L.rect(21, 15, 3, 3, K); L.px(21, 15, V[0]); L.rect(27, 15, 2, 3, K); L.px(27, 15, V[0]); }
      L.rect(25, 18, 2, 2, 0xe88a3c); L.rect(20, 21, 8, 1, TRA[4]); for (const x of [20, 22, 24, 26]) { L.px(x, 20, TRA[4]); L.px(x, 22, TRA[4]); } L.rect(18, 19, 2, 1, KIND);
    }, lx, b);
    del(P, (L) => { L.rect(15, 23, 14, 2, ROD[1]); L.rect(15, 24, 14, 1, ROD[2]); L.rect(16, 23, 5, 1, ROD[0]); poly(L, [[14, 24], [19, 25], [13, 31], [11, 29]], ROD[2]); }, lx * 0.8, b);
    // stråhatten
    del(P, (L) => { ell(L, 22, 11, 13, 2.7, HALM); for (let x = 11; x < 34; x += 3) L.px(x, 12, HALM[3]); L.px(9, 12, HALM[1]); L.px(35, 12, HALM[2]); }, lx, b);
    del(P, (L) => { ell(L, 22, 8, 7, 6, HALM); for (let x = 8; x < 36; x++) for (let y = 10; y < 15; y++) L.d[y * L.w + x] = -1; L.rect(15, 8, 14, 2, ROD[1]); L.rect(15, 8, 8, 1, ROD[0]); L.linje(19, 3, 18, 7, HALM[2]); L.linje(24, 3, 25, 7, HALM[3]); L.rect(27, 4, 1, 4, GRON[2]); L.px(28, 3, GRON[1]); }, lx, b);
    // lyktstaven: hans stora lykta
    const [hx, hy, tx, ty] = a > 0 ? [34, 27, 44, 13] : a < 0 ? [31, 26, 30, 6] : [34, 29, 35, 9];
    del(P, (L) => { const ux = tx - hx, uy = ty - hy; cap(L, hx - ux * 0.55, Math.min(HY, hy - uy * 0.62), tx, ty, 1.1, 1.1, TRA); L.rect(tx, ty - 1, 5, 1, TRA[2]); L.px(tx + 4, ty, STAL[3]); }, lx * 0.6, b);
    del(P, (L) => { lykta(L, tx + 2, ty + 1); }, lx * 0.6, b);
    del(P, (L) => { cap(L, 27, 27, hx, hy, 2.5, 2.3, BLA); L.rect(hx - 1, hy - 1, 3, 3, HALM[1]); L.px(hx + 1, hy + 1, HALM[3]); }, lx * 0.6, b);
  },
  uggla(P, p) {
    const { b = 0, lx = 0, a = 0, l = 0, z } = p;
    for (const x of [16 - (l > 0 ? 1 : 0), 24 + (l > 0 ? 2 : 0)]) { P.rect(x, HY - 2, 2, 2, GULD[2]); P.rect(x - 1, HY, 5, 1, GULD[2]); P.px(x - 1, HY, GULD[1]); P.px(x + 1, HY, GULD[3]); }
    del(P, (L) => { poly(L, [[10, 32], [16, 36], [9, 41], [5, 38]], UGG[3]); kant(L, UGG[2], UGG[4]); }, lx * 0.4, b);
    del(P, (L) => { ell(L, 21, 30, 10, 10.5, UGG); }, lx * 0.5, b);
    del(P, (L) => { ell(L, 24.5, 32, 6.5, 7.5, [V[0], V[1], V[2], 0xb8a88c]); for (const [x, y] of [[21, 29], [25, 29], [23, 32], [27, 32], [21, 35], [25, 35]]) { L.px(x, y, UGG[2]); L.px(x + 1, y + 1, UGG[2]); L.px(x + 2, y, UGG[2]); } }, lx * 0.5, b);
    // huvudet med hjärtformat ansikte, örontofsar och månskära
    del(P, (L) => {
      poly(L, [[11, 6], [18, 11], [12, 17]], UGG[3]); poly(L, [[33, 6], [26, 11], [32, 17]], UGG[4]); L.linje(11, 7, 14, 12, UGG[1]);
      ell(L, 22, 17.5, 11, 8.8, UGG); ell(L, 18.5, 18.5, 5.2, 5.4, [V[0], V[0], V[1], V[2]]); ell(L, 27.5, 18.5, 4.8, 5.4, [V[0], V[1], V[1], V[2]]);
      for (const x of [17, 26]) { if (z) { L.rect(x - 1, 19, 4, 1, K); } else { ell(L, x + 1.5, 18, 2.6, 2.8, [GULD[1], GULD[1], GULD[2]]); L.rect(x + 1, 17, 2, 3, K); L.px(x + 1, 17, V[0]); } }
      poly(L, [[22, 19], [25, 19], [23.5, 25]], GULD[2]); L.px(22, 19, GULD[0]); L.px(23, 20, GULD[1]);
      karta(L, 20, 10, [' ab', 'ab ', 'ab ', ' ab'], { a: LY[1], b: LY[2] });
    }, lx, b);
    // vingen
    del(P, (L) => {
      if (a > 0) { kurva(L, [[24, 28, 4], [33, 25, 4], [41, 22, 2]], UGG); for (const [x, y] of [[33, 30], [37, 28], [41, 26]]) cap(L, x - 3, y - 4, x, y, 2, 1, UGG, 0.15); }
      else if (a < 0) { kurva(L, [[16, 27, 4], [10, 19, 4], [7, 12, 2]], UGG); for (const [x, y] of [[4, 18], [6, 23], [9, 28]]) cap(L, x + 5, y - 2, x, y, 2, 1, UGG, 0.15); }
      else { ell(L, 14, 30, 5, 8.5, UGG, 0.12); for (const [x, y] of [[10, 33], [13, 35], [16, 34]]) L.linje(x, y - 5, x, y, UGG[4]); L.linje(11, 25, 10, 30, UGG[1]); }
    }, lx * 0.5, b);
    del(P, (L) => { L.rect(30, 26, 2, 1, TRA[2]); lykta(L, 29, 27); }, lx * 0.5, b);
  },
  ekorre(P, p) {
    const { b = 0, lx = 0, a = 0, l = 0, z } = p;
    // den yviga svansen
    del(P, (L) => { kurva(L, [[16, 37, 3], [9, 34, 5], [6, 25, 6], [8, 15, 6], [14, 11, 4.5], [17, 14, 2.5]], EKO); L.linje(6, 32, 4, 22, EKO[0]); L.linje(9, 30, 8, 18, EKO[1]); L.linje(12, 14, 8, 22, EKO[3]); L.linje(4, 24, 6, 14, EKO[0]); }, 0, b);
    ben(P, 17, l, EKO, [TRA[1], TRA[2], TRA[3], TRA[4]], 3);
    // grön väst
    del(P, (L) => { ell(L, 23, 32, 7, 7.5, EKO); }, lx * 0.6, b);
    del(P, (L) => { ell(L, 22, 31.5, 7.2, 6.6, GRON, 0.15); L.rect(17, 35, 13, 2, TRA[3]); L.rect(17, 35, 13, 1, TRA[2]); L.rect(23, 35, 2, 2, GULD[1]); }, lx * 0.6, b);
    del(P, (L) => { ell(L, 26, 30, 3, 4, PALS); }, lx * 0.6, b);
    // koger på ryggen
    del(P, (L) => { cap(L, 17, 33, 13, 24, 2.4, 2.6, TRA); L.linje(12, 22, 10, 17, V[1]); L.linje(14, 22, 13, 16, V[1]); L.rect(9, 16, 2, 2, ROD[1]); L.rect(12, 15, 2, 2, ROD[1]); }, lx * 0.6, b);
    del(P, (L) => {
      for (const [x, y] of [[18, 12], [27, 12]]) { poly(L, [[x - 3, y + 4], [x - 1, y - 5], [x + 3, y + 4]], EKO[2]); L.linje(x - 1, y - 4, x - 1, y + 2, EKO[1]); L.px(x - 1, y - 6, EKO[3]); }
      ell(L, 23, 19, 8.2, 7.4, EKO); ell(L, 28, 22, 4.6, 3.8, PALS); L.rect(32, 20, 2, 2, K); L.px(32, 20, 0x7a6464);
      oga(L, 26, 17, z); L.px(20, 22, KIND); L.px(21, 22, KIND); L.px(29, 25, V[0]); L.px(30, 25, V[0]); L.px(29, 24, PALS[3]);
    }, lx, b);
    del(P, (L) => lykta(L, 13, 34 - 4), lx * 0.4, b);
    // bågen
    const bx = a > 0 ? 36 : 34, dra = a < 0 ? 9 : 0;
    del(P, (L) => { kurva(L, [[bx - 1, 18, 0.9], [bx + 3, 22, 1.2], [bx + 4, 28, 1.3], [bx + 3, 34, 1.2], [bx - 1, 38, 0.9]], TRA); if (dra) { L.linje(bx - 1, 18, bx - dra, 28, V[1]); L.linje(bx - dra, 28, bx - 1, 38, V[1]); L.linje(bx - dra, 28, bx + 6, 28, TRA[1]); L.rect(bx + 6, 27, 2, 3, STAL[1]); L.px(bx + 8, 28, STAL[0]); } else L.linje(bx - 1, 18, bx - 1, 38, V[1]); }, lx * 0.4, b);
    del(P, (L) => { cap(L, 26, 28, bx + 2, 28, 2, 1.9, EKO); }, lx * 0.4, b);
    if (dra) del(P, (L) => cap(L, 21, 28, bx - dra, 28, 2, 1.9, EKO), lx * 0.4, b);
  },
  rav(P, p) {
    const { b = 0, lx = 0, a = 0, l = 0, z } = p;
    del(P, (L) => { kurva(L, [[17, 36, 3], [10, 37, 4.4], [5, 32, 4.4], [4, 25, 2.6]], RAV); ell(L, 4.5, 25, 2.8, 4, [V[0], V[1], V[2]]); L.linje(8, 35, 5, 31, RAV[0]); }, 0, b);
    ben(P, 17, l, [0x7a5a4a, 0x5c4038, 0x46302c, 0x34221e], [TRA[1], TRA[2], TRA[3], TRA[4]], 4);
    del(P, (L) => { ell(L, 23, 32, 7, 7.5, [0x86c8bc, 0x54a49c, 0x3a7e7e, 0x2a5c62, 0x1e4450]); L.linje(24, 26, 25, 38, 0x1e4450); L.px(26, 29, GULD[1]); L.px(26, 33, GULD[1]); L.rect(17, 36, 13, 1, TRA[3]); }, lx * 0.6, b);
    del(P, (L) => { ell(L, 25, 27.5, 5, 3, [V[0], V[0], V[1], V[2]]); }, lx * 0.8, b);
    del(P, (L) => {
      for (const x of [17, 27]) { poly(L, [[x - 4, 15], [x - 1, 5], [x + 3, 14]], RAV[2]); L.linje(x - 1, 6, x - 3, 13, RAV[1]); L.linje(x, 9, x, 13, 0x46302c); L.px(x - 1, 5, K); L.px(x - 1, 6, K); }
      ell(L, 22.5, 18.5, 8.8, 7, RAV); poly(L, [[24, 20], [30, 18], [38, 22], [31, 26], [22, 26], [18, 22]], V[0]); L.linje(24, 25, 32, 25, V[2]); poly(L, [[26, 17], [31, 18], [37, 21], [28, 21]], RAV[1]); L.rect(36, 20, 3, 2, K); L.px(36, 20, 0x7a6464);
      oga(L, 26, 16, z); L.px(20, 22, KIND); L.px(21, 22, KIND);
    }, lx, b);
    // hatten med fjäder
    del(P, (L) => { kurva(L, [[16, 9, 1.6], [11, 5, 2], [8, -1, 0.8]], ROD); }, lx, b + 2);
    del(P, (L) => { poly(L, [[13, 13], [15, 7], [24, 5], [29, 9], [35, 13], [24, 14]], GRON[3]); kant(L, GRON[1], GRON[4]); L.rect(15, 11, 14, 1, GULD[1]); }, lx, b);
    del(P, (L) => lykta(L, 9, 27), lx * 0.6, b);
    // lutan
    if (a > 0) del(P, (L) => { cap(L, 32, 27, 38, 20, 1.2, 1.2, TRA); ell(L, 43, 16, 5, 4.4, TRA); L.rect(42, 15, 2, 2, TRA[4]); L.linje(30, 28, 27, 31, TRA[3]); }, lx * 0.4, b);
    else del(P, (L) => { const u = a < 0 ? -4 : 0; cap(L, 30, 31 + u, 40, 22 + u, 1.2, 1.2, TRA); L.rect(39, 19 + u, 3, 3, TRA[3]); ell(L, 27.5, 32.5 + u, 5.6, 5, TRA); L.rect(27, 31 + u, 3, 3, TRA[4]); L.linje(25, 34 + u, 39, 22 + u, V[1]); }, lx * 0.6, b);
    del(P, (L) => { if (a > 0) cap(L, 26, 29, 32, 27, 2.1, 2, RAV); else { cap(L, 19, 29, 24, 34 + (a < 0 ? -4 : 0), 2.1, 1.9, RAV); } }, lx * 0.6, b);
  },
  gravling(P, p) {
    const { b = 0, lx = 0, a = 0, l = 0, z } = p;
    ben(P, 15, l, GRA, [TRA[2], TRA[3], TRA[4], K], 3);
    del(P, (L) => { ell(L, 20, 30, 11.5, 10, GRA); }, lx * 0.5, b);
    del(P, (L) => { poly(L, [[18, 24], [30, 24], [31, 38], [17, 38]], TRA[2]); kant(L, TRA[1], TRA[3]); L.rect(21, 32, 7, 4, TRA[3]); L.rect(21, 32, 7, 1, TRA[1]); L.rect(17, 29, 14, 1, TRA[4]); L.linje(20, 24, 17, 20, TRA[3]); L.rect(24, 30, 2, 3, STAL[1]); L.px(27, 31, STAL[2]); }, lx * 0.6, b);
    del(P, (L) => {
      ell(L, 16, 11.5, 2.6, 2.6, GRA); ell(L, 27, 11, 2.6, 2.6, GRA, 0.1);
      ell(L, 22.5, 18, 9, 7.6, [V[0], V[0], V[1], V[2]]); cap(L, 28, 21, 34, 22, 3.8, 2.4, [V[0], V[1], V[2]]);
      poly(L, [[14, 12], [19, 11], [24, 17], [29, 21], [25, 22], [17, 19]], 0x3a3036); poly(L, [[26, 11], [29, 13], [32, 19], [29, 18]], 0x3a3036); L.linje(14, 13, 18, 12, 0x5c5058);
      L.rect(34, 19, 3, 3, K); L.px(34, 19, 0x7a6464); if (z) L.rect(24, 18, 3, 1, V[1]); else { L.rect(24, 16, 2, 3, V[0]); L.rect(25, 17, 1, 2, K); } L.linje(29, 24, 33, 24, V[2]); L.px(20, 22, KIND); L.px(21, 22, KIND);
    }, lx, b);
    // smedens huva av läder
    del(P, (L) => { L.rect(15, 9, 14, 3, ROD[2]); L.rect(15, 9, 13, 1, ROD[1]); L.rect(13, 10, 2, 4, ROD[2]); L.rect(11, 12, 3, 3, ROD[3]); L.px(18, 10, V[1]); L.px(22, 10, V[1]); L.px(26, 10, V[1]); }, lx, b);
    del(P, (L) => lykta(L, 7, 29), lx * 0.5, b);
    const [hx, hy, tx, ty] = a > 0 ? [35, 28, 44, 26] : a < 0 ? [27, 22, 21, 6] : [35, 30, 37, 13];
    del(P, (L) => {
      const ux = tx - hx, uy = ty - hy; cap(L, hx - ux * 0.55, Math.min(HY - 1, hy - uy * 0.55), tx, ty, 1.2, 1.2, TRA);
      if (a > 0) { L.rect(tx - 2, ty - 6, 6, 12, STAL[2]); L.rect(tx - 2, ty - 6, 2, 12, STAL[1]); L.rect(tx - 2, ty - 6, 6, 1, STAL[0]); L.rect(tx + 3, ty - 6, 1, 12, STAL[3]); L.rect(tx - 2, ty + 5, 6, 1, STAL[3]); }
      else { L.rect(tx - 6, ty - 4, 12, 7, STAL[2]); L.rect(tx - 6, ty - 4, 12, 2, STAL[1]); L.rect(tx - 6, ty - 4, 5, 1, STAL[0]); L.rect(tx - 6, ty + 2, 12, 1, STAL[3]); L.rect(tx + 4, ty - 3, 2, 6, STAL[3]); L.rect(tx - 1, ty - 4, 3, 7, TRA[3]); }
    }, lx * 0.6, b);
    del(P, (L) => cap(L, 25, 28, hx, hy, 3, 2.6, GRA), lx * 0.6, b);
  },
  flimmer(P, p) {
    const { b = 0, lx = 0, a = 0, l = 0, z } = p, w = (b ? 1 : 0) + (l ? 1 : 0), dy = b * 2 + 2;
    // vingarna slår
    for (const [x, y, rx, ry, d] of w ? [[12, 20, 8, 4, 0], [15, 14, 7, 4.6, 1]] : [[10, 15, 7, 5, 0], [16, 9, 5, 7.5, 1]]) del(P, (L) => { ell(L, x, y, rx, ry, [0xffffff, 0xeaf6fa, 0xc4e2ee, 0x98c0d8], 0.05 * d); L.linje(x - rx + 3, y, x + rx - 2, y + 2, 0x98c0d8); L.linje(x - 1, y - ry + 2, x + 3, y + ry - 2, 0xb4d6e6); }, lx * 0.3, dy);
    // lysande bakkropp
    del(P, (L) => { ell(L, 14, 31, 8, 6.5, [LY[0], LY[0], LY[1], LY[2], LY[3]]); L.linje(12, 25, 11, 36, LY[2]); L.linje(17, 26, 17, 37, LY[2]); L.lamp = [12, 30]; }, lx * 0.4, dy);
    P.lamp = [12 + lx * 0.4, 30 + dy];
    del(P, (L) => { ell(L, 23, 29, 5.5, 6, UGG, 0.2); for (const x of [21, 25]) { L.linje(x, 34, x + 1, 38, UGG[4]); L.px(x + 2, 38, UGG[4]); } }, lx * 0.6, dy);
    del(P, (L) => { poly(L, [[18, 25], [27, 25], [28, 30], [22, 32], [15, 30]], LILA[2]); kant(L, LILA[1], LILA[3]); L.rect(24, 26, 2, 2, GULD[1]); }, lx * 0.7, dy);
    del(P, (L) => {
      ell(L, 26, 19.5, 7.6, 7, UGG, 0.1); for (const x of [23, 29]) { if (z) L.rect(x, 20, 3, 1, V[0]); else { L.rect(x, 17, 3, 5, V[0]); L.rect(x + 1, 18, 2, 3, K); L.px(x + 1, 18, V[0]); } } L.linje(27, 24, 30, 24, UGG[4]); L.rect(21, 22, 2, 1, KIND); L.rect(32, 22, 1, 1, KIND);
      L.linje(30, 13, 35, 8, UGG[3]); L.rect(35, 6, 2, 2, LY[1]); L.px(35, 6, LY[0]);
    }, lx, dy);
    del(P, (L) => { ell(L, 24, 13, 9, 2, LILA); poly(L, [[17, 12], [20, 3], [17, -1], [25, 1], [31, 12]], LILA[2]); L.linje(20, 4, 18, 11, LILA[1]); L.linje(26, 3, 30, 11, LILA[3]); L.rect(18, 10, 13, 2, GULD[2]); L.rect(18, 10, 8, 1, GULD[1]); L.px(22, 6, LY[1]); L.px(25, 8, LY[0]); }, lx, dy);
    const [tx, ty] = a > 0 ? [42, 20] : a < 0 ? [28, 6] : [36, 22];
    del(P, (L) => { cap(L, 31, 31, tx, ty, 0.9, 0.9, TRA); karta(L, tx - 2, ty - 4, ['  a  ', ' aba ', 'abbba', ' aba ', '  a  '], { a: LY[1], b: LY[0] }); cap(L, 26, 28, 31, 30, 1.6, 1.5, UGG, 0.2); }, lx * 0.6, dy);
  },
  isbjorn(P, p) {
    const { b = 0, lx = 0, a = 0, l = 0, z } = p;
    for (const [x, q] of [[12, -l], [24, l]]) del(P, (L) => { cap(L, x + 3 + q, 35, x + 3 + q * 2, HY - 1.5, 4.4, 4, IS, 0.12); L.rect(x + q * 2, HY - 1, 8, 2, IS[2]); for (let i = 0; i < 3; i++) L.px(x + 3 + i * 2 + q * 2, HY, IS[4]); }, 0, 0);
    del(P, (L) => { ell(L, 20, 29.5, 12, 10.5, IS); ell(L, 7.5, 33, 2.5, 2.5, IS); }, lx * 0.5, b);
    del(P, (L) => { ell(L, 24, 32, 6.5, 6.5, [IS[0], IS[0], IS[1], IS[2]]); }, lx * 0.5, b);
    if (a <= 0) del(P, (L) => cap(L, 16, 28, 12 + (a < 0 ? -1 : 0), a < 0 ? 18 : 34, 4, 3.8, IS, 0.08), lx * 0.5, b);
    del(P, (L) => {
      for (const x of [15.5, 27.5]) { ell(L, x, 10.5, 3.2, 3.2, IS); ell(L, x + 0.5, 11, 1.7, 1.7, [0xf6c8c4, 0xe8a8a8]); }
      ell(L, 22, 17.5, 10, 8.4, IS); ell(L, 28.5, 20.5, 5.4, 4.2, [IS[0], IS[0], IS[1], IS[2]]); L.rect(31, 17, 4, 2, K); L.px(31, 17, 0x7a6464); L.linje(29, 23, 32, 22, IS[4]);
      oga(L, 19, 15, z); oga(L, 27, 15, z); L.rect(17, 20, 3, 1, KIND);
    }, lx, b);
    // halsduken
    del(P, (L) => { L.rect(13, 25, 18, 3, ROD[1]); L.rect(13, 25, 11, 1, ROD[0]); L.rect(13, 27, 18, 1, ROD[2]); for (let x = 15; x < 31; x += 4) L.rect(x, 25, 1, 3, V[1]); L.rect(14, 28, 4, 8, ROD[1]); L.rect(14, 28, 1, 8, ROD[0]); L.rect(14, 32, 4, 1, V[1]); L.px(14, 36, ROD[2]); L.px(16, 36, ROD[2]); }, lx * 0.8, b);
    del(P, (L) => { if (a > 0) { cap(L, 25, 28, 38, 26, 4.4, 4.6, IS); for (let i = 0; i < 3; i++) L.px(42, 24 + i * 2, IS[4]); } else cap(L, 27, 29, 32, a < 0 ? 26 : 34, 3.8, 3.6, IS); }, lx * 0.5, b);
    del(P, (L) => lykta(L, a > 0 ? 9 : 9, 34 - 1), lx * 0.5, b);
  },
  snohare(P, p) {
    const { b = 0, lx = 0, a = 0, l = 0, z } = p, HV = [0xfffdf4, 0xf4ece0, 0xdcd0c8, 0xb4a8ac];
    ben(P, 16, l, HV, [HV[0], HV[1], HV[2], HV[3]], 3);
    del(P, (L) => ell(L, 12, 36, 3, 3, HV), 0, b);
    del(P, (L) => { poly(L, [[17, 25], [27, 25], [31, 38], [11, 38]], BLA[2]); kant(L, BLA[1], BLA[3]); L.linje(17, 28, 14, 36, BLA[1]); L.linje(21, 28, 20, 37, BLA[3]); L.linje(26, 28, 28, 37, BLA[3]); L.rect(11, 36, 20, 2, V[0]); L.rect(11, 37, 20, 1, V[2]); for (const [x, y] of [[17, 32], [24, 31], [22, 34]]) { L.px(x, y, V[0]); L.px(x - 1, y, BLA[0]); L.px(x + 1, y, BLA[0]); L.px(x, y - 1, BLA[0]); L.px(x, y + 1, BLA[0]); } }, lx * 0.6, b);
    del(P, (L) => { const q = a > 0 ? -4 : a < 0 ? 1 : 0; kurva(L, [[18, 14, 2.8], [16 + q, 7, 3], [15 + q * 2, 1.5, 1.8]], HV); L.linje(18, 13, 16 + q, 4, 0xf0a8b0); kurva(L, [[25, 14, 2.6], [26 + q, 7, 2.8], [27 + q * 2, 2.5, 1.7]], HV, 0.1); L.linje(25, 13, 26 + q, 5, 0xf0a8b0); }, lx, b);
    del(P, (L) => {
      ell(L, 23, 18.5, 7.8, 6.8, HV); ell(L, 27.5, 21, 4.4, 3.4, [HV[0], HV[0], HV[1], HV[2]]); L.rect(30, 19, 2, 2, 0xe07888); L.px(30, 19, 0xf8b0b8); L.px(29, 23, HV[3]); L.px(30, 22, HV[3]);
      oga(L, 26, 16, z, 0x343050); L.rect(20, 21, 2, 1, KIND);
    }, lx, b);
    del(P, (L) => { ell(L, 22, 26, 7.5, 2.6, [V[0], V[0], V[1], V[2]]); }, lx * 0.8, b);
    del(P, (L) => lykta(L, 8, 28), lx * 0.6, b);
    const [hx, hy, tx, ty] = a > 0 ? [34, 28, 43, 19] : a < 0 ? [31, 26, 29, 6] : [33, 30, 35, 13];
    del(P, (L) => { const ux = tx - hx, uy = ty - hy; cap(L, hx - ux * 0.55, Math.min(HY, hy - uy * 0.65), tx, ty, 1.1, 1, TRA); karta(L, tx - 4, ty - 6, ['    a    ', '  a b a  ', '   bbb   ', ' a bcb a ', 'abbcccbba', ' a bcb a ', '   bbb   ', '  a b a  ', '    a    '], { a: 0x9cd0f0, b: 0xc8e8f8, c: 0xffffff }); }, lx * 0.6, b);
    del(P, (L) => cap(L, 26, 28, hx, hy, 2.2, 2.1, BLA), lx * 0.6, b);
  },
};
const cache = new Map();
export function heroSpr(id, f = 0) {
  const k = id + f; let c = cache.get(k);
  if (!c) { const P = A.Pix(HW, HH), p = POSE[f] || POSE[0]; H[id]?.(P, p); P.kontur(); c = P.canvas(); LAMPA[k] = P.lamp; cache.set(k, c); }
  return c;
}
// ansiktsrutan (20×16) per hjälte: källrutans övre vänstra hörn
const ANS = { igel: [17, 11], groda: [12, 9], skramma: [12, 7], uggla: [12, 9], ekorre: [14, 9], rav: [15, 9], gravling: [15, 9], flimmer: [16, 7], isbjorn: [13, 8], snohare: [14, 9] };
export function heroFace(c, id, x, y) { const [sx, sy] = ANS[id]; c.drawImage(heroSpr(id, 0), sx, sy, 20, 16, Math.round(x), Math.round(y), 20, 16); }
// blinkar då och då, andas däremellan
export const heroIdle = (t, i = 0) => { const q = (t + i * 0.7) % 3.7; return q > 3.55 ? 6 : Math.floor(t * 1.8 + i * 0.5) % 2; };

// ---------- minifigurerna på nattkartan (18×22, fötterna på y=20, fotpunkten x=8) ----------
export const MX = 8, MY = 20;
const MINI = {
  igel: [BRUN, STAL], groda: [GRON, LILA], skramma: [SACK, BLA], uggla: [UGG, UGG], ekorre: [EKO, GRON], rav: [RAV, [0x86c8bc, 0x54a49c, 0x3a7e7e, 0x2a5c62]], gravling: [GRA, TRA], flimmer: [UGG, LILA], isbjorn: [IS, ROD], snohare: [[0xfffdf4, 0xf4ece0, 0xdcd0c8, 0xb4a8ac], BLA],
};
const mcache = new Map();
export function miniSpr(id, f = 0) {
  const k = id + f; let c = mcache.get(k); if (c) return c;
  const P = A.Pix(20, 23), [HU, KL] = MINI[id] || MINI.igel, b = f ? 1 : 0;
  P.rect(5 + b, 19 - b, 3, 2, TRA[3]); P.rect(9, 18 + b, 3, 2, TRA[3]);
  if (id === 'ekorre' || id === 'rav') del(P, (L) => { kurva(L, id === 'ekorre' ? [[5, 17, 1.6], [2.5, 12, 2.4], [4, 7, 1.8]] : [[6, 17, 1.6], [2.5, 15, 2]], HU); if (id === 'rav') L.rect(1, 13, 2, 2, V[0]); }, 0, b);
  if (id === 'igel') del(P, (L) => { ell(L, 6.5, 13, 5.5, 5.5, HU); for (const [x, y] of [[1, 9], [0, 13], [2, 17], [3, 6]]) L.px(x, y, HU[2]); }, 0, b);
  if (id === 'flimmer') del(P, (L) => { ell(L, 4, 9, 3.6, 2.6, [V[0], 0xc4e2ee]); ell(L, 4.5, 15.5, 3.6, 3, LY); }, 0, b);
  del(P, (L) => ell(L, 8.5, 15, 3.8, 4, KL), 0, b);
  del(P, (L) => {
    ell(L, 9.5, 9, 4.8, 4.4, id === 'igel' ? PALS : id === 'gravling' ? [V[0], V[0], V[1]] : HU);
    if (id === 'rav' || id === 'igel' || id === 'gravling') { L.rect(13, 10, 3, 2, id === 'rav' ? V[0] : PALS[1]); L.px(16, 10, K); }
    if (id === 'gravling') L.linje(6, 6, 12, 9, 0x3a3036);
    if (id === 'uggla') { ell(L, 8, 9.5, 2.2, 2.2, V[0]); ell(L, 12, 9.5, 2.2, 2.2, V[0]); L.px(10, 11, GULD[2]); }
    if (id === 'snohare') { L.rect(7, 0, 2, 6, HU[0]); L.rect(10, 1, 2, 5, HU[1]); L.px(8, 3, 0xf0a8b0); }
    if (id === 'isbjorn') { L.rect(5, 4, 2, 2, HU[1]); L.rect(11, 4, 2, 2, HU[1]); L.px(14, 10, K); }
    if (id === 'uggla' || id === 'ekorre') { L.rect(5, 3, 2, 3, HU[2]); L.rect(11, 3, 2, 3, HU[2]); }
    L.rect(8, 8, 1, 2, K); L.rect(12, 8, 1, 2, K);
  }, 0, b);
  del(P, (L) => {
    if (id === 'igel') { ell(L, 9, 6.6, 5.2, 3.6, STAL); L.rect(4, 7, 11, 1, STAL[3]); L.rect(3, 2, 5, 2, ROD[1]); L.rect(2, 4, 2, 1, ROD[2]); }
    if (id === 'groda' || id === 'flimmer') { L.rect(3, 6, 13, 1, LILA[3]); poly(L, [[5, 6], [8, 0], [11, 1], [14, 6]], LILA[2]); L.rect(5, 5, 9, 1, GULD[1]); }
    if (id === 'skramma') { L.rect(2, 6, 15, 1, HALM[2]); L.rect(5, 2, 9, 4, HALM[1]); L.rect(5, 5, 9, 1, ROD[1]); }
    if (id === 'rav') { L.rect(4, 5, 12, 1, GRON[3]); L.rect(6, 3, 8, 2, GRON[2]); L.linje(5, 3, 2, 0, ROD[1]); }
    if (id === 'gravling') L.rect(5, 4, 10, 2, ROD[2]);
  }, 0, b);
  P.rect(14, 13 + b, 3, 4, LY[2]); P.rect(14, 14 + b, 2, 2, LY[0]); P.rect(14, 12 + b, 3, 1, STAL[3]); P.rect(14, 17 + b, 3, 1, STAL[3]);
  P.kontur(); c = P.canvas(); mcache.set(k, c); return c;
}
