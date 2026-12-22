// Nattvarelserna i omritningen, i sidovy åt vänster. Poser: 0 vila, 1 andas/slår med vingarna, 2 anfall.
import { A, PL, ell, cap, kurva, poly, kant, karta, del, hal } from './form.js';
const K = PL.kontur, V = PL.vitt;
const SK = [0x8a84c8, 0x625ca4, 0x46407e, 0x302c5c, 0x201e42], SKM = [0x7670b4, 0x4e4890, 0x383268, 0x26224c, 0x191836];
const IS = [0xfafeff, 0xd8ecf8, 0xa8d0ea, 0x74a4cc, 0x4c78a8], ISM = [0xd8ecf8, 0xa8d0ea, 0x7cb0d8, 0x5486b4, 0x3a6090];
const LY = [0xfffbe0, 0xffe48c, 0xf8bc3c, 0xd8801e], STEN = [0xc8c0ae, 0x9e968a, 0x787068, 0x565050, 0x3c3839];
const MOS = [0xd0ee84, 0x94d058, 0x62aa42, 0x418438, 0x2c5e30], SNO = [0xffffff, 0xf4faff, 0xd4e6f4, 0xacc8e2];
const LIL = [0xecc8fa, 0xc490e4, 0x9a62c4, 0x6c4098, 0x482a6c], TEAL = [0xe0fff4, 0x9aecdc, 0x58c4be, 0x36929a, 0x246474];
const GLOD = [0xffc890, 0xfa9448, 0xe0602c, 0xaa3c22, 0x70261e], JEL = [0xffeedc, 0xffc09a, 0xf6866e, 0xc8585e, 0x8c3a50];
const KELP = [0xc0e488, 0x86bc5c, 0x5a9448, 0x3c6e40, 0x284e34], SEA = [0xa4ece0, 0x60c4bc, 0x3c969c, 0x286c7c, 0x1c4a5c];
export const SIZE = { wolf: [48, 34], moth: [38, 36], golem: [44, 44], wisp: [28, 36], bat: [46, 30], stag: [78, 78], wolf2: [48, 34], moth2: [38, 36], golem2: [44, 44], ghost: [32, 38], warden: [72, 76], giant: [74, 78], crab: [50, 32], jelly: [34, 42], kelp: [46, 46], serpent: [82, 82] };
// en punkts marginal runt om, så att konturen alltid får plats
export const foeSize = (k) => { const s = SIZE[k] || [44, 44]; return [s[0] + 2, s[1] + 1]; };

// ögon som lyser: 3×2 med vit kärna
const glo = (P, x, y, R = LY) => { P.rect(x, y, 3, 2, R[1]); P.px(x, y, R[0]); P.px(x + 2, y + 1, R[2]); };

function varg(P, f, R, M, oga, kam) {
  const b = f === 1 ? 1 : 0, an = f === 2, hx = an ? -3 : 0, hy = an ? 3 : 0;
  // svansen: rök eller päls
  del(P, (L) => { kurva(L, [[36, 15, 2.5], [41, 12, 3.4], [45, 6, 2], [46, 3, 0.8]], M); L.linje(41, 11, 44, 6, R[1]); if (kam) { L.px(47, 1, R[1]); L.px(43, 2, R[2]); } }, 0, b);
  const lagg = (x, y, x2, bak, R2) => del(P, (L) => { cap(L, x, y, x + (bak ? 2.5 : 0.5), 25, bak ? 3.8 : 3, 2, R2); cap(L, x + (bak ? 2.5 : 0.5), 25, x2, 31, 1.7, 1.5, R2); L.rect(x2 - 3, 31, 5, 2, R2[2]); L.px(x2 - 3, 32, V[1]); L.px(x2 - 1, 32, V[1]); }, 0, 0);
  lagg(17, 19, an ? 11 : 17, 0, M); lagg(35, 18, an ? 39 : 35, 1, M);
  del(P, (L) => { kurva(L, [[17, 16, 7], [26, 15, 6.4], [35, 16.5, 5.6]], R); for (let i = 0; i < 7; i++) { const x = 15 + i * 3; poly(L, [[x, 11 + (i > 4 ? 1 : 0)], [x + 4, 6 + (i % 2) + (i > 4 ? 2 : 0)], [x + 4, 12]], M[i % 2 ? 2 : 1]); } for (const [x, y] of [[24, 17], [28, 19], [32, 16], [21, 20]]) L.linje(x, y, x + 2, y + 1, R[3]); }, 0, b);
  lagg(13, 19, an ? 5 : 12, 0, R); lagg(31, 18, an ? 34 : 30, 1, R);
  // nackragg och huvud
  del(P, (L) => { ell(L, 15, 14.5, 6.8, 7, R); for (const [x, y] of [[12, 21], [15, 22], [18, 21]]) poly(L, [[x - 2, y - 3], [x, y + 2], [x + 2, y - 3]], R[2]); }, hx * 0.5, b + hy * 0.5);
  del(P, (L) => {
    poly(L, [[12, 7], [14, -1], [18, 8]], M[2]); L.linje(14, 0, 13, 6, M[1]);
    ell(L, 11, 11, 6, 5.2, R); poly(L, [[7, 8], [8, 0], [12, 7]], R[1]); L.linje(9, 3, 9, 7, M[3]);
    cap(L, 8, 12, 2.6, 13.4, 3, 1.9, R); L.rect(0, 11, 2, 2, K); L.linje(2, 15, 9, 15, M[4]); L.px(3, 16, V[0]); L.px(6, 16, V[0]);
    glo(L, 7, 9, oga); L.linje(6, 7, 10, 9, M[4]);
    if (an) { poly(L, [[2, 15], [11, 15], [9, 19], [4, 19]], M[3]); L.rect(3, 16, 6, 1, 0xb84050); L.px(3, 15, V[0]); L.px(6, 15, V[0]); L.px(5, 17, V[0]); }
  }, hx, b + hy);
}
function fjaril(P, f, R, M, pr) {
  const upp = f === 1, an = f === 2;
  const vinge = (x, y, s, R2) => del(P, (L) => {
    if (upp) { poly(L, [[x, y], [x + 3, y - 16], [x + 12, y - 19], [x + 17, y - 12], [x + 13, y - 3], [x + 4, y + 2]], R2[2]); }
    else { poly(L, [[x, y], [x + 5, y - 11], [x + 15, y - 14], [x + 21, y - 9], [x + 19, y - 1], [x + 6, y + 2]], R2[2]); }
    kant(L, R2[1], R2[3]);
  }, s, 0);
  const oy = 21;
  vinge(14, oy, 3, M);
  del(P, (L) => { poly(L, [[15, 21], [27, 20], [32, 25], [29, 33], [22, 32], [17, 27]], R[2]); kant(L, R[1], R[3]); ell(L, 25, 26, 3, 3, [pr[0], pr[1], pr[2]]); L.rect(24, 25, 2, 2, M[4]); for (const x of [22, 25, 28]) L.px(x, 31, pr[1]); }, 0, upp ? -1 : 0);
  vinge(12, oy, 0, R);
  del(P, (L) => { const [x, y] = upp ? [24, 9] : [27, 13]; ell(L, x, y, 3.6, 3.6, pr); L.rect(x - 1, y - 1, 2, 3, M[4]); L.px(x - 1, y - 1, V[0]); L.linje(15, 19, x - 5, y + 2, R[1]); L.linje(16, 20, x - 2, y + 5, R[1]); L.px(x + 5, y - 3, pr[1]); L.px(x + 6, y, pr[1]); }, 0, 0, 0);
  // luddig kropp
  del(P, (L) => { cap(L, 13, 21, 22, 26, 4, 2, M); for (let i = 0; i < 3; i++) L.linje(15 + i * 3, 19 + i, 14 + i * 3, 25 + i, M[3]); for (const x of [12, 15, 18]) L.linje(x, 25, x - 2, 29, M[4]); }, 0, 0);
  del(P, (L) => { ell(L, 10, 19, 4.6, 4.4, [V[0], R[0], R[1], R[2]]); }, 0, 0);
  del(P, (L) => { kurva(L, [[8, 14, 0.8], [5, 9, 0.8], [1, 7, 0.7]], M); kurva(L, [[10, 14, 0.8], [9, 8, 0.8], [6, 4, 0.7]], M); for (const [x, y] of [[4, 7], [2, 5], [8, 5], [6, 11]]) L.px(x, y, M[2]); ell(L, 7.5, 17, 4, 3.8, R); L.rect(4, 16, 3, 3, LY[1]); L.rect(4, 16, 1, 1, LY[0]); L.rect(5, 17, 1, 2, K); L.px(5, 20, M[4]); }, an ? -2 : 0, 0);
  if (an) for (const [x, y] of [[3, 24], [1, 28], [6, 29], [4, 33], [9, 32]]) { P.px(x, y, pr[1]); P.px(x + 1, y, pr[0]); }
}
function golem(P, f, R, T, oga, is) {
  const b = f === 1 ? 1 : 0, an = f === 2;
  for (const x of [11, 25]) del(P, (L) => { poly(L, [[x, 33], [x + 9, 33], [x + 11, 43], [x - 2, 43]], R[2]); kant(L, R[1], R[4]); L.rect(x + 2, 37, 4, 1, R[3]); L.rect(x - 1, 41, 4, 2, T[2]); }, 0, 0);
  // bakre arm
  del(P, (L) => { cap(L, 35, 20, 39, 32, 4.6, 5.4, R, 0.15); L.linje(36, 26, 41, 28, R[4]); }, 0, b);
  // kroppen av block
  del(P, (L) => { poly(L, [[9, 14], [17, 9], [30, 9], [37, 16], [38, 30], [31, 37], [12, 37], [6, 29]], R[2]); kant(L, R[1], R[4]); poly(L, [[9, 15], [17, 10], [25, 10], [20, 18], [9, 24]], R[1]); poly(L, [[31, 20], [37, 18], [37, 29], [31, 36], [26, 36], [30, 28]], R[3]); for (const s of [[20, 18, 24, 26], [24, 26, 30, 28], [24, 26, 20, 32], [9, 24, 14, 27]]) L.linje(...s, R[3]); L.linje(21, 19, 25, 26, R[1]); L.px(16, 13, R[0]); L.px(13, 16, R[0]); L.px(14, 15, R[0]); }, 0, b);
  // runan i bröstet
  del(P, (L) => { karta(L, 20, 28, ['  a  ', ' aba ', 'ab ba', ' aba ', '  a  '], { a: oga[2], b: oga[1] }); }, 0, b, 0);
  // ansiktet
  del(P, (L) => { L.rect(8, 16, 14, 5, R[4]); glo(L, 9, 17, oga); glo(L, 16, 17, oga); L.rect(9, 19, 2, 1, oga[2]); L.rect(16, 19, 2, 1, oga[2]); L.rect(10, 24, 7, 1, R[4]); L.px(11, 25, R[4]); L.px(15, 25, R[4]); }, 6, b, 0);
  // mossan eller snön på axlar och huvud
  del(P, (L) => { ell(L, 22, 10, 13.5, 5.4, T); ell(L, 14, 9, 5, 4.6, T); ell(L, 30, 11, 5.5, 5, T, 0.1); for (const [x, h] of [[10, 5], [15, 3], [20, 6], [26, 3], [31, 5], [34, 7]]) L.rect(x, 12, 2, h, T[x % 2 ? 2 : 1]); for (const [x, y] of [[17, 7], [22, 9], [27, 7], [32, 10], [12, 9]]) L.px(x, y, T[3] ?? T[2]); }, 0, b);
  if (!is) del(P, (L) => { L.rect(25, 1, 2, 5, V[1]); ell(L, 26, 1.8, 4, 2.4, PL.rod); L.px(24, 1, V[0]); L.px(27, 0, V[0]); L.rect(31, 4, 1, 4, V[1]); ell(L, 31.5, 3.6, 2.4, 1.6, PL.rod); kurva(L, [[17, 6, 0.8], [15, 2, 0.7]], MOS); L.rect(13, 0, 2, 2, MOS[1]); L.rect(16, 1, 2, 1, MOS[0]); }, 0, b + 1);
  else del(P, (L) => { for (const [x, h] of [[17, 7], [22, 9], [27, 6]]) { poly(L, [[x - 2, 8], [x, 8 - h], [x + 3, 8]], IS[2]); L.linje(x, 9 - h, x - 1, 7, IS[0]); } }, 0, b + 1);
  // främre armen, lyfts vid anfall
  del(P, (L) => { if (an) { cap(L, 9, 20, 5, 9, 4.4, 5.6, R); ell(L, 5.5, 6, 5.5, 5.5, R); L.linje(2, 8, 6, 9, R[3]); } else { cap(L, 8, 20, 5.5, 31, 4.4, 5.4, R); ell(L, 6, 33, 5.5, 5.5, R); L.linje(3, 35, 8, 36, R[3]); L.rect(3, 22, 4, 1, T[1]); L.rect(4, 23, 2, 1, T[2]); } }, 0, b);
}
function irrbloss(P, f, R) {
  const b = f === 1 ? 1 : 0, an = f === 2, s = b ? 1 : -1;
  del(P, (L) => { kurva(L, [[14, 14, 7], [15 + s, 8, 4.4], [13 - s, 3, 2.4], [15 + s, 0, 0.8]], [R[1], R[2], R[3], R[3]]); kurva(L, [[8, 16, 4], [5, 10, 2.4], [6 - s, 6, 0.8]], [R[2], R[3]]); kurva(L, [[20, 16, 4], [23, 10, 2.4], [22 - s, 5, 0.8]], [R[2], R[3]]); }, 0, b);
  del(P, (L) => { ell(L, 14, 20, 9.5, 9.5, R); ell(L, 13, 21, 6.6, 6.4, [0xffffff, 0xf0fff8, R[0], R[1]]); }, 0, b, 0);
  P.rect(8, 19 + b, 3, 4, 0x1c4654); P.rect(14, 19 + b, 3, 4, 0x1c4654); P.px(8, 19 + b, V[0]); P.px(14, 19 + b, V[0]); if (an) { P.rect(10, 25 + b, 5, 3, 0x1c4654); P.px(11, 25 + b, V[0]); } else P.rect(11, 25 + b, 3, 1, 0x1c4654);
  for (const [x, y] of [[8, 32], [14, 33], [19, 31], [24, 27]]) { P.px(x, y + b, R[1]); P.px(x, y + 1 + b, R[2]); }
}
function fladder(P, f, R) {
  const upp = f === 1, an = f === 2;
  const vinge = (m) => del(P, (L) => { const X = (x) => 23 + m * x; const pts = upp ? [[3, 14], [10, 6], [16, 1], [22, 2], [19, 8], [15, 9], [13, 14], [9, 14], [5, 19]] : [[3, 13], [11, 9], [18, 11], [22, 20], [17, 18], [14, 22], [10, 18], [7, 21], [3, 19]]; poly(L, pts.map(([x, y]) => [X(x), y]), R[2]); kant(L, R[1], R[4]); const s = upp ? [[4, 14, 16, 2], [6, 15, 15, 8]] : [[4, 13, 14, 21], [5, 13, 21, 19], [4, 14, 8, 20]]; for (const [a, b2, c, d] of s) L.linje(X(a), b2, X(c), d, R[1]); }, 0, 0);
  vinge(1); vinge(-1);
  del(P, (L) => { ell(L, 23, 17, 5.6, 7, R); ell(L, 23, 20, 3.4, 4, [0x9c8cc0, 0x786aa0, 0x5a4c80]); for (const x of [20, 25]) { L.rect(x, 24, 1, 3, R[3]); L.px(x + 1, 26, R[3]); } });
  del(P, (L) => { poly(L, [[17, 9], [16, 0], [22, 6]], R[2]); poly(L, [[29, 9], [30, 0], [24, 6]], R[2]); L.linje(17, 2, 19, 7, 0xb06a90); L.linje(29, 2, 27, 7, 0xb06a90); ell(L, 23, 10.5, 6.4, 5.6, R); glo(L, 18, 9); glo(L, 24, 9); L.rect(21, 12, 3, 1, R[4]); L.rect(19, 13, 8, an ? 3 : 1, an ? 0x8a2c48 : R[4]); L.rect(20, 14, 1, 2, V[0]); L.rect(25, 14, 1, 2, V[0]); }, an ? -1 : 0, 0);
}
function spoke(P, f, R) {
  const b = f === 1 ? 1 : 0, an = f === 2;
  del(P, (L) => { ell(L, 16, 14, 12, 12, R); for (let y = 14; y < 31; y++) for (let x = 4; x < 28; x++) { const q = (x - 4) / 24; L.px(x, y, q < 0.12 ? R[0] : q < 0.5 ? R[1] : q < 0.78 ? R[2] : R[3]); } ell(L, 14, 12, 8, 8, [R[0], R[0], R[1], R[1]]); for (const [i, h] of [[0, 5], [1, 2], [2, 6], [3, 3], [4, 6], [5, 2]]) { const x = 4 + i * 4; L.rect(x, 31, 4, h, R[1 + (i > 2 ? 1 : 0) + (i > 4 ? 1 : 0)]); L.rect(x + 1, 31 + h, 2, 1, R[2]); } for (const x of [10, 17, 22]) L.linje(x, 22, x - 1, 32, R[2 + (x > 20 ? 1 : 0)]); }, 0, b);
  del(P, (L) => { for (const [x, h] of [[8, 5], [13, 8], [19, 6], [24, 4]]) { poly(L, [[x - 2, 5 + (x > 20 || x < 10 ? 3 : 0)], [x, 5 - h + 3], [x + 3, 5 + (x > 20 || x < 10 ? 3 : 0)]], IS[2]); L.px(x, 5 - h + 4, V[0]); } L.rect(6, 6, 20, 2, IS[3]); L.rect(6, 6, 12, 1, IS[1]); L.rect(13, 5, 3, 3, PL.bla[1]); L.px(13, 5, V[0]); }, 0, b);
  for (const x of [8, 16]) { P.rect(x, 13 + b, 4, 6, 0x24385c); P.rect(x + 1, 14 + b, 2, 3, 0x5cc0f0); P.px(x + 1, 14 + b, V[0]); }
  if (an) { P.rect(11, 21 + b, 6, 5, 0x24385c); } else { P.rect(12, 21 + b, 4, 2, 0x24385c); } P.rect(6, 20 + b, 2, 1, 0xb8b0e0); P.rect(20, 20 + b, 2, 1, 0xb8b0e0);
  for (const m of [0, 1]) del(P, (L) => { const y = an ? 16 : 24; cap(L, m ? 26 : 6, 22, m ? 29 : 3, y, 2.6, 2, R, m * 0.2); }, an && !m ? -1 : 0, b);
}
function alg(P, f, R) {
  const b = f === 1 ? 1 : 0, an = f === 2, H = [0xffffff, 0xc8f4ff, 0x7cd0f0, 0x4898cc];
  const ben = (x, y, x2, R2) => del(P, (L) => { cap(L, x, y, x + 1, 60, 4, 2.4, R2); cap(L, x + 1, 60, x2, 73, 2.2, 1.9, R2); L.rect(x2 - 3, 73, 6, 4, K); L.rect(x2 - 3, 73, 5, 1, R2[1]); }, 0, 0);
  ben(33, 50, an ? 27 : 33, SKM); ben(62, 48, an ? 68 : 62, SKM);
  del(P, (L) => { kurva(L, [[32, 42, 12], [46, 42, 10.6], [61, 43, 9.6]], R); kurva(L, [[69, 38, 2], [73, 42, 2.4], [74, 48, 1]], SKM); for (const [x, y] of [[42, 44], [48, 47], [54, 42], [60, 47], [38, 49], [51, 38]]) L.linje(x, y, x + 3, y + 1, R[3]); for (const [x, y] of [[44, 38], [57, 40], [50, 43], [63, 44]]) { L.px(x, y, H[2]); L.px(x + 1, y, H[1]); } }, 0, b);
  ben(27, 50, an ? 19 : 26, R); ben(57, 49, an ? 60 : 56, R);
  // man och hals
  del(P, (L) => { kurva(L, [[30, 40, 11], [23, 31, 8.4], [19, 24, 6]], R); for (let i = 0; i < 8; i++) { const x = 17 + i * 2.6, y = 38 + i * 2; poly(L, [[x - 2, y - 8], [x, y + 5], [x + 4, y - 6]], SKM[1 + i % 2]); } for (let i = 0; i < 5; i++) poly(L, [[25 + i * 3, 22 + i * 3], [32 + i * 3, 20 + i * 3.4], [28 + i * 3, 28 + i * 3]], SKM[1 + i % 2]); }, 0, b);
  const dx = an ? -1 : 0, dy = b + (an ? 5 : 0);
  // hornen: lysande is med taggar
  del(P, (L) => {
    const gren = (pts, sk) => { kurva(L, pts, H, sk); };
    gren([[24, 17, 1.8], [32, 13, 2], [40, 8, 1.8], [45, 1, 0.8]], 0.2); gren([[33, 12, 1.6], [34, 6, 1.2], [33, 1, 0.7]], 0.2); gren([[39, 9, 1.4], [46, 8, 1.1], [50, 5, 0.6]], 0.2);
    gren([[17, 16, 1.9], [12, 11, 2], [7, 7, 1.8], [2, 1, 0.8]], 0); gren([[12, 11, 1.6], [13, 5, 1.2], [15, 0, 0.7]], 0); gren([[8, 8, 1.3], [3, 8, 1], [0, 6, 0.6]], 0); gren([[18, 15, 1.4], [21, 8, 1.1], [22, 3, 0.6]], 0);
  }, dx, dy);
  del(P, (L) => {
    poly(L, [[24, 19], [33, 15], [29, 23]], R[2]); L.linje(26, 19, 31, 16, R[1]);
    ell(L, 19, 21.5, 7, 6, R); cap(L, 15, 25, 7.5, 30, 4.8, 3.6, R); L.rect(4, 28, 2, 2, K); L.linje(6, 33, 12, 31, SKM[4]);
    L.rect(13, 20, 4, 3, H[1]); L.rect(13, 20, 2, 2, H[0]); L.linje(12, 18, 17, 20, SKM[4]); L.px(12, 22, H[2]); L.px(11, 24, H[2]);
    karta(L, 18, 15, [' a ', 'aba', ' a '], { a: H[2], b: H[0] });
  }, dx, dy);
}
function jatte(P, f, R, M, oga, is) {
  const b = f === 1 ? 1 : 0, an = f === 2, W = is ? 0 : 1;
  for (const x of [20, 40]) del(P, (L) => { cap(L, x + 6, 58, x + 5, 68, 7, 6.4, M); L.rect(x - 2, 70, 16, 6 + W, M[2]); L.rect(x - 2, 70, 15, 1, M[1]); L.rect(x - 2, 74 + W, 16, 2, M[4]); for (let i = 0; i < 3; i++) L.rect(x + i * 4, 73 + W, 2, 2, is ? V[0] : V[1]); }, 0, 0);
  del(P, (L) => { cap(L, 56, 32, 63, 48, 7, 7.4, M, 0.1); ell(L, 64, 55, 7, 7, M, 0.1); }, 0, b);
  del(P, (L) => { ell(L, 37, 44, 23, 21, R); if (is) { for (const [x, y, h] of [[20, 50, 8], [27, 54, 9], [34, 56, 10], [42, 55, 9], [50, 52, 8]]) poly(L, [[x - 3, y], [x, y + h], [x + 4, y]], IS[1]); } else for (const [x, y] of [[24, 40], [48, 38], [44, 52], [28, 54], [36, 58], [52, 47]]) { L.linje(x, y, x + 4, y + 2, R[3]); L.linje(x, y + 1, x + 3, y + 3, R[3]); } }, 0, b);
  // magen: runpansar eller stjärnhimmel
  del(P, (L) => { ell(L, 32, 48, 12, 12, is ? [IS[0], IS[1], IS[1], IS[2]] : [0x28305c, 0x1e2448, 0x161a38]); if (is) karta(L, 27, 42, ['    a    ', ' a  a  a ', '  a a a  ', '   aba   ', 'aaabbbaaa', '   aba   ', '  a a a  ', ' a  a  a ', '    a    '], { a: 0x5cb4ec, b: V[0] }); else for (const [x, y, c] of [[27, 42, 0], [35, 40, 1], [38, 49, 0], [30, 52, 1], [25, 48, 2], [34, 56, 2], [40, 44, 2], [32, 46, 0]]) { L.px(x, y, LY[c]); if (!c) { L.px(x - 1, y, LY[2]); L.px(x + 1, y, LY[2]); L.px(x, y - 1, LY[2]); L.px(x, y + 1, LY[2]); } } }, 0, b);
  // axlarna
  del(P, (L) => { for (const x of [17, 56]) { ell(L, x, 29, 9, 7, is ? SNO : M); if (is) for (let i = 0; i < 3; i++) { poly(L, [[x - 6 + i * 5, 26], [x - 4 + i * 5, 14 + i % 2 * 3], [x - 1 + i * 5, 26]], IS[2]); L.linje(x - 4 + i * 5, 16 + i % 2 * 3, x - 5 + i * 5, 25, IS[0]); } else for (let i = 0; i < 5; i++) L.linje(x - 7 + i * 3, 32, x - 8 + i * 3, 38, M[2 + i % 2]); } }, 0, b);
  del(P, (L) => {
    if (is) { for (const [x, h] of [[20, 10], [26, 15], [33, 18], [40, 14], [46, 9]]) { poly(L, [[x - 3, 12], [x, 13 - h], [x + 4, 12]], IS[2]); L.linje(x, 14 - h, x - 2, 11, IS[0]); L.linje(x + 1, 15 - h, x + 3, 11, IS[3]); } }
    else { kurva(L, [[22, 13, 4], [15, 9, 3.4], [13, 1, 1]], [0xd8ccb8, 0xb0a08c, 0x807064, 0x584a48]); kurva(L, [[46, 13, 4], [53, 9, 3.4], [55, 1, 1]], [0xd8ccb8, 0xb0a08c, 0x807064, 0x584a48], 0.15); }
    ell(L, 33, 20, 15, 13, R);
    L.rect(19, 15, 27, 3, M[3]); L.linje(19, 14, 30, 17, M[4]); L.linje(45, 14, 35, 17, M[4]);
    for (const x of [21, 35]) { L.rect(x, 18, 7, 4, M[4]); L.rect(x + 1, 18, 5, 3, oga[1]); L.rect(x + 1, 18, 2, 2, oga[0]); L.rect(x + 1, 21, 5, 1, oga[2]); }
    if (an) { L.rect(23, 25, 19, 7, 0x3a1428); for (let i = 0; i < 5; i++) { L.rect(24 + i * 4, 25, 2, 2, V[0]); L.rect(25 + i * 4, 30, 2, 2, V[1]); } } else { L.rect(24, 27, 17, 2, M[4]); L.rect(26, 25, 2, 3, V[0]); L.rect(37, 25, 2, 3, V[0]); }
    if (is) { ell(L, 32, 33, 10, 5, SNO); for (const [x, h] of [[25, 7], [31, 10], [37, 8]]) poly(L, [[x - 3, 34], [x, 34 + h], [x + 4, 34]], SNO[1]); if (an) L.rect(25, 27, 15, 4, 0x24385c); }
    else { L.rect(29, 22, 5, 3, R[1]); L.rect(29, 24, 5, 1, M[3]); }
  }, 0, b);
  del(P, (L) => { if (an) { cap(L, 15, 30, 9, 16, 7, 7.4, R); ell(L, 9, 9, 8, 8, R); for (let i = 0; i < 3; i++) L.linje(3 + i * 4, 9, 4 + i * 4, 13, R[3]); } else { cap(L, 14, 32, 9, 48, 7, 7.6, R); ell(L, 8.5, 56, 8, 7.6, R); for (let i = 0; i < 3; i++) L.linje(3 + i * 4, 58, 4 + i * 4, 62, R[3]); } if (is) { L.rect(5, an ? 19 : 44, 12, 4, PL.bla[1]); L.rect(5, an ? 19 : 44, 12, 1, PL.bla[0]); L.rect(9, an ? 20 : 45, 3, 2, V[0]); } }, 0, b);
}
function krabba(P, f) {
  const b = f === 1 ? 1 : 0, an = f === 2, R = GLOD;
  for (let i = 0; i < 3; i++) for (const m of [0, 1]) del(P, (L) => { const x = m ? 34 + i * 3 : 17 + i * 3, d = m ? 1 : -1; cap(L, x, 20, x + d * (4 + i % 2), 24, 1.7, 1.4, R, 0.25); cap(L, x + d * (4 + i % 2), 24, x + d * (3 + i), 31, 1.3, 0.8, R, 0.3); }, 0, 0);
  del(P, (L) => { ell(L, 28, 17, 15, 9.4, R); L.rect(14, 22, 28, 2, R[4]); L.rect(15, 21, 26, 1, R[3]); const s = [[24, 12, 28, 16], [28, 16, 26, 20], [28, 16, 34, 15], [34, 15, 37, 18], [34, 15, 35, 11], [20, 15, 22, 18]]; for (const q of s) L.linje(...q, LY[2]); for (const [x, y] of [[28, 16], [34, 15], [27, 15], [22, 18]]) L.px(x, y, LY[0]); for (const x of [20, 26, 32, 38]) { poly(L, [[x - 2, 10 + Math.abs(x - 28) / 5], [x, 5 + Math.abs(x - 28) / 5], [x + 3, 10 + Math.abs(x - 28) / 5]], R[1]); } }, 0, b);
  del(P, (L) => { for (const x of [17, 23]) { L.rect(x, 7, 2, 6, R[2]); ell(L, x + 1, 5.5, 2.8, 2.8, [V[0], V[0], V[1]]); L.rect(x - 1, 5, 2, 2, K); } L.rect(16, 18, 7, 1, R[4]); L.px(17, 19, V[0]); L.px(21, 19, V[0]); }, 0, b);
  const klo = (x, y, s, bi) => (L) => { ell(L, x, y, 6 * s, 5.4 * s, R, bi); poly(L, [[x - 7 * s, y - 2], [x - 1, y + (an ? 0 : 1)], [x - 7 * s, y + 3]], -1); for (let q = Math.floor(x - 8 * s); q < x - 1; q++) { const w = Math.round((x - 1 - q) * (an ? 0.62 : 0.34)); for (let j = -w; j <= w; j++) hal(L, q, Math.round(y + j)); } };
  del(P, (L) => { cap(L, 40, 19, 45, 20, 2, 2, R, 0.2); ell(L, 45, 17, 4, 3.6, R, 0.1); }, 0, b);
  del(P, (L) => { cap(L, 16, 19, 11, an ? 12 : 17, 2.2, 2.2, R); }, 0, b);
  del(P, klo(8, an ? 7 : 14, 1.2, 0), 0, b);
}
function manet(P, f) {
  const b = f === 1 ? 1 : 0, an = f === 2;
  for (const [i, x] of [6, 11, 16, 21, 26].entries()) { const pts = []; for (let k = 0; k < 5; k++) pts.push([x + Math.sin(k * 1.4 + i + f * 1.3) * 2 - (an ? k * 1.6 : 0), 20 + k * 4.6 - (i % 2) * 2, 1.7 - k * 0.22]); del(P, (L) => kurva(L, pts, JEL, 0.2 + (i % 2) * 0.15), 0, b); }
  del(P, (L) => { ell(L, 17, 15, 14.4, 13, JEL); for (let y = 21; y < 30; y++) for (let x = 0; x < 34; x++) hal(L, x, y); for (let i = 0; i < 6; i++) ell(L, 4.6 + i * 5, 20.5, 2.9, 2.6, JEL, i > 3 ? 0.3 : 0.12); L.rect(4, 18, 26, 1, JEL[3]); ell(L, 18, 12, 6, 5.4, [LY[0], LY[0], LY[1], LY[2]]); for (const [x, y] of [[9, 7], [26, 10], [24, 6]]) ell(L, x, y, 1.8, 1.8, [JEL[0], JEL[0]]); L.rect(7, 6, 4, 1, V[0]); L.rect(6, 7, 2, 3, V[0]); }, 0, b);
  P.rect(8, 13 + b, 3, 4, 0x6a2444); P.rect(15, 13 + b, 3, 4, 0x6a2444); P.px(8, 13 + b, V[0]); P.px(15, 13 + b, V[0]); if (an) P.rect(11, 18 + b, 4, 3, 0x6a2444); else P.rect(12, 18 + b, 2, 1, 0x6a2444);
}
function tang(P, f) {
  const b = f === 1 ? 1 : 0, an = f === 2, R = KELP;
  for (const x of [13, 27]) del(P, (L) => { cap(L, x + 3, 37, x + 3, 42, 4.6, 4, R, 0.2); L.rect(x - 2, 42, 11, 3, R[3]); L.rect(x - 2, 42, 10, 1, R[2]); for (let i = 0; i < 3; i++) L.px(x - 1 + i * 3, 44, V[2]); }, 0, 0);
  del(P, (L) => { cap(L, 36, 22, 40, 34, 4.4, 5, R, 0.15); for (let i = 0; i < 3; i++) L.linje(37 + i * 2, 36, 37 + i * 2, 41, R[3]); }, 0, b);
  del(P, (L) => { ell(L, 24, 28, 15, 13.5, R); ell(L, 20, 32, 8, 8, [0xe0e8b0, 0xb8cc8c, 0x90ac70]); for (const [x, y, h] of [[13, 32, 8], [17, 36, 6], [24, 37, 6], [29, 35, 7], [34, 31, 9]]) { cap(L, x, y, x - 1, y + h, 1.5, 0.8, R, 0.25); } }, 0, b);
  del(P, (L) => { karta(L, 29, 24, ['   a   ', '   b   ', 'abbcbba', '  bbb  ', ' bb bb ', ' a   a '], { a: GLOD[0], b: GLOD[1], c: LY[1] }); }, 0, b);
  del(P, (L) => {
    ell(L, 20, 14, 12.5, 10, R); for (const [x, y, x2, y2, y3] of [[12, 8, 9, 2, 10], [18, 6, 17, 0, 8], [25, 6, 28, 1, 9], [30, 10, 35, 6, 15]]) { cap(L, x, y, x2, y2, 2, 0.8, R); }
    for (const [x, h] of [[29, 9], [32, 7]]) cap(L, x, 14, x + 1, 14 + h, 1.5, 0.8, R, 0.2);
    for (const x of [9, 18]) { ell(L, x + 2.5, 13, 3.6, 3.4, [LY[0], LY[1], LY[1], LY[2]]); L.rect(x + 1, 12, 2, 3, K); } L.linje(8, 9, 13, 11, R[4]); L.linje(23, 9, 18, 11, R[4]); ell(L, 14.5, 16.5, 2.6, 2.2, R, -0.1);
    if (an) { L.rect(9, 19, 13, 5, 0x24382c); for (const x of [10, 14, 18]) L.rect(x, 19, 2, 2, V[0]); } else { L.rect(9, 20, 13, 1, R[4]); L.rect(11, 18, 2, 2, V[0]); L.rect(18, 18, 2, 2, V[0]); }
  }, 0, b);
  del(P, (L) => { ell(L, 24, 5, 4.4, 3.6, [0xffe4e4, 0xf8b8c0, 0xe08898, 0xa85870]); for (const q of [[24, 8, 21, 3], [24, 8, 24, 2], [24, 8, 27, 3]]) L.linje(...q, 0xe08898); }, 4, b);
  del(P, (L) => { if (an) { cap(L, 11, 24, 5, 12, 4, 4.4, R); ell(L, 5, 9, 4.6, 4.6, R); } else { cap(L, 11, 24, 6, 35, 4, 4.4, R); ell(L, 6, 37, 5, 4.4, R); } for (let i = 0; i < 3; i++) L.linje(3 + i * 3, an ? 13 : 28, 3 + i * 3, an ? 18 : 33, R[3]); }, 0, b);
}
function orm(P, f) {
  const b = f === 1 ? 1 : 0, an = f === 2, R = SEA;
  const fena = (L, x, y, x2, y2) => { poly(L, [[x - 3, y], [x2, y2], [x + 4, y + 2]], GLOD[2]); L.linje(x - 2, y - 1, x2, y2, GLOD[1]); L.px(x2, y2, GLOD[0]); };
  // svansen och bukten bakom
  del(P, (L) => { fena(L, 70, 46, 76, 38); fena(L, 72, 38, 79, 30); kurva(L, [[50, 74, 8], [62, 68, 7.4], [70, 56, 6.4], [73, 44, 5], [71, 33, 3.6], [74, 25, 2.2]], R); poly(L, [[74, 26], [66, 14], [74, 18], [81, 11], [80, 24]], GLOD[2]); L.linje(74, 24, 69, 16, GLOD[1]); L.linje(75, 24, 79, 14, GLOD[1]); for (const [x, y] of [[66, 64], [71, 54], [73, 45]]) { L.px(x, y, LY[1]); L.px(x + 1, y + 1, LY[2]); } }, 0, b);
  // halsen
  const n = [[24, 20, 8], [30, 30, 9], [30, 42, 10.4], [28, 54, 11], [34, 66, 11.4], [46, 74, 11]];
  del(P, (L) => { for (const [x, y, u, v] of [[33, 18, 43, 11], [38, 27, 48, 22], [40, 38, 50, 35], [39, 50, 49, 49]]) fena(L, x, y, u, v); kurva(L, n, R); }, 0, b);
  del(P, (L) => { kurva(L, [[21, 26, 4], [23, 34, 5], [22, 44, 6], [20, 55, 6.4], [25, 67, 6]], [LY[0], LY[1], LY[2], GLOD[1]]); for (let i = 0; i < 11; i++) L.linje(14 + Math.max(0, 5 - i), 27 + i * 4, 29, 28 + i * 4, GLOD[2]); }, 0, b, 0);
  for (const [x, y] of [[33, 32], [36, 41], [35, 50], [34, 58], [40, 64], [31, 36], [39, 46]]) { P.px(x, y + b, R[0]); P.px(x + 1, y + b, R[1]); P.px(x + 2, y + 1 + b, R[3]); }
  // huvudet
  const dy = b + (an ? 4 : 0), dx = an ? -1 : 0;
  del(P, (L) => { for (const [x, y, u, v] of [[27, 10, 38, 1], [29, 14, 42, 7], [22, 7, 28, -2]]) { kurva(L, [[x, y, 2.2], [(x + u) / 2, (y + v) / 2 + 1, 1.8], [u, v, 0.7]], GLOD); } }, dx, dy);
  if (an) del(P, (L) => { cap(L, 20, 23, 6, 29, 4, 2.4, R, 0.25); poly(L, [[4, 20], [20, 18], [20, 24], [6, 28]], 0x8c2840); for (const x of [7, 11, 15]) L.rect(x, 25 - (x > 10 ? 1 : 0), 2, 2, V[0]); }, dx, dy);
  del(P, (L) => {
    ell(L, 22, 14, 10, 8.4, R); cap(L, 16, 16, 5.5, 18, 6, 4, R); L.rect(2, 15, 2, 2, K); L.px(5, 14, R[4]); if (!an) { L.linje(3, 21, 17, 21, R[4]); }
    for (const x of an ? [4, 8, 12, 16] : [5, 10]) { L.rect(x, 21, 2, 3, V[0]); } L.linje(13, 9, 20, 12, R[4]); L.rect(15, 11, 5, 4, R[4]); L.rect(15, 12, 4, 3, LY[1]); L.rect(15, 12, 2, 1, LY[0]); L.rect(17, 12, 1, 3, K); poly(L, [[26, 14], [34, 18], [27, 22]], GLOD[2]); L.linje(27, 15, 32, 18, GLOD[1]);
  }, dx, dy);
  // vattnet framför
  del(P, (L) => { ell(L, 42, 78, 38, 4.6, [0x7cd4e8, 0x4aa4cc, 0x2f78a8, 0x245c88]); for (const [x, w] of [[12, 9], [30, 13], [54, 10], [68, 6]]) { L.rect(x, 75, w, 1, V[0]); L.rect(x + 2, 74, w - 4, 1, 0xc4f0f8); } for (const [x, y] of [[16, 71], [20, 73], [60, 72], [48, 72], [66, 74]]) L.px(x, y, V[0]); L.rect(22, 80, 30, 1, 0x1e4c74); });
}
const RITA = {
  wolf: (P, f) => varg(P, f, SK, SKM, LY, 1), wolf2: (P, f) => varg(P, f, IS, ISM, [V[0], 0x68b8f4, 0x3c78cc], 0),
  moth: (P, f) => fjaril(P, f, LIL, [0x9a78b8, 0x74508e, 0x553868, 0x3c264c, 0x2a1a38], LY), moth2: (P, f) => fjaril(P, f, IS, ISM, [V[0], 0x9cd8fa, 0x5c9ee0, 0x3c78c0]),
  golem: (P, f) => golem(P, f, STEN, MOS, LY, 0), golem2: (P, f) => golem(P, f, ISM, SNO, [V[0], 0x8ad4fa, 0x4090dc], 1),
  wisp: (P, f) => irrbloss(P, f, TEAL), bat: (P, f) => fladder(P, f, SK), ghost: (P, f) => spoke(P, f, IS), stag: (P, f) => alg(P, f, SK),
  warden: (P, f) => jatte(P, f, IS, ISM, [V[0], 0x68c4f8, 0x3480d0], 1), giant: (P, f) => jatte(P, f, SK, SKM, LY, 0),
  crab: krabba, jelly: manet, kelp: tang, serpent: orm,
};
const cache = new Map();
export function foeSpr(kind, f = 0) {
  const k = kind + f; let c = cache.get(k);
  if (!c) { const [w0, h0] = SIZE[kind], P0 = A.Pix(w0, h0), P = A.Pix(w0 + 2, h0 + 1); RITA[kind]?.(P0, f); for (let y = 0; y < h0; y++) for (let x = 0; x < w0; x++) P.px(x + 1, y + 1, P0.get(x, y)); P.kontur(); c = P.canvas(); cache.set(k, c); }
  return c;
}
// ansiktsrutan i turordningen (18×15)
const ANS = { wolf: [0, 1], wolf2: [0, 1], moth: [0, 7], moth2: [0, 7], golem: [6, 11], golem2: [6, 11], wisp: [5, 13], bat: [14, 2], ghost: [6, 5], stag: [3, 16], warden: [24, 13], giant: [24, 13], crab: [11, 2], jelly: [4, 7], kelp: [6, 6], serpent: [9, 2] };
export function foeFace(c, kind, x, y) { const [sx, sy] = ANS[kind] || [0, 0]; c.drawImage(foeSpr(kind, 0), sx, sy, 18, 15, Math.round(x), Math.round(y), 18, 15); }
