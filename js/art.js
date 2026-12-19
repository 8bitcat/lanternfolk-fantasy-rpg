// All grafik i Lanternfolk, ritad pixel för pixel med Drömgårdens kit (js/kit.js, window.ARK): följeslagarna (djur med
// lyktor, sidovy åt höger), nattvarelserna (åt vänster), stridens bakgrund, nattkartan med byarna, lägret och ikonerna.
// Regler (grafikstilar/dromgarden): 1 bildpunkt = 1 spelpixel, ljus uppifrån vänster, 3–5 toner per material,
// sel-out-kontur (P.kontur), varma skuggor, gräddvitt i stället för vitt, markskugga under allt som står på marken.
// Lanternfolks egen ton: varmt lyktgult mot djupblå natt, byarna glöder orange.
const A = window.ARK, C = A.PAL;
const K = C.kontur, TRA = C.tra, PAP = C.papper, STEN = C.sten, GUL = C.gul, ROD = C.rod, GRAS = C.gras, VAT = C.vatten, LILA = C.lila, BLA = C.bla, VIT = C.vitt, JORD = C.jord;
const KRI = [0x9ad4cc, 0x6cb8b0, 0x4f9d9a, 0x36706e], GLOD = [0xffb070, 0xf0843c, 0xd9532b, 0x9a3420], PLUM = [0x54405a, 0x3c2a3e, 0x2a1d2e];
const ROSA = [0xffd8dc, 0xf6aab8, 0xdc7890, 0x9e4a62];
// nattens blå och lyktans gula (konceptets palett #141a33 #3e5a7a #f7e7b4 #f5a623 #7ac74f)
const NATT = [0x7c98b8, 0x56749a, 0x3e5a7a, 0x28385c, 0x1c2646, 0x141a33];
const LYKT = [0xfff6d8, 0xf7e7b4, 0xf5c860, 0xf5a623, 0xc87818];
const MOSS = [0xb8e07a, 0x7ac74f, 0x58a03c, 0x3c7a30, 0x2a5a26];
const ICE = [0xeef8ff, 0xc8e4f6, 0x9cc8e8, 0x6c9cc8, 0x4a6e9c];
const SHADOW = [0x6a6aa8, 0x4c4c88, 0x363666, 0x26264a, 0x1a1a34];
const cache = new Map();
export function spr(key, w, h, fn, outline = true) {
  let c = cache.get(key);
  if (!c) { const P = A.Pix(w, h); fn(P); if (outline) P.kontur(); c = P.canvas(); cache.set(key, c); }
  return c;
}
// en spegelvänd/roterad kopia av en sprite (fallen hjälte ligger ner)
function lying(src, key) {
  let c = cache.get(key);
  if (!c) { c = document.createElement('canvas'); c.width = src.height; c.height = src.width; const g = c.getContext('2d'); g.translate(src.height, 0); g.rotate(Math.PI / 2); g.drawImage(src, 0, 0); cache.set(key, c); }
  return c;
}

// ======================================================================= IKONER (16×16, ritas 1:1)
const ICON = {
  coin(P) { P.ellips(8, 8, 6, 6, GUL[2]); P.ellips(8, 8, 5, 5, GUL[1]); P.rect(6, 4, 3, 1, GUL[0]); P.rect(4, 6, 1, 3, GUL[0]); P.rect(7, 5, 2, 6, GUL[2]); P.px(7, 5, GUL[3]); P.rect(6, 6, 4, 1, GUL[3]); P.rect(6, 9, 4, 1, GUL[3]); P.px(11, 11, GUL[3]); },
  rep(P) { // stjärna i lagerkrans
    for (let i = 0; i < 5; i++) { P.px(3, 5 + i * 1.6, GRAS[2]); P.px(12, 5 + i * 1.6, GRAS[3]); P.px(4, 12, GRAS[2]); P.px(11, 12, GRAS[3]); }
    P.rect(2, 6, 2, 2, GRAS[2]); P.rect(12, 6, 2, 2, GRAS[3]); P.rect(3, 10, 2, 2, GRAS[1]); P.rect(11, 10, 2, 2, GRAS[3]);
    P.rect(7, 3, 2, 2, GUL[1]); P.rect(5, 5, 6, 2, GUL[1]); P.rect(6, 7, 4, 2, GUL[1]); P.rect(5, 9, 2, 2, GUL[2]); P.rect(9, 9, 2, 2, GUL[2]); P.px(7, 3, GUL[0]); P.px(6, 5, GUL[0]); P.px(8, 8, GUL[2]);
  },
  clock(P) { P.ellips(8, 8, 6, 6, TRA[3]); P.ellips(8, 8, 5, 5, VIT[0]); P.rect(5, 4, 3, 1, 0xffffff & VIT[0]); P.rect(8, 4, 1, 5, K); P.rect(8, 8, 3, 1, K); P.px(8, 3, TRA[2]); P.px(13, 8, VIT[2]); P.px(8, 13, VIT[2]); P.px(3, 8, VIT[2]); },
  moon(P) { for (let y = 1; y < 15; y++) for (let x = 1; x < 14; x++) { const a1 = (x - 7) ** 2 + (y - 8) ** 2, a2 = (x - 10) ** 2 + (y - 6) ** 2; if (a1 <= 36.5 && a2 > 26) P.px(x, y, a1 > 25 ? GUL[2] : GUL[1]); } P.px(3, 6, GUL[0]); P.px(3, 7, GUL[0]); P.px(4, 4, GUL[0]); P.px(13, 3, VIT[0]); P.px(12, 4, VIT[1]); P.px(14, 4, VIT[1]); P.px(13, 5, VIT[1]); },
  blossom(P) { const pet = [[8, 3], [12, 7], [10, 12], [5, 12], [3, 7]]; for (const [x, y] of pet) { P.ellips(x, y, 3, 3, ROSA[1]); P.ellips(x - 1, y - 1, 1, 1, ROSA[0]); } P.ellips(8, 8, 2, 2, GUL[1]); P.px(7, 7, GUL[0]); P.px(9, 9, GUL[2]); },
  sword(P) { for (let i = 0; i < 8; i++) { P.px(4 + i, 11 - i, STEN[0]); P.px(5 + i, 11 - i, STEN[1]); P.px(5 + i, 12 - i, STEN[2]); } P.rect(2, 10, 5, 2, GUL[2]); P.px(3, 10, GUL[0]); P.rect(3, 12, 2, 2, TRA[3]); P.px(2, 14, GUL[1]); },
  armor(P) { P.rect(3, 3, 10, 6, STEN[1]); P.rect(4, 9, 8, 2, STEN[1]); P.rect(5, 11, 6, 1, STEN[2]); P.rect(6, 12, 4, 1, STEN[2]); P.rect(7, 13, 2, 1, STEN[3]); P.rect(4, 4, 2, 5, STEN[0]); P.rect(12, 4, 1, 6, STEN[2]); P.rect(7, 4, 2, 7, ROD[1]); P.rect(5, 6, 6, 2, ROD[1]); P.px(7, 4, ROD[0]); },
  charm(P) { P.linje(4, 2, 8, 7, GUL[2]); P.linje(12, 2, 8, 7, GUL[2]); P.ellips(8, 10, 3, 3, KRI[2]); P.ellips(8, 10, 2, 2, KRI[1]); P.px(7, 9, KRI[0]); P.px(8, 9, VIT[0]); },
  chest(P) { P.rect(2, 7, 12, 7, TRA[2]); P.rect(2, 4, 12, 4, TRA[1]); P.rect(3, 3, 10, 1, TRA[1]); P.rect(2, 7, 12, 1, TRA[3]); P.rect(3, 4, 4, 1, TRA[0]); P.rect(4, 3, 1, 11, STEN[2]); P.rect(11, 3, 1, 11, STEN[2]); P.rect(7, 7, 2, 3, GUL[1]); P.px(7, 7, GUL[0]); P.rect(2, 12, 12, 2, TRA[3]); },
  horse(P) { P.rect(5, 3, 3, 2, TRA[2]); P.rect(4, 5, 5, 4, TRA[1]); P.rect(8, 6, 4, 3, TRA[1]); P.rect(10, 8, 3, 3, TRA[1]); P.rect(11, 10, 3, 2, TRA[2]); P.rect(3, 4, 2, 7, TRA[4]); P.px(6, 3, TRA[0]); P.rect(5, 5, 2, 1, TRA[0]); P.px(9, 7, K); P.px(13, 11, TRA[3]); P.rect(4, 9, 4, 5, TRA[2]); P.rect(4, 13, 4, 1, TRA[3]); },
  note(P) { P.rect(3, 3, 10, 11, PAP[1]); P.rect(3, 3, 10, 1, PAP[0]); P.rect(12, 4, 1, 10, PAP[3]); for (let y = 6; y < 13; y += 2) P.rect(5, y, 6, 1, PAP[4]); P.rect(7, 1, 2, 3, ROD[1]); P.px(7, 1, ROD[0]); },
  map(P) { P.rect(2, 3, 4, 11, PAP[1]); P.rect(6, 2, 4, 11, PAP[2]); P.rect(10, 3, 4, 11, PAP[1]); P.rect(2, 3, 4, 1, PAP[0]); P.linje(3, 11, 7, 7, ROD[2]); P.linje(7, 7, 11, 9, ROD[2]); P.rect(10, 5, 3, 3, GRAS[2]); P.px(11, 8, ROD[1]); P.rect(3, 5, 2, 2, VAT[1]); },
  gear(P) { P.ellips(8, 8, 5, 5, STEN[2]); for (const [x, y] of [[7, 1], [7, 13], [1, 7], [13, 7], [3, 3], [11, 3], [3, 11], [11, 11]]) P.rect(x, y, 2, 2, STEN[2]); P.ellips(8, 8, 4, 4, STEN[1]); P.ellips(8, 8, 2, 2, STEN[3]); P.rect(5, 5, 2, 1, STEN[0]); },
  friends(P) { P.ellips(5, 5, 2, 2, C.hud[0][1]); P.rect(2, 9, 6, 5, KRI[1]); P.rect(2, 9, 6, 1, KRI[0]); P.ellips(11, 6, 2, 2, C.hud[2][1]); P.rect(8, 10, 6, 4, ROD[1]); P.rect(8, 10, 6, 1, ROD[0]); P.px(4, 5, K); P.px(10, 6, K); P.rect(3, 2, 4, 2, 0xd8a848); P.rect(9, 3, 4, 2, 0x2e2426); },
  bag(P) { P.rect(3, 6, 10, 8, TRA[1]); P.rect(3, 6, 10, 1, TRA[0]); P.rect(12, 7, 1, 7, TRA[3]); P.rect(3, 13, 10, 1, TRA[3]); P.rect(5, 3, 1, 4, TRA[3]); P.rect(10, 3, 1, 4, TRA[3]); P.rect(5, 2, 6, 1, TRA[3]); P.ellips(8, 10, 2, 2, GUL[1]); P.px(7, 9, GUL[0]); },
  guild(P) { P.rect(3, 7, 10, 7, STEN[1]); P.rect(3, 7, 1, 7, STEN[0]); P.rect(12, 7, 1, 7, STEN[2]); for (let i = 0; i < 6; i++) P.rect(2 + i, 7 - i, 12 - i * 2, 1, ROD[1 + (i === 0 ? 1 : 0)]); P.px(7, 1, ROD[0]); P.rect(6, 10, 4, 4, TRA[3]); P.rect(6, 10, 4, 1, TRA[2]); P.px(9, 12, GUL[1]); P.rect(10, 3, 2, 3, STEN[2]); },
  heroes(P) { P.ellips(8, 6, 3, 3, C.hud[0][1]); P.rect(5, 2, 7, 3, STEN[1]); P.rect(4, 4, 9, 1, STEN[2]); P.rect(8, 0, 1, 2, ROD[1]); P.px(7, 6, K); P.px(9, 6, K); P.rect(4, 9, 8, 5, KRI[1]); P.rect(4, 9, 8, 1, KRI[0]); P.rect(7, 9, 2, 5, GUL[1]); },
  lock(P) { P.rect(4, 7, 8, 7, GUL[2]); P.rect(4, 7, 8, 1, GUL[1]); P.rect(4, 7, 1, 6, GUL[1]); P.rect(5, 3, 1, 4, STEN[2]); P.rect(10, 3, 1, 4, STEN[2]); P.rect(6, 2, 4, 1, STEN[2]); P.rect(7, 9, 2, 3, TRA[4]); },
  potion(P) { P.rect(7, 2, 2, 3, VIT[1]); P.rect(6, 1, 4, 1, TRA[2]); P.ellips(8, 10, 4, 4, VIT[1]); P.ellips(8, 11, 3, 3, ROD[1]); P.rect(5, 10, 6, 1, ROD[0]); P.px(6, 8, VIT[0]); P.px(6, 9, VIT[0]); },
  up(P) { P.rect(7, 4, 2, 9, GRAS[2]); for (let i = 0; i < 4; i++) P.rect(4 + i, 7 - i, 8 - i * 2, 1, GRAS[1]); P.px(7, 4, GRAS[0]); },
  close(P) { for (let i = 0; i < 9; i++) { P.rect(3 + i, 3 + i, 2, 2, ROD[1]); P.rect(11 - i, 3 + i, 2, 2, ROD[1]); } P.rect(3, 3, 1, 1, ROD[0]); },
  check(P) { for (let i = 0; i < 4; i++) P.rect(2 + i, 7 + i, 2, 2, GRAS[1]); for (let i = 0; i < 7; i++) P.rect(6 + i, 10 - i, 2, 2, GRAS[1]); P.px(2, 7, GRAS[0]); },
  book(P) { P.rect(2, 3, 12, 10, TRA[2]); P.rect(3, 3, 5, 9, PAP[0]); P.rect(8, 3, 5, 9, PAP[1]); P.rect(7, 3, 2, 10, TRA[3]); for (let y = 5; y < 11; y += 2) { P.rect(4, y, 3, 1, PAP[3]); P.rect(9, y, 3, 1, PAP[3]); } P.rect(10, 11, 1, 4, ROD[1]); },
  trophy(P) { P.rect(4, 2, 8, 6, GUL[1]); P.rect(5, 8, 6, 1, GUL[2]); P.rect(7, 9, 2, 2, GUL[2]); P.rect(5, 11, 6, 2, TRA[3]); P.rect(5, 11, 6, 1, TRA[2]); P.rect(2, 3, 2, 3, GUL[2]); P.rect(12, 3, 2, 3, GUL[2]); P.rect(5, 2, 2, 5, GUL[0]); P.px(11, 7, GUL[3]); },
  key(P) { P.ellips(5, 6, 3, 3, GUL[1]); P.ellips(5, 6, 1, 1, TRA[4]); P.rect(7, 6, 7, 2, GUL[2]); P.rect(11, 8, 1, 3, GUL[2]); P.rect(13, 8, 1, 2, GUL[2]); P.px(4, 4, GUL[0]); },
  gift(P) { P.rect(2, 6, 12, 8, ROD[1]); P.rect(2, 6, 12, 1, ROD[0]); P.rect(7, 4, 2, 10, GUL[1]); P.rect(2, 9, 12, 1, GUL[1]); P.rect(4, 3, 3, 3, GUL[2]); P.rect(9, 3, 3, 3, GUL[2]); P.px(7, 4, GUL[0]); P.rect(2, 12, 12, 2, ROD[2]); },
  bell(P) { P.rect(5, 4, 6, 7, GUL[1]); P.rect(4, 8, 8, 3, GUL[1]); P.rect(3, 11, 10, 1, GUL[2]); P.rect(7, 2, 2, 2, GUL[2]); P.rect(7, 12, 2, 2, TRA[3]); P.rect(6, 5, 1, 5, GUL[0]); },
  star(P) { P.rect(7, 2, 2, 3, GUL[1]); P.rect(3, 5, 10, 2, GUL[1]); P.rect(5, 7, 6, 2, GUL[1]); P.rect(4, 9, 3, 2, GUL[1]); P.rect(9, 9, 3, 2, GUL[1]); P.rect(3, 11, 2, 2, GUL[2]); P.rect(11, 11, 2, 2, GUL[2]); P.px(7, 3, GUL[0]); P.rect(4, 5, 3, 1, GUL[0]); },
  heart(P) { P.rect(3, 4, 4, 5, ROD[1]); P.rect(9, 4, 4, 5, ROD[1]); P.rect(4, 9, 8, 2, ROD[1]); P.rect(6, 11, 4, 1, ROD[2]); P.rect(7, 12, 2, 1, ROD[2]); P.rect(6, 6, 4, 3, ROD[1]); P.rect(4, 4, 2, 2, ROD[0]); P.rect(12, 5, 1, 4, ROD[2]); },
  music(P) { P.rect(6, 3, 1, 8, K); P.rect(11, 2, 1, 8, K); P.rect(6, 2, 6, 2, TRA[3]); P.ellips(5, 11, 2, 2, TRA[3]); P.ellips(10, 10, 2, 2, TRA[3]); P.px(4, 10, TRA[1]); P.px(9, 9, TRA[1]); },
  sound(P) { P.rect(2, 6, 3, 4, STEN[2]); P.rect(5, 4, 2, 8, STEN[2]); P.rect(7, 2, 1, 12, STEN[2]); P.px(10, 6, STEN[3]); P.px(10, 9, STEN[3]); P.rect(11, 7, 1, 2, STEN[3]); P.rect(12, 4, 1, 8, STEN[3]); P.rect(3, 6, 1, 1, STEN[0]); },
  globe(P) { P.ellips(8, 8, 6, 6, VAT[2]); P.ellips(8, 8, 5, 5, VAT[1]); P.rect(5, 5, 3, 3, GRAS[2]); P.rect(9, 9, 3, 2, GRAS[2]); P.rect(4, 9, 2, 2, GRAS[3]); P.px(5, 4, VAT[0]); P.px(4, 5, VAT[0]); },
  plus(P) { P.rect(7, 3, 2, 10, GRAS[1]); P.rect(3, 7, 10, 2, GRAS[1]); P.px(7, 3, GRAS[0]); P.px(3, 7, GRAS[0]); },
  hammer(P) { for (let i = 0; i < 8; i++) P.rect(4 + i, 12 - i, 1, 1, TRA[2]); P.rect(9, 2, 5, 4, STEN[2]); P.rect(9, 2, 5, 1, STEN[1]); P.rect(13, 3, 1, 3, STEN[3]); },
  bed(P) { P.rect(2, 8, 12, 4, ROD[1]); P.rect(2, 8, 12, 1, ROD[0]); P.rect(2, 5, 4, 4, VIT[0]); P.rect(1, 4, 1, 10, TRA[3]); P.rect(14, 7, 1, 7, TRA[3]); P.rect(2, 12, 12, 1, TRA[2]); },
  risk(P) { for (let i = 0; i < 9; i++) { P.px(3 + i, 3 + i, STEN[1]); P.px(12 - i, 3 + i, STEN[1]); P.px(4 + i, 3 + i, STEN[2]); P.px(11 - i, 3 + i, STEN[2]); } P.rect(2, 11, 3, 3, TRA[3]); P.rect(11, 11, 3, 3, TRA[3]); },
  back(P) { P.rect(5, 7, 9, 2, TRA[2]); for (let i = 0; i < 4; i++) P.rect(5 - i, 7 - i, 1, 2 + i * 2, TRA[2]); P.px(2, 7, TRA[1]); },
  crown(P) { P.rect(3, 6, 10, 6, GUL[1]); P.rect(3, 4, 2, 2, GUL[1]); P.rect(7, 3, 2, 3, GUL[1]); P.rect(11, 4, 2, 2, GUL[1]); P.rect(3, 10, 10, 2, GUL[2]); P.px(8, 8, ROD[1]); P.px(5, 8, KRI[1]); P.px(11, 8, KRI[1]); P.rect(4, 6, 2, 1, GUL[0]); },
  share(P) { P.rect(3, 7, 10, 7, KRI[1]); P.rect(3, 7, 10, 1, KRI[0]); P.rect(7, 2, 2, 8, TRA[3]); for (let i = 0; i < 3; i++) P.rect(5 + i, 4 - i, 6 - i * 2, 1, TRA[3]); },
  eye(P) { P.ellips(8, 8, 6, 4, VIT[0]); P.rect(2, 8, 13, 1, VIT[1]); P.ellips(8, 8, 3, 3, KRI[2]); P.ellips(8, 8, 1, 1, K); P.px(7, 6, VIT[0]); P.rect(3, 4, 10, 1, TRA[3]); P.px(2, 5, TRA[3]); P.px(13, 5, TRA[3]); },
  star2(P) { ICON.star(P); },
  // klassikoner
  helm(P) { P.rect(3, 3, 10, 9, STEN[1]); P.rect(4, 2, 8, 1, STEN[1]); P.rect(3, 8, 10, 1, K); P.rect(4, 3, 3, 4, STEN[0]); P.rect(12, 4, 1, 8, STEN[2]); P.rect(7, 0, 2, 3, ROD[1]); P.rect(3, 12, 10, 1, STEN[2]); },
  hat(P) { P.rect(1, 11, 14, 2, LILA[2]); P.rect(4, 7, 8, 4, LILA[2]); P.rect(5, 4, 5, 3, LILA[2]); P.rect(7, 2, 3, 2, LILA[2]); P.rect(9, 1, 3, 1, LILA[2]); P.rect(5, 7, 2, 3, LILA[1]); P.rect(8, 8, 2, 2, GUL[1]); P.rect(4, 10, 8, 1, ROD[1]); },
  hood(P) { P.rect(3, 3, 10, 11, GRAS[3]); P.rect(4, 2, 8, 1, GRAS[3]); P.rect(12, 1, 2, 2, GRAS[3]); P.rect(5, 6, 6, 6, C.hud[0][1]); P.rect(5, 6, 6, 1, GRAS[4]); P.px(6, 8, K); P.px(9, 8, K); P.rect(4, 3, 2, 3, GRAS[2]); },
  bow(P) { for (let y = 2; y <= 13; y++) P.px(5 + (y > 4 && y < 11 ? 2 : y > 3 && y < 12 ? 1 : 0), y, TRA[2]); P.rect(5, 2, 1, 12, VIT[1]); P.linje(4, 8, 13, 8, TRA[3]); P.rect(12, 7, 2, 3, ROD[1]); },
  shell(P) { P.ellips(8, 8, 6, 5, GUL[1]); P.rect(6, 12, 4, 2, GUL[2]); for (let i = -2; i <= 2; i++) P.linje(8, 12, 8 + i * 2, 4, GUL[2]); P.px(5, 5, GUL[0]); },
  anvil(P) { P.rect(2, 5, 12, 3, STEN[2]); P.rect(2, 5, 12, 1, STEN[1]); P.rect(5, 8, 6, 3, STEN[3]); P.rect(3, 11, 10, 2, STEN[3]); P.rect(13, 6, 2, 1, STEN[2]); P.rect(6, 2, 4, 2, GLOD[1]); P.px(7, 1, GLOD[0]); },
  // 1.1
  harp(P) { P.rect(3, 2, 2, 12, GUL[2]); P.rect(3, 2, 9, 2, GUL[1]); P.rect(11, 3, 2, 3, GUL[1]); P.linje(12, 5, 6, 13, GUL[2]); P.rect(3, 12, 5, 2, GUL[2]); for (let x = 5; x <= 9; x += 2) P.rect(x, 4, 1, 8 - (x - 5), VIT[0]); P.px(3, 2, GUL[0]); },
  snow(P) { const c = BLA[0]; P.rect(7, 1, 2, 14, c); P.rect(1, 7, 14, 2, c); for (let i = 0; i < 5; i++) { P.rect(3 + i, 3 + i, 2, 2, c); P.rect(11 - i, 3 + i, 2, 2, c); } P.rect(5, 2, 1, 2, c); P.rect(10, 2, 1, 2, c); P.rect(5, 12, 1, 2, c); P.rect(10, 12, 1, 2, c); P.rect(7, 7, 2, 2, VIT[0]); P.px(7, 1, VIT[0]); },
  lantern(P) { P.rect(6, 1, 4, 1, STEN[3]); P.rect(7, 2, 2, 1, STEN[3]); P.rect(4, 3, 8, 2, ROD[2]); P.rect(4, 5, 8, 7, GUL[1]); P.rect(5, 6, 3, 5, GUL[0]); P.rect(4, 5, 1, 7, ROD[1]); P.rect(11, 5, 1, 7, ROD[2]); P.rect(4, 12, 8, 2, ROD[2]); P.rect(7, 14, 2, 1, GUL[2]); },
  curio(P) { P.rect(2, 12, 12, 2, TRA[2]); P.rect(2, 12, 12, 1, TRA[1]); P.ellips(5, 9, 2, 3, KRI[1]); P.px(4, 7, KRI[0]); P.rect(9, 6, 4, 6, GUL[1]); P.rect(10, 5, 2, 1, GUL[2]); P.px(9, 6, GUL[0]); P.rect(7, 3, 2, 3, ROD[1]); P.px(7, 3, ROD[0]); },
  banner(P) { P.rect(3, 1, 10, 1, TRA[3]); P.rect(4, 2, 8, 9, ROD[1]); P.rect(4, 2, 2, 9, ROD[0]); P.rect(10, 2, 2, 9, ROD[2]); for (let i = 0; i < 3; i++) { P.rect(4 + i, 11 + i, 3 - i, 1, ROD[1]); P.rect(9 + i, 11 + i, 3 - i, 1, ROD[2]); } P.rect(7, 5, 2, 3, GUL[1]); P.px(7, 5, GUL[0]); },
  paw(P) { P.ellips(8, 10, 4, 3, TRA[2]); P.ellips(8, 9, 3, 2, TRA[1]); for (const [x, y] of [[3, 5], [6, 3], [10, 3], [13, 5]]) { P.ellips(x, y, 1.5, 1.5, TRA[2]); P.px(x, y - 1, TRA[1]); } },
  medal(P) { P.rect(5, 1, 2, 6, ROD[1]); P.rect(9, 1, 2, 6, BLA[2]); P.ellips(8, 10, 5, 5, GUL[2]); P.ellips(8, 10, 4, 4, GUL[1]); P.rect(7, 8, 2, 5, GUL[2]); P.rect(6, 9, 4, 1, GUL[2]); P.px(6, 8, GUL[0]); P.px(5, 9, GUL[0]); },
  tasks(P) { P.rect(3, 2, 10, 12, PAP[1]); P.rect(3, 2, 10, 1, PAP[0]); P.rect(12, 3, 1, 11, PAP[3]); for (let i = 0; i < 3; i++) { P.rect(5, 4 + i * 3, 2, 2, i < 2 ? GRAS[2] : PAP[3]); P.rect(8, 5 + i * 3, 4, 1, PAP[4]); } P.rect(2, 1, 12, 2, TRA[2]); P.rect(2, 13, 12, 2, TRA[2]); },
  news(P) { P.rect(2, 3, 12, 10, ROD[1]); P.rect(2, 3, 12, 1, ROD[0]); P.rect(2, 12, 12, 1, ROD[2]); for (const [x, y] of [[4, 6], [8, 6], [11, 6]]) P.rect(x, y, 2, 4, VIT[0]); P.rect(6, 6, 1, 4, VIT[0]); P.px(5, 7, VIT[0]); P.rect(9, 9, 2, 1, VIT[0]); },
  oil(P) { P.rect(6, 1, 4, 2, TRA[3]); P.rect(5, 3, 6, 1, TRA[2]); P.ellips(8, 10, 5, 5, LYKT[3]); P.ellips(8, 10, 4, 4, LYKT[2]); P.rect(5, 7, 2, 3, LYKT[0]); P.px(6, 6, LYKT[1]); P.rect(5, 14, 7, 1, LYKT[4]); },
  owl(P) { P.ellips(8, 9, 6, 6, NATT[1]); P.ellips(8, 10, 4, 4, NATT[0]); P.rect(3, 2, 2, 3, NATT[2]); P.rect(11, 2, 2, 3, NATT[2]); P.ellips(6, 7, 2, 2, LYKT[1]); P.ellips(10, 7, 2, 2, LYKT[1]); P.px(6, 7, K); P.px(10, 7, K); P.rect(7, 9, 2, 2, LYKT[3]); },
  flame(P) { P.ellips(8, 10, 5, 5, GLOD[2]); P.ellips(8, 9, 3, 5, GLOD[1]); P.rect(7, 2, 2, 4, GLOD[1]); P.ellips(8, 11, 2, 3, LYKT[1]); P.px(8, 1, GLOD[0]); },
  shield(P) { P.rect(3, 2, 10, 8, STEN[1]); P.rect(4, 10, 8, 2, STEN[1]); P.rect(5, 12, 6, 1, STEN[2]); P.rect(6, 13, 4, 1, STEN[2]); P.rect(7, 14, 2, 1, STEN[3]); P.rect(4, 3, 3, 6, STEN[0]); P.rect(7, 3, 2, 10, LYKT[3]); P.rect(3, 6, 10, 2, LYKT[3]); },
  skull(P) { P.ellips(8, 7, 5, 5, VIT[0]); P.rect(5, 11, 6, 3, VIT[0]); P.ellips(6, 7, 1, 2, K); P.ellips(10, 7, 1, 2, K); P.rect(7, 12, 1, 2, K); P.rect(9, 12, 1, 2, K); },
  village(P) { P.rect(3, 8, 10, 6, TRA[1]); for (let i = 0; i < 6; i++) P.rect(2 + i, 8 - i, 12 - i * 2, 1, ROD[2]); P.rect(7, 10, 2, 4, TRA[3]); P.rect(4, 9, 2, 2, LYKT[2]); P.rect(10, 9, 2, 2, LYKT[2]); },
  road(P) { for (let i = 0; i < 5; i++) P.rect(2 + i * 3, 12 - i * 2, 2, 2, LYKT[3]); P.ellips(13, 3, 2, 2, LYKT[2]); },
  speed(P) { for (let k = 0; k < 2; k++) for (let i = 0; i < 5; i++) { P.rect(3 + k * 5 + i, 3 + i, 1, 1, LYKT[1]); P.rect(3 + k * 5 + i, 12 - i, 1, 1, LYKT[1]); P.rect(3 + k * 5 + i, 4 + i, 1, 8 - i * 2, LYKT[3]); } },
  auto(P) { P.ellips(8, 8, 6, 6, NATT[1]); P.ellips(8, 8, 4, 4, NATT[3]); P.rect(6, 5, 1, 6, LYKT[1]); P.rect(7, 6, 1, 4, LYKT[1]); P.rect(8, 7, 1, 2, LYKT[1]); P.rect(9, 5, 1, 6, LYKT[1]); P.rect(10, 6, 1, 4, LYKT[1]); P.rect(11, 7, 1, 2, LYKT[1]); },
  tent(P) { for (let i = 0; i < 9; i++) P.rect(8 - i * 0.8, 4 + i, 1 + i * 1.6, 1, i < 4 ? ROD[1] : ROD[2]); P.rect(7, 8, 2, 5, K); P.rect(1, 13, 14, 1, TRA[3]); },
  giant(P) { P.ellips(8, 9, 6, 6, SHADOW[2]); P.ellips(8, 8, 5, 5, SHADOW[1]); P.rect(5, 6, 2, 2, LYKT[2]); P.rect(9, 6, 2, 2, LYKT[2]); P.rect(5, 11, 6, 1, K); P.rect(3, 1, 2, 4, SHADOW[3]); P.rect(11, 1, 2, 4, SHADOW[3]); },
  sun(P) { P.ellips(8, 8, 4, 4, LYKT[2]); P.ellips(7, 7, 2, 2, LYKT[0]); for (const [x, y] of [[8, 1], [8, 15], [1, 8], [15, 8], [3, 3], [13, 3], [3, 13], [13, 13]]) P.rect(x - 1, y - 1, 2, 2, LYKT[3]); },
  // 1.1: säck och tunna lyktolja (p5), vagnarna (p6)
  sack(P) { P.ellips(8, 10, 6, 5, TRA[1]); P.rect(4, 6, 8, 6, TRA[1]); P.rect(5, 3, 6, 3, TRA[2]); P.rect(6, 2, 4, 1, TRA[2]); P.rect(5, 5, 6, 1, ROD[2]); P.rect(4, 7, 2, 5, TRA[0]); P.rect(12, 8, 1, 5, TRA[3]); P.ellips(8, 10, 2, 2, LYKT[3]); P.px(7, 9, LYKT[0]); P.rect(9, 1, 3, 2, LYKT[2]); P.px(10, 0, LYKT[0]); },
  barrel(P) { P.rect(3, 2, 10, 12, TRA[2]); P.rect(2, 4, 12, 8, TRA[2]); P.rect(3, 2, 3, 12, TRA[1]); P.rect(2, 4, 1, 8, TRA[1]); P.rect(12, 3, 1, 10, TRA[3]); for (const y of [4, 11]) P.rect(2, y, 12, 1, STEN[3]); P.rect(3, 1, 10, 1, TRA[3]); P.rect(4, 1, 8, 1, LYKT[3]); P.rect(7, 6, 3, 3, LYKT[2]); P.px(7, 6, LYKT[0]); P.rect(5, 14, 6, 1, TRA[4]); },
};
for (const k of ['bas', 'vagn_frost', 'vagn_glod', 'vagn_guld']) ICON[k === 'bas' ? 'vagn_bas' : k] = (P) => wagonIcon(P, k);
export const SLOT_ICON = { w: 'sword', c: 'charm' };
export function icon(c, name, x, y, o = {}) {
  const f = ICON[name];
  if (!f) return;
  const im = spr('i:' + name, 16, 16, f);
  if (o.alpha != null) { c.save(); c.globalAlpha = o.alpha; c.drawImage(im, Math.round(x), Math.round(y)); c.restore(); }
  else c.drawImage(im, Math.round(x), Math.round(y));
}

// ======================================================================= p6: KARAVANENS VAGN (åt höger, hjulen på y=21)
const WAGON_COL = {
  bas: { wood: [TRA[1], TRA[2], TRA[3]], cloth: [PAP[0], PAP[1], PAP[3]], glow: [LYKT[0], LYKT[2], LYKT[4]], trim: STEN[2] },
  vagn_frost: { wood: [ICE[2], ICE[3], ICE[4]], cloth: [VIT[0], ICE[1], ICE[3]], glow: [ICE[0], BLA[0], BLA[1]], trim: VIT[0] },
  vagn_glod: { wood: [0x3a8a96, 0x2a6474, 0x1c4252], cloth: [0x8ad8d0, 0x58b4b4, 0x2a6474], glow: [GLOD[0], GLOD[1], GLOD[3]], trim: GLOD[1] },
  vagn_guld: { wood: [GUL[1], GUL[2], GUL[3]], cloth: [LILA[1], LILA[2], LILA[3]], glow: [LILA[0], LILA[1], LILA[3]], trim: GUL[0] },
};
// en liten vagn i 16×16 (butiken och rutan)
function wagonIcon(P, skin) {
  const W = WAGON_COL[skin] || WAGON_COL.bas;
  for (let y = 0; y <= 5; y++) { const ww = Math.round(6 * Math.sqrt(Math.max(0, 1 - ((5.5 - y) / 6) ** 2))); P.rect(7 - ww, 2 + y, ww * 2 + 1, 1, y < 2 ? W.cloth[0] : W.cloth[1]); }
  P.rect(4, 4, 1, 4, W.cloth[2]); P.rect(8, 3, 1, 5, W.cloth[2]); P.px(3, 5, W.cloth[0]);
  if (skin === 'vagn_guld') { P.px(6, 4, LYKT[0]); P.px(10, 6, LYKT[0]); }
  P.rect(1, 8, 12, 4, W.wood[1]); P.rect(1, 8, 12, 1, W.wood[0]); P.rect(1, 11, 12, 1, W.wood[2]);
  for (const wx of [4, 10]) { P.ellips(wx, 13, 2, 2, W.wood[2]); P.px(wx, 13, W.trim); }
  P.rect(13, 3, 1, 8, W.wood[2]); P.rect(13, 2, 2, 1, W.wood[2]); P.rect(14, 4, 2, 2, W.glow[1]); P.px(14, 4, W.glow[0]);
}
// ox/oy flyttar hela vagnen; icon = utan skaft
function wagonDraw(P, skin, f, ox = 0, oy = 0, icon = false) {
  const W = WAGON_COL[skin] || WAGON_COL.bas, b = f === 1 ? 1 : 0, X = (x) => x + ox, Y = (y) => y + oy + b;
  // kapellet (en båge av tyg med tre bågar)
  for (let y = 0; y <= 8; y++) { const ww = Math.round(11 * Math.sqrt(Math.max(0, 1 - ((8.5 - y) / 9) ** 2))); P.rect(X(14 - ww), Y(3 + y), ww * 2 + 1, 1, y < 2 ? W.cloth[0] : W.cloth[1]); }
  for (const x of [8, 14, 20]) P.rect(X(x), Y(5), 1, 6, W.cloth[2]);
  P.rect(X(6), Y(6), 2, 3, W.cloth[0]);
  if (skin === 'vagn_guld') for (const [x, y] of [[10, 5], [17, 6], [12, 9], [22, 9], [6, 10]]) P.px(X(x), Y(y), LYKT[0]);
  // lådan
  P.rect(X(3), Y(11), 25, 6, W.wood[1]); P.rect(X(3), Y(11), 25, 1, W.wood[0]); P.rect(X(3), Y(16), 25, 1, W.wood[2]);
  for (let x = 7; x < 28; x += 5) P.rect(X(x), Y(12), 1, 4, W.wood[2]);
  P.rect(X(3), Y(13), 25, 1, W.trim, 0.6);
  // hjulen (studsar inte)
  for (const wx of [8, 22]) { P.ellips(X(wx), oy + 19, 3, 3, W.wood[2]); P.ellips(X(wx), oy + 19, 2, 2, W.wood[1]); P.px(X(wx), oy + 19, W.trim); P.px(X(wx) - 1, oy + 17, W.wood[0]); }
  // lyktan på stången fram
  P.rect(X(28), Y(4), 1, 9, W.wood[2]); P.rect(X(28), Y(3), 3, 1, W.wood[2]);
  P.rect(X(29), Y(5), 3, 3, W.glow[1]); P.px(X(29), Y(5), W.glow[0]); P.rect(X(29), Y(8), 3, 1, STEN[3]); P.px(X(30), Y(4), STEN[3]);
  if (!icon) P.linje(X(27), Y(15), X(32), Y(16), W.wood[2]);
}
export const WAGON_W = 34, WAGON_H = 24;
export function wagonSpr(skin = 'bas', f = 0) { return spr(`wg:${skin}:${f}`, WAGON_W, WAGON_H, (P) => wagonDraw(P, skin, f)); }
// lyktans sken framför vagnen (ingen kontur)
export function wagonGlow(skin = 'bas') { const W = WAGON_COL[skin] || WAGON_COL.bas; return spr(`wgg:${skin}`, 16, 12, (P) => { P.ellips(8, 6, 7, 5, W.glow[1], 0.14); P.ellips(8, 6, 4, 3, W.glow[0], 0.18); }, false); }

// ======================================================================= LYKTAN (varje hjälte bär en)
function lantern(P, x, y, lit = true) {
  P.px(x + 1, y, STEN[3]); P.rect(x, y + 1, 3, 1, STEN[2]);
  P.rect(x, y + 2, 3, 3, lit ? LYKT[2] : NATT[2]); P.px(x + 1, y + 3, lit ? LYKT[0] : NATT[1]);
  P.rect(x, y + 5, 3, 1, STEN[3]);
}

// ======================================================================= FÖLJESLAGARE (20×24, fötterna på y=23, tittar åt höger)
export const HW = 20, HH = 24;
// f: 0/1 = andning, 2 = anfall (lutar framåt)
const HERO_DRAW = {
  igel(P, f) {
    const b = f === 1 ? 1 : 0, lx = f === 2 ? 1 : 0;
    // taggar (rygg, vänster)
    const SP = [TRA[3], TRA[4], JORD[4]];
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.55 + i * 0.1), cx = 9 + lx + Math.cos(a) * 8, cy = 14 + b - Math.sin(a) * 8; P.linje(9 + lx, 14 + b, Math.round(cx), Math.round(cy), SP[i % 3]); }
    P.ellips(9 + lx, 15 + b, 7, 6, TRA[3]); P.ellips(8 + lx, 14 + b, 6, 5, TRA[2]);
    // ansikte och mage (krämvitt), nos åt höger
    P.ellips(13 + lx, 15 + b, 4, 4, PAP[1]); P.ellips(12 + lx, 14 + b, 3, 3, PAP[0]);
    P.rect(16 + lx, 15 + b, 2, 2, PAP[1]); P.px(18 + lx, 15 + b, K);
    P.px(14 + lx, 13 + b, K); P.px(14 + lx, 12 + b, VIT[0]);
    // hjälm
    P.rect(7 + lx, 6 + b, 8, 3, STEN[1]); P.rect(8 + lx, 5 + b, 6, 1, STEN[0]); P.rect(7 + lx, 8 + b, 8, 1, STEN[2]); P.rect(10 + lx, 3 + b, 2, 2, ROD[1]);
    // ben
    P.rect(7 + lx, 20, 3, 3, TRA[4]); P.rect(12 + lx, 20, 3, 3, TRA[4]); P.rect(7 + lx, 22, 3, 1, K); P.rect(12 + lx, 22, 3, 1, K);
    // svärd (höger hand)
    if (f === 2) { P.linje(15, 16, 19, 12, STEN[0]); P.linje(15, 17, 19, 13, STEN[2]); P.rect(14, 16, 2, 2, LYKT[4]); }
    else { P.rect(17, 7 + b, 1, 9, STEN[0]); P.rect(18, 7 + b, 1, 9, STEN[2]); P.rect(16, 16 + b, 3, 1, LYKT[4]); P.rect(17, 17 + b, 1, 2, TRA[3]); }
    lantern(P, 4 + lx, 15 + b);
  },
  groda(P, f) {
    const b = f === 1 ? 1 : 0, lx = f === 2 ? 1 : 0;
    P.ellips(10 + lx, 16 + b, 7, 6, MOSS[2]); P.ellips(9 + lx, 15 + b, 6, 5, MOSS[1]);
    P.ellips(12 + lx, 18 + b, 4, 3, PAP[1]);
    // ögon
    for (const ex of [7, 13]) { P.ellips(ex + lx, 10 + b, 2, 2, MOSS[1]); P.ellips(ex + lx, 10 + b, 1, 1, VIT[0]); P.px(ex + 1 + lx, 10 + b, K); }
    P.rect(11 + lx, 14 + b, 5, 1, MOSS[4]);
    // häxhatt
    P.rect(4 + lx, 8 + b, 13, 1, LILA[3]); P.rect(6 + lx, 5 + b, 8, 3, LILA[2]); P.rect(8 + lx, 2 + b, 4, 3, LILA[2]); P.rect(9 + lx, 0 + b, 3, 2, LILA[1]); P.px(12 + lx, 0 + b, LILA[1]); P.rect(6 + lx, 7 + b, 8, 1, LYKT[3]);
    // ben och fötter
    P.rect(5 + lx, 21, 4, 2, MOSS[3]); P.rect(12 + lx, 21, 4, 2, MOSS[3]);
    // slev/stav
    if (f === 2) { P.linje(15, 14, 19, 10, TRA[2]); P.ellips(19, 9, 1, 1, MOSS[0]); }
    else { P.rect(17, 8 + b, 1, 14, TRA[2]); P.ellips(17, 7 + b, 2, 2, MOSS[0]); P.px(16, 6 + b, VIT[0]); }
    lantern(P, 2 + lx, 15 + b);
  },
  skramma(P, f) {
    const b = f === 1 ? 1 : 0, lx = f === 2 ? 1 : 0;
    // stråhatt
    P.rect(3 + lx, 5 + b, 14, 1, LYKT[3]); P.rect(5 + lx, 4 + b, 10, 1, LYKT[2]); P.rect(6 + lx, 1 + b, 8, 3, LYKT[2]); P.rect(7 + lx, 1 + b, 3, 1, LYKT[1]); P.rect(6 + lx, 4 + b, 8, 1, ROD[2]);
    // säckansikte
    P.rect(6 + lx, 6 + b, 8, 6, PAP[2]); P.rect(6 + lx, 6 + b, 3, 5, PAP[1]); P.px(8 + lx, 8 + b, K); P.px(12 + lx, 8 + b, K);
    P.rect(8 + lx, 10 + b, 5, 1, TRA[4]); P.px(9 + lx, 11 + b, TRA[4]); P.px(11 + lx, 11 + b, TRA[4]);
    // lappad skjorta
    P.rect(5 + lx, 12 + b, 10, 7, BLA[2]); P.rect(5 + lx, 12 + b, 3, 6, BLA[1]); P.rect(11 + lx, 15 + b, 3, 3, ROD[1]); P.px(11 + lx, 15 + b, ROD[0]);
    // halm ur ärmarna
    P.rect(3 + lx, 13 + b, 2, 1, LYKT[2]); P.px(2 + lx, 14 + b, LYKT[1]); P.rect(15 + lx, 13 + b, 2, 1, LYKT[2]);
    // byxor och käpp-ben
    P.rect(6 + lx, 19, 3, 4, TRA[3]); P.rect(11 + lx, 19, 3, 4, TRA[3]); P.rect(6 + lx, 22, 3, 1, K); P.rect(11 + lx, 22, 3, 1, K);
    // lyktan på stång
    if (f === 2) { P.linje(15, 14, 19, 8, TRA[3]); lantern(P, 17, 7); }
    else { P.rect(17, 6 + b, 1, 15, TRA[3]); P.rect(16, 6 + b, 3, 1, TRA[3]); lantern(P, 16, 7 + b); }
  },
  uggla(P, f) {
    const b = f === 1 ? 1 : 0, lx = f === 2 ? 1 : 0;
    P.ellips(10 + lx, 14 + b, 7, 8, NATT[1]); P.ellips(9 + lx, 13 + b, 6, 7, NATT[0]);
    P.ellips(11 + lx, 17 + b, 4, 4, VIT[1]); for (let i = 0; i < 3; i++) P.rect(9 + lx + i * 2, 16 + b + (i % 2), 1, 1, NATT[1]);
    P.rect(4 + lx, 5 + b, 2, 3, NATT[2]); P.rect(14 + lx, 5 + b, 2, 3, NATT[2]);
    for (const ex of [8, 13]) { P.ellips(ex + lx, 10 + b, 2, 2, LYKT[1]); P.px(ex + lx, 10 + b, K); }
    P.rect(10 + lx, 12 + b, 2, 2, LYKT[3]);
    // månskära i pannan
    P.px(10 + lx, 6 + b, LYKT[0]); P.px(11 + lx, 7 + b, LYKT[0]);
    // vinge
    P.ellips(5 + lx, 15 + b, 3, 5, NATT[2]); P.ellips(5 + lx, 14 + b, 2, 4, NATT[1]);
    P.rect(7 + lx, 22, 2, 1, LYKT[4]); P.rect(12 + lx, 22, 2, 1, LYKT[4]);
    if (f === 2) { P.ellips(17, 12, 3, 2, NATT[1]); }
    lantern(P, 15 + lx, 15 + b);
  },
  ekorre(P, f) {
    const b = f === 1 ? 1 : 0, lx = f === 2 ? 1 : 0;
    // yvig svans bakom
    P.ellips(5, 10 + b, 4, 7, GLOD[2]); P.ellips(5, 9 + b, 3, 6, GLOD[1]); P.ellips(4, 6 + b, 2, 3, GLOD[0]);
    P.ellips(11 + lx, 16 + b, 5, 6, GLOD[2]); P.ellips(10 + lx, 15 + b, 4, 5, GLOD[1]); P.ellips(12 + lx, 17 + b, 3, 3, PAP[1]);
    P.ellips(12 + lx, 9 + b, 4, 4, GLOD[1]); P.rect(15 + lx, 9 + b, 2, 2, GLOD[1]); P.px(17 + lx, 9 + b, K); P.px(13 + lx, 8 + b, K);
    P.rect(10 + lx, 4 + b, 2, 2, GLOD[2]); P.px(10 + lx, 3 + b, GLOD[3]);
    P.rect(8 + lx, 21, 3, 2, GLOD[3]); P.rect(12 + lx, 21, 3, 2, GLOD[3]);
    // båge
    for (let y = 9; y <= 20; y++) P.px(17 + (y > 11 && y < 18 ? 1 : 0) + lx, y + b, TRA[2]);
    P.rect(17 + lx, 9 + b, 1, 12, VIT[1]);
    if (f === 2) P.linje(10, 15, 19, 15, TRA[1]);
    lantern(P, 7 + lx, 16 + b);
  },
  rav(P, f) {
    const b = f === 1 ? 1 : 0, lx = f === 2 ? 1 : 0;
    P.ellips(4, 18 + b, 4, 3, GLOD[1]); P.px(1, 18 + b, VIT[0]); P.px(0, 18 + b, VIT[0]);
    P.ellips(10 + lx, 16 + b, 5, 6, GLOD[2]); P.ellips(9 + lx, 15 + b, 4, 5, GLOD[1]); P.ellips(11 + lx, 17 + b, 3, 3, VIT[0]);
    P.ellips(11 + lx, 9 + b, 4, 4, GLOD[1]); P.rect(14 + lx, 10 + b, 3, 2, VIT[0]); P.px(17 + lx, 10 + b, K); P.px(12 + lx, 8 + b, K);
    P.rect(8 + lx, 4 + b, 2, 3, GLOD[2]); P.rect(12 + lx, 4 + b, 2, 3, GLOD[2]);
    // grön mössa med fjäder
    P.rect(8 + lx, 5 + b, 7, 2, MOSS[3]); P.rect(9 + lx, 4 + b, 5, 1, MOSS[2]); P.linje(14 + lx, 4 + b, 17 + lx, 1 + b, ROD[1]);
    P.rect(8 + lx, 21, 3, 2, TRA[4]); P.rect(12 + lx, 21, 3, 2, TRA[4]);
    // luta
    P.ellips(15 + lx, 16 + b, 3, 3, TRA[1]); P.ellips(15 + lx, 16 + b, 1, 1, TRA[4]); P.linje(16 + lx, 14 + b, 19, 10 + b - (f === 2 ? 2 : 0), TRA[3]);
    lantern(P, 5 + lx, 12 + b);
  },
  gravling(P, f) {
    const b = f === 1 ? 1 : 0, lx = f === 2 ? 1 : 0;
    P.ellips(9 + lx, 15 + b, 7, 7, STEN[2]); P.ellips(8 + lx, 14 + b, 6, 6, STEN[1]);
    P.rect(7 + lx, 14 + b, 7, 7, TRA[2]); P.rect(7 + lx, 14 + b, 2, 6, TRA[1]);   // förkläde
    P.ellips(12 + lx, 8 + b, 4, 4, VIT[0]); P.rect(11 + lx, 5 + b, 2, 7, K); P.rect(14 + lx, 9 + b, 3, 2, VIT[1]); P.px(17 + lx, 9 + b, K); P.px(14 + lx, 7 + b, K);
    P.rect(6 + lx, 21, 4, 2, STEN[4]); P.rect(11 + lx, 21, 4, 2, STEN[4]);
    if (f === 2) { P.linje(14, 15, 18, 9, TRA[3]); P.rect(16, 6, 4, 3, STEN[2]); P.rect(16, 6, 4, 1, STEN[1]); }
    else { P.rect(17, 9 + b, 1, 11, TRA[3]); P.rect(15, 7 + b, 5, 3, STEN[2]); P.rect(15, 7 + b, 5, 1, STEN[1]); }
    lantern(P, 3 + lx, 15 + b);
  },
  flimmer(P, f) {
    const b = f === 1 ? 2 : 0, lx = f === 2 ? 1 : 0;
    P.ellips(6 + lx, 9 + b, 4, 3, VIT[1], 0.85); P.ellips(9 + lx, 7 + b, 3, 4, VIT[0], 0.85);   // vingar
    P.ellips(6 + lx, 15 + b, 4, 3, LYKT[2]); P.ellips(5 + lx, 15 + b, 3, 2, LYKT[0]);   // lysande bakkropp
    P.ellips(11 + lx, 13 + b, 3, 3, NATT[2]); P.ellips(14 + lx, 11 + b, 3, 3, NATT[1]); P.px(15 + lx, 10 + b, LYKT[1]); P.px(16 + lx, 10 + b, K);
    P.linje(14 + lx, 8 + b, 16 + lx, 5 + b, NATT[2]); P.px(16 + lx, 4 + b, LYKT[2]);
    // liten trollkarlshatt
    P.rect(12 + lx, 8 + b, 5, 1, LILA[2]); P.rect(13 + lx, 6 + b, 3, 2, LILA[2]); P.px(14 + lx, 5 + b, LILA[1]);
    P.rect(10 + lx, 16 + b, 1, 3, NATT[3]); P.rect(13 + lx, 15 + b, 1, 3, NATT[3]);
  },
  isbjorn(P, f) {
    const b = f === 1 ? 1 : 0, lx = f === 2 ? 1 : 0;
    P.ellips(9 + lx, 15 + b, 8, 7, ICE[1]); P.ellips(8 + lx, 14 + b, 7, 6, VIT[0]);
    P.ellips(13 + lx, 9 + b, 5, 4, VIT[0]); P.rect(17 + lx, 10 + b, 2, 2, VIT[1]); P.px(18 + lx, 10 + b, K); P.px(14 + lx, 8 + b, K);
    P.ellips(10 + lx, 5 + b, 1, 1, ICE[2]); P.ellips(15 + lx, 5 + b, 1, 1, ICE[2]);
    P.rect(8 + lx, 12 + b, 9, 2, BLA[2]); P.rect(8 + lx, 12 + b, 9, 1, BLA[1]); P.rect(9 + lx, 14 + b, 2, 4, BLA[2]);   // halsduk
    P.rect(5 + lx, 20, 4, 3, ICE[1]); P.rect(12 + lx, 20, 4, 3, ICE[1]);
    if (f === 2) P.ellips(18, 15, 2, 2, VIT[0]);
    lantern(P, 2 + lx, 15 + b);
  },
  snohare(P, f) {
    const b = f === 1 ? 1 : 0, lx = f === 2 ? 1 : 0;
    P.rect(9 + lx, 0 + b, 2, 7, VIT[0]); P.rect(12 + lx, 1 + b, 2, 6, VIT[1]); P.px(10 + lx, 2 + b, ROSA[1]);
    P.ellips(10 + lx, 16 + b, 5, 6, BLA[2]); P.ellips(9 + lx, 15 + b, 4, 5, BLA[1]);   // kappa
    P.ellips(12 + lx, 9 + b, 4, 3, VIT[0]); P.px(15 + lx, 9 + b, ROSA[2]); P.px(13 + lx, 8 + b, K);
    P.rect(7 + lx, 21, 3, 2, VIT[1]); P.rect(11 + lx, 21, 3, 2, VIT[1]);
    // snöflingestav
    if (f === 2) { P.linje(14, 15, 18, 9, TRA[2]); P.rect(17, 7, 3, 3, ICE[0]); }
    else { P.rect(16, 8 + b, 1, 14, TRA[2]); P.rect(15, 6 + b, 3, 3, ICE[0]); P.px(16, 5 + b, ICE[1]); P.px(14, 7 + b, ICE[1]); P.px(18, 7 + b, ICE[1]); }
    lantern(P, 4 + lx, 15 + b);
  },
};
export function heroSpr(id, f = 0) { return spr(`h:${id}:${f}`, HW, HH, (P) => HERO_DRAW[id]?.(P, f)); }
export function heroDown(id) { return lying(heroSpr(id, 0), `hd:${id}`); }
export function heroFace(c, id, x, y) { const im = heroSpr(id, 0); c.drawImage(im, 0, 0, HW, 16, Math.round(x), Math.round(y), HW, 16); }

// ======================================================================= NATTVARELSER (tittar åt vänster)
const SIZE = { wolf: [26, 18], moth: [20, 18], golem: [24, 26], wisp: [14, 18], bat: [20, 14], stag: [44, 44], wolf2: [26, 18], moth2: [20, 18], golem2: [24, 26], ghost: [18, 20], warden: [42, 50], giant: [42, 50], crab: [26, 18], jelly: [18, 22], kelp: [24, 26], serpent: [46, 50] };
export const foeSize = (kind) => SIZE[kind] || [24, 24];
function wolf(P, f, R, eye) {
  const b = f === 1 ? 1 : 0;
  P.ellips(15, 10 + b, 8, 5, R[2]); P.ellips(14, 9 + b, 7, 4, R[1]);
  for (let i = 0; i < 4; i++) P.linje(22, 8 + b, 25, 4 + b + i * 2, R[i % 2 ? 2 : 3]);   // rökig svans
  P.ellips(6, 8 + b, 5, 4, R[1]); P.rect(0, 9 + b, 4, 3, R[2]); P.px(0, 9 + b, K);
  P.rect(6, 2 + b, 2, 3, R[2]); P.rect(9, 2 + b, 2, 3, R[3]);
  P.rect(4, 7 + b, 2, 1, eye); P.px(4, 7 + b, LYKT[0]);
  P.rect(0, 12 + b, 3, 1, VIT[0]);
  const lg = f === 2 ? 1 : 0;
  P.rect(8 - lg, 13, 2, 4, R[3]); P.rect(12, 13, 2, 4, R[3]); P.rect(17, 13, 2, 4, R[3]); P.rect(20 + lg, 13, 2, 4, R[3]);
}
function moth(P, f, R, dot) {
  const up = f === 1;
  P.ellips(11, up ? 5 : 8, 7, up ? 5 : 4, R[2]); P.ellips(11, up ? 4 : 7, 6, up ? 4 : 3, R[1]);
  P.ellips(11, 13, 5, 3, R[2]); P.ellips(11, 13, 4, 2, R[1]);
  P.ellips(9, up ? 4 : 7, 1, 1, dot); P.ellips(9, 13, 1, 1, dot);
  P.rect(3, 9, 9, 3, R[3]); P.rect(2, 9, 2, 2, R[2]); P.px(2, 9, LYKT[1]);
  P.linje(3, 8, 0, 4, R[3]); P.linje(4, 8, 3, 3, R[3]);
}
function golem(P, f, R, top, eye) {
  const b = f === 1 ? 1 : 0;
  P.ellips(12, 15 + b, 10, 9, R[2]); P.ellips(11, 14 + b, 9, 8, R[1]);
  P.ellips(12, 8 + b, 8, 4, top[2]); P.ellips(11, 7 + b, 7, 3, top[1]); P.px(8, 5 + b, top[0]); P.px(14, 6 + b, top[0]);
  P.rect(5, 12 + b, 3, 2, eye); P.rect(10, 12 + b, 3, 2, eye);
  P.rect(1, 14 + b - (f === 2 ? 3 : 0), 4, 6, R[2]); P.rect(19, 15 + b, 4, 6, R[2]);
  P.rect(6, 22, 5, 3, R[3]); P.rect(14, 22, 5, 3, R[3]);
  P.rect(13, 17 + b, 2, 2, R[3]); P.px(16, 13 + b, R[3]);
}
function wisp(P, f, R) {
  const b = f === 1 ? 1 : 0;
  P.ellips(7, 11 + b, 5, 5, R[2]); P.ellips(7, 10 + b, 4, 4, R[1]); P.ellips(6, 9 + b, 2, 2, R[0]);
  for (let i = 0; i < 3; i++) P.linje(4 + i * 3, 6 + b, 5 + i * 2 + (f ? 1 : 0), 1 + b, R[2]);
  P.px(5, 10 + b, K); P.px(8, 10 + b, K); P.rect(6, 13 + b, 2, 1, K);
  P.ellips(7, 16, 3, 1, R[3]);
}
function bat(P, f, R) {
  const up = f === 1;
  P.ellips(10, 8, 3, 4, R[2]); P.ellips(10, 7, 2, 3, R[1]);
  if (up) { P.linje(8, 6, 1, 1, R[2]); P.linje(12, 6, 19, 1, R[2]); P.rect(2, 2, 6, 3, R[3]); P.rect(13, 2, 6, 3, R[3]); }
  else { P.linje(8, 7, 0, 10, R[2]); P.linje(12, 7, 19, 10, R[2]); P.rect(1, 8, 7, 3, R[3]); P.rect(13, 8, 6, 3, R[3]); }
  P.rect(8, 3, 1, 2, R[3]); P.rect(11, 3, 1, 2, R[3]); P.px(9, 6, LYKT[2]); P.px(11, 6, LYKT[2]);
}
function ghost(P, f, R) {
  const b = f === 1 ? 1 : 0;
  P.ellips(9, 8 + b, 7, 7, R[1]); P.rect(2, 8 + b, 15, 8, R[1]); P.ellips(8, 7 + b, 5, 5, R[0]);
  for (let i = 0; i < 5; i++) P.rect(2 + i * 3, 16 + b + (i % 2), 3, 2, R[2]);
  P.ellips(6, 8 + b, 1, 2, K); P.ellips(11, 8 + b, 1, 2, K); P.ellips(8, 12 + b, 2, 1, K);
}
function stag(P, f, R) {
  const b = f === 1 ? 1 : 0;
  P.ellips(26, 26 + b, 14, 9, R[2]); P.ellips(25, 25 + b, 13, 8, R[1]);
  P.rect(8, 16 + b, 8, 12, R[2]); P.ellips(9, 15 + b, 7, 5, R[1]); P.rect(1, 15 + b, 6, 5, R[2]); P.px(1, 16 + b, K);
  P.rect(7, 13 + b, 3, 2, LYKT[1]); P.px(7, 13 + b, LYKT[0]);
  // lysande horn
  const H = [ICE[0], ICE[1], ICE[2]];
  P.linje(9, 11 + b, 4, 1, H[1]); P.linje(6, 6 + b, 1, 4, H[1]); P.linje(5, 3 + b, 8, 0, H[0]);
  P.linje(13, 11 + b, 18, 1, H[1]); P.linje(16, 6 + b, 22, 4, H[1]); P.linje(17, 3 + b, 14, 0, H[0]);
  for (let i = 0; i < 4; i++) P.linje(38, 22 + b, 43, 18 + i * 3 + b, R[3]);
  const lg = f === 2 ? 2 : 0;
  for (const lx of [14 - lg, 19, 30, 35 + lg]) { P.rect(lx, 33, 3, 10, R[3]); P.rect(lx, 42, 3, 1, K); }
}
function bigOne(P, f, R, eyeC, ice) {
  const b = f === 1 ? 1 : 0;
  P.ellips(21, 30 + b, 15, 14, R[2]); P.ellips(20, 29 + b, 14, 13, R[1]);
  P.ellips(20, 12 + b, 10, 9, R[2]); P.ellips(19, 11 + b, 9, 8, R[1]);
  P.rect(12, 9 + b, 5, 3, eyeC); P.rect(22, 9 + b, 5, 3, eyeC); P.px(13, 9 + b, LYKT[0]); P.px(23, 9 + b, LYKT[0]);
  P.rect(14, 16 + b, 10, 2, K);
  const arm = f === 2 ? 5 : 0;
  P.rect(2, 24 + b - arm, 7, 14, R[2]); P.rect(33, 25 + b, 7, 14, R[2]); P.ellips(5, 38 + b - arm, 4, 3, R[3]); P.ellips(36, 39 + b, 4, 3, R[3]);
  P.rect(11, 42, 7, 7, R[3]); P.rect(24, 42, 7, 7, R[3]);
  if (ice) { for (let i = 0; i < 5; i++) P.linje(11 + i * 4, 4 + b, 12 + i * 4, 0 + b, ICE[0]); P.rect(14, 26 + b, 12, 2, ICE[0]); }
  else { P.rect(10, 1 + b, 3, 5, R[3]); P.rect(27, 1 + b, 3, 5, R[3]); }
}
// ---------- s4: Glödkustens varelser (havets blågröna mot glödens orange) ----------
const SEA = [0x8ad8d0, 0x58b4b4, 0x3a8a96, 0x2a6474, 0x1c4252, 0x142e3c];
const KELP = [0x9ad07a, 0x6aa85a, 0x4a8048, 0x335c3a, 0x223e2a];
const JEL = [0xffe4cc, 0xffb08a, 0xf07a6a, 0xb04a5a];
const NSAND = [0xc8a062, 0xa07c48, 0x7c5e3a, 0x5a4430, 0x3e2e24];   // sand i natt
const hole = (P, x, y) => { if (x >= 0 && y >= 0 && x < P.w && y < P.h) P.d[y * P.w + x] = -1; };
function crab(P, f) {
  const b = f === 1 ? 1 : 0, R = GLOD, up = f === 2 ? 3 : 0;
  for (let i = 0; i < 3; i++) { P.linje(11 + i * 3, 13 + b, 9 + i * 3, 17, R[3]); P.linje(17 + i * 2, 13 + b, 20 + i * 2, 17, R[3]); }
  P.ellips(15, 10 + b, 9, 5, R[2]); P.ellips(14, 9 + b, 8, 4, R[1]); P.rect(10, 6 + b, 6, 1, R[0]); P.px(9, 7 + b, R[0]);
  P.rect(8, 13 + b, 14, 1, R[3]);
  // glödande sprickor i skalet
  P.px(16, 10 + b, LYKT[2]); P.px(18, 9 + b, LYKT[1]); P.px(17, 11 + b, LYKT[3]); P.px(13, 11 + b, LYKT[3]); P.px(20, 11 + b, LYKT[2]);
  // ögon på skaft
  P.rect(10, 3 + b, 1, 4, R[2]); P.rect(13, 3 + b, 1, 4, R[2]); P.rect(9, 2 + b, 2, 2, VIT[0]); P.rect(12, 2 + b, 2, 2, VIT[0]); P.px(9, 3 + b, K); P.px(12, 3 + b, K);
  // klorna fram (åt vänster), den stora lyfts vid anfall
  const cy = 9 + b - up;
  P.linje(8, 11 + b, 5, cy + 2, R[2]); P.ellips(3, cy, 3, 3, R[2]); P.ellips(3, cy - 1, 2, 2, R[1]); P.px(2, cy - 2, R[0]);
  hole(P, 0, cy); hole(P, 1, cy); hole(P, 0, cy + 1);
  P.linje(9, 13 + b, 7, 14 + b, R[2]); P.ellips(5, 14 + b, 2, 2, R[2]); P.px(4, 13 + b, R[1]);
}
function jelly(P, f) {
  const b = f === 1 ? 1 : 0, reach = f === 2;
  // trådarna (vajar, sträcks åt vänster vid anfall)
  for (const t of [4, 7, 10, 13]) for (let y = 14 + b; y < 22; y++) {
    const x = t + Math.round(Math.sin((y + f * 2 + t) / 2)) - (reach ? Math.floor((y - 13) / 2) : 0);
    P.px(x, y, y % 2 ? JEL[2] : JEL[3]);
  }
  P.ellips(9, 8 + b, 7, 6, JEL[2]); P.ellips(8, 7 + b, 6, 5, JEL[1]); P.ellips(6, 5 + b, 2, 2, JEL[0]);
  P.rect(2, 12 + b, 15, 2, JEL[2]); for (let i = 0; i < 5; i++) P.rect(2 + i * 3, 14 + b, 2, 1, JEL[3]);
  // glöden i mitten
  P.ellips(10, 9 + b, 2, 2, LYKT[2]); P.px(10, 8 + b, LYKT[0]); P.px(13, 6 + b, LYKT[1]);
  P.px(5, 9 + b, K); P.px(8, 9 + b, K); P.rect(6, 11 + b, 2, 1, JEL[3]);
}
function kelp(P, f) {
  const b = f === 1 ? 1 : 0, R = KELP, arm = f === 2 ? 4 : 0;
  P.rect(20, 14 + b, 3, 9, R[3]); P.rect(20, 22 + b, 3, 1, R[4]);
  P.ellips(12, 15 + b, 10, 9, R[2]); P.ellips(11, 14 + b, 9, 8, R[1]);
  for (let i = 0; i < 6; i++) P.rect(4 + i * 3, 19 + b, 1, 4 + (i % 2), R[3]);   // hängande tång
  P.ellips(11, 7 + b, 7, 5, R[2]); P.ellips(10, 6 + b, 6, 4, R[1]); P.px(7, 3 + b, R[0]); P.px(9, 4 + b, R[0]);
  P.linje(8, 3 + b, 6, 0 + b, R[2]); P.linje(12, 2 + b, 13, 0 + b, R[3]);
  // snäcka på huvudet och en sjöstjärna på magen
  P.ellips(15, 3 + b, 3, 2, ROSA[1]); P.px(14, 2 + b, ROSA[0]); P.px(16, 3 + b, ROSA[2]); P.px(17, 4 + b, ROSA[2]);
  P.rect(16, 15 + b, 3, 1, GLOD[1]); P.rect(17, 14 + b, 1, 3, GLOD[1]); P.px(17, 15 + b, GLOD[0]);
  // glödande ögon och mun (åt vänster)
  P.rect(5, 8 + b, 2, 2, LYKT[2]); P.rect(9, 8 + b, 2, 2, LYKT[2]); P.px(5, 8 + b, LYKT[0]); P.px(9, 8 + b, LYKT[0]);
  P.rect(5, 12 + b, 6, 1, K); P.px(6, 13 + b, VIT[1]); P.px(9, 13 + b, VIT[1]);
  P.rect(1, 13 + b - arm, 3, 9, R[3]); P.ellips(2, 22 + b - arm, 2, 2, R[2]); P.px(1, 13 + b - arm, R[2]);
  P.rect(6, 23, 5, 3, R[4]); P.rect(14, 23, 5, 3, R[4]);
}
function serpent(P, f) {
  const b = f === 1 ? 1 : 0, bite = f === 2;
  // kroppen: en båge från halsen ner i vattnet och upp igen till svansen
  const seg = [[13, 16, 6], [16, 23, 6], [19, 30, 7], [23, 37, 7], [29, 41, 6], [35, 38, 6], [39, 32, 5], [41, 26, 4], [43, 21, 3], [44, 17, 2]];
  for (const [x, y, r] of seg) P.ellips(x, y + b, r, r, SEA[3]);
  for (const [x, y, r] of seg) P.ellips(x - 1, y - 1 + b, r - 1, r - 1, SEA[2]);
  for (const [x, y, r] of seg.slice(0, 4)) P.ellips(x - 3, y + 1 + b, Math.max(1, r - 4), r - 2, LYKT[3]);   // glödande buk
  for (const [x, y, r] of seg) P.px(x - 1, y - r + 2 + b, SEA[1]);
  // ryggfenor med glöd
  for (const [x, y, r] of [seg[0], seg[1], seg[2], seg[6], seg[7]]) { P.linje(x + r - 2, y - r + 1 + b, x + r + 2, y - r - 3 + b, GLOD[2]); P.px(x + r + 2, y - r - 3 + b, GLOD[0]); }
  for (const [x, y] of [seg[2], seg[4], seg[6]]) { P.px(x + 1, y + b, LYKT[1]); P.px(x + 3, y + 2 + b, LYKT[2]); }
  // huvudet (åt vänster), käken öppnas vid anfall
  const jy = bite ? 3 : 0;
  P.ellips(11, 10 + b, 8, 6, SEA[3]); P.ellips(10, 9 + b, 7, 5, SEA[2]); P.ellips(9, 7 + b, 4, 2, SEA[1]);
  P.rect(1, 9 + b, 7, 4, SEA[2]); P.rect(1, 9 + b, 6, 1, SEA[1]); P.px(1, 10 + b, K);
  if (bite) { P.rect(2, 13 + b, 7, 3, ROD[2]); P.px(3, 13 + b, VIT[0]); P.px(6, 13 + b, VIT[0]); P.px(4, 15 + b, VIT[0]); }
  P.rect(2, 13 + b + jy, 9, 2, SEA[3]); P.rect(3, 13 + b + jy, 6, 1, LYKT[3]);
  P.rect(7, 6 + b, 3, 2, LYKT[2]); P.px(7, 6 + b, LYKT[0]); P.px(8, 7 + b, K);
  // horn och krona av glöd
  P.linje(13, 5 + b, 19, 0 + b, GLOD[1]); P.linje(15, 6 + b, 21, 3 + b, GLOD[2]); P.px(19, 0 + b, GLOD[0]);
  P.linje(10, 4 + b, 11, 0 + b, GLOD[2]);
  // vattnet runt kroppen (framför)
  P.ellips(26, 46, 19, 3, VAT[3]); P.ellips(25, 45, 17, 2, VAT[2]);
  for (const x of [9, 14, 30, 37, 42]) { P.px(x, 44, VIT[0]); P.px(x + 1, 43, VAT[0]); }
  P.rect(15, 48, 22, 1, VAT[4]);
}
const FOE_DRAW = {
  crab, jelly, kelp, serpent,
  wolf: (P, f) => wolf(P, f, SHADOW, LYKT[2]),
  wolf2: (P, f) => wolf(P, f, ICE, BLA[2]),
  moth: (P, f) => moth(P, f, [LILA[0], LILA[1], LILA[2], LILA[3]], LYKT[2]),
  moth2: (P, f) => moth(P, f, ICE, VIT[0]),
  golem: (P, f) => golem(P, f, STEN.slice(1), MOSS, LYKT[2]),
  golem2: (P, f) => golem(P, f, ICE.slice(1), [VIT[0], VIT[0], ICE[0], ICE[1]], BLA[2]),
  wisp: (P, f) => wisp(P, f, [KRI[0], KRI[1], KRI[2], KRI[3]]),
  bat: (P, f) => bat(P, f, SHADOW.slice(1)),
  ghost: (P, f) => ghost(P, f, ICE),
  stag: (P, f) => stag(P, f, SHADOW),
  warden: (P, f) => bigOne(P, f, ICE.slice(1), BLA[1], true),
  giant: (P, f) => bigOne(P, f, SHADOW.slice(1), LYKT[2], false),
};
export function foeSpr(kind, f = 0) { const [w, h] = foeSize(kind); return spr(`e:${kind}:${f}`, w, h, (P) => FOE_DRAW[kind]?.(P, f)); }

// ======================================================================= STRIDENS BAKGRUND (en canvas per bredd och region)
// sidovy: natthimmel i platta band, måne, stjärnor, två lager träd, en mosstig och lyktljuset runt gruppen
export const BATTLE_H = 168;
export function battleBg(w, region, boss) {
  return spr(`bb:${w}:${region}:${boss ? 1 : 0}`, w, BATTLE_H, (P) => {
    if (region === 2) return coastBattle(P, w, boss);
    const frost = region === 1, h = BATTLE_H;
    const sky = boss ? [SHADOW[3], SHADOW[4], NATT[5]] : [NATT[3], NATT[4], NATT[5]];
    P.rect(0, 0, w, h, sky[2]); P.rect(0, 0, w, 52, sky[1]); P.rect(0, 0, w, 26, sky[0]);
    const r = A.rng(w * 3 + region * 17);
    for (let i = 0; i < 40; i++) { const x = Math.floor(r() * w), y = Math.floor(r() * 70); P.px(x, y, r() < 0.3 ? LYKT[1] : NATT[0]); }
    // måne
    P.ellips(w - 34, 22, 9, 9, LYKT[1]); P.ellips(w - 36, 20, 7, 7, LYKT[0]); P.ellips(w - 31, 24, 2, 2, LYKT[2]); P.px(w - 38, 18, LYKT[2]);
    // norrsken i Frostdalen
    if (frost) for (let x = 0; x < w; x++) { const y = 30 + Math.round(Math.sin(x / 19) * 6); P.px(x, y, MOSS[1], 0.5); P.px(x, y + 1, KRI[1], 0.4); P.px(x, y + 2, KRI[2], 0.3); }
    // bortre träd
    const far = frost ? [NATT[2], NATT[1]] : [NATT[3], NATT[2]];
    for (let x = -6; x < w + 6; x += 9) { const th = 30 + Math.floor(r() * 22); for (let y = 0; y < th; y++) { const ww = Math.round((y / th) * 6) + 1; P.rect(x - ww + 4, 108 - th + y, ww * 2, 1, far[0]); } P.px(x + 4, 108 - th, far[1]); if (frost) P.rect(x + 2, 110 - th + 6, 4, 1, ICE[1]); }
    // närmre träd i kanterna
    const nr = frost ? [0x2a5046, 0x3e6e5c] : [0x1c3a34, 0x2a5046];
    for (const x0 of [-4, 16, w - 34, w - 14]) { const th = 70 + Math.floor(r() * 16); for (let y = 0; y < th; y++) { const ww = Math.round((y / th) * 11) + 1; P.rect(x0 - ww + 10, 122 - th + y, ww * 2, 1, y % 9 < 2 ? nr[1] : nr[0]); } P.rect(x0 + 8, 122, 4, 6, TRA[4]); if (frost) for (let y = 12; y < th; y += 10) P.rect(x0 + 10 - Math.round((y / th) * 11), 122 - th + y, Math.round((y / th) * 11), 1, ICE[0]); }
    // mark
    const G = frost ? [ICE[0], ICE[1], ICE[2], ICE[3]] : [0x4c7a3a, 0x3c6430, 0x2e4e28, 0x223a20];
    P.rect(0, 120, w, h - 120, G[2]); P.rect(0, 120, w, 2, G[1]); P.rect(0, 140, w, h - 140, G[3]);
    for (let i = 0; i < 30; i++) { const x = Math.floor(r() * w), y = 124 + Math.floor(r() * 40); P.rect(x, y, 2, 1, G[1]); }
    // stig
    P.rect(0, 130, w, 8, frost ? ICE[1] : 0x5a4a38); P.rect(0, 130, w, 1, frost ? VIT[0] : 0x6e5c44);
    // lyktljuset runt gruppen (vänster) – platta ringar
    for (const [rx, ry, a] of [[56, 14, 0.12], [44, 10, 0.12], [30, 7, 0.14]]) P.ellips(Math.round(w * 0.28), 134, rx, ry, LYKT[2], a);
  }, false);
}
// s4: Glödkusten – havet vid horisonten med månens väg, klippor i kanterna med glödande sprickor, sand i natt
function coastBattle(P, w, boss) {
  const h = BATTLE_H, r = A.rng(w * 3 + 34);
  const sky = boss ? [SHADOW[3], SHADOW[4], NATT[5]] : [NATT[3], NATT[4], NATT[5]];
  P.rect(0, 0, w, h, sky[2]); P.rect(0, 0, w, 52, sky[1]); P.rect(0, 0, w, 26, sky[0]);
  for (let i = 0; i < 40; i++) { const x = Math.floor(r() * w), y = Math.floor(r() * 70); P.px(x, y, r() < 0.3 ? LYKT[1] : NATT[0]); }
  const mx = w - 34;
  P.ellips(mx, 22, 9, 9, LYKT[1]); P.ellips(mx - 2, 20, 7, 7, LYKT[0]); P.ellips(mx + 3, 24, 2, 2, LYKT[2]); P.px(mx - 4, 18, LYKT[2]);
  // glöd vid horisonten (platta band)
  P.rect(0, 80, w, 8, GLOD[3], 0.25); P.rect(0, 86, w, 6, GLOD[2], 0.22);
  // havet
  P.rect(0, 92, w, 30, SEA[4]); P.rect(0, 92, w, 1, SEA[2]); P.rect(0, 100, w, 22, SEA[5]);
  for (let i = 0; i < 26; i++) { const x = Math.floor(r() * w), y = 95 + Math.floor(r() * 24); P.rect(x, y, 3 + Math.floor(r() * 4), 1, SEA[3]); }
  for (let y = 93; y < 120; y += 2) { const ww = 2 + Math.floor((y - 92) / 5); P.rect(mx - ww - 2 + Math.floor(r() * 3), y, ww * 2, 1, LYKT[1], 0.7); }
  // en fyr långt bort
  P.rect(Math.round(w * 0.5), 80, 3, 12, STEN[2]); P.rect(Math.round(w * 0.5), 80, 1, 12, STEN[1]); P.rect(Math.round(w * 0.5) - 1, 77, 5, 3, LYKT[2]); P.px(Math.round(w * 0.5) + 1, 76, ROD[2]);
  // klippor i kanterna med glödsprickor
  const cliff = (x0, wid, top, flip) => {
    for (let y = top; y < 124; y++) {
      const q = (y - top) / (124 - top), ww = Math.round(wid * (0.45 + q * 0.55) + Math.sin(y / 5) * 2);
      const xs = flip ? w - x0 - ww : x0;
      P.rect(xs, y, ww, 1, (y - top) % 11 < 2 ? NATT[2] : NATT[3]);
      P.rect(flip ? xs : xs + ww - 2, y, 2, 1, NATT[4]);
    }
    for (let k = 0; k < 4; k++) { const cy = top + 10 + k * 12, cx = flip ? w - x0 - 10 - (k % 2) * 6 : x0 + 6 + (k % 2) * 6; P.linje(cx, cy, cx + 3, cy + 5, GLOD[2]); P.px(cx + 1, cy + 2, GLOD[0]); }
  };
  cliff(-2, 30, 46, false); cliff(-2, 34, 40, true);
  // stenstoder i vattnet
  for (const x of [Math.round(w * 0.3), Math.round(w * 0.68)]) { P.rect(x, 106, 6, 14, NATT[3]); P.rect(x + 1, 103, 4, 3, NATT[3]); P.rect(x, 106, 2, 14, NATT[2]); P.rect(x - 2, 119, 10, 1, SEA[1]); }
  // sanden
  const G = NSAND;
  P.rect(0, 120, w, h - 120, G[2]); P.rect(0, 120, w, 2, SEA[1]); P.rect(0, 122, w, 2, G[1]); P.rect(0, 140, w, h - 140, G[3]);
  for (let i = 0; i < 34; i++) { const x = Math.floor(r() * w), y = 124 + Math.floor(r() * 40); P.rect(x, y, 2, 1, i % 5 ? G[1] : GLOD[2]); }
  // snäckor och glödstenar
  for (let i = 0; i < 6; i++) { const x = Math.floor(r() * w), y = 142 + Math.floor(r() * 20); P.rect(x, y, 2, 1, i % 2 ? ROSA[1] : GLOD[1]); P.px(x, y - 1, i % 2 ? ROSA[0] : GLOD[0]); }
  // våt sand som stig
  P.rect(0, 130, w, 8, G[4]); P.rect(0, 130, w, 1, SEA[3]);
  for (const [rx, ry, a] of [[56, 14, 0.12], [44, 10, 0.12], [30, 7, 0.14]]) P.ellips(Math.round(w * 0.28), 134, rx, ry, LYKT[2], a);
}
// s4: kartsidan för Glödkusten – sandöar på mörkt hav, en ö per by med sandrevlar emellan
const COAST_ISLES = [[0.5, 0.88], [0.24, 0.7], [0.7, 0.54], [0.3, 0.36], [0.58, 0.12]];   // samma platser som byarna 11–15 i data.js
function coastMap(P, w) {
  const h = MAP_H, r = A.rng(w * 7 + 2), at = ([x, y]) => [Math.round(12 + x * (w - 24)), Math.round(8 + y * (h - 20))];
  P.rect(0, 0, w, h, SEA[5]);
  for (let i = 0; i < 60; i++) P.rect(Math.floor(r() * w), Math.floor(r() * h), 3 + Math.floor(r() * 5), 1, i % 3 ? SEA[4] : SEA[3]);
  // små öar och skär
  for (let i = 0; i < 12; i++) { const x = Math.floor(r() * w), y = Math.floor(r() * h), rx = 4 + Math.floor(r() * 6); P.ellips(x, y, rx + 2, Math.ceil(rx / 2) + 1, SEA[3]); P.ellips(x, y, rx, Math.ceil(rx / 2), NSAND[2]); P.rect(x - 1, y - 1, 2, 1, NSAND[1]); }
  // sandrevlar mellan byarna
  for (let k = 1; k < COAST_ISLES.length; k++) {
    const [x1, y1] = at(COAST_ISLES[k - 1]), [x2, y2] = at(COAST_ISLES[k]), n = Math.round(Math.hypot(x2 - x1, y2 - y1) / 3);
    for (let i = 0; i <= n; i++) { const q = i / n, x = x1 + (x2 - x1) * q, y = y1 + (y2 - y1) * q; P.ellips(Math.round(x), Math.round(y), 5, 3, SEA[3]); }
    for (let i = 0; i <= n; i++) { const q = i / n, x = x1 + (x2 - x1) * q, y = y1 + (y2 - y1) * q; P.ellips(Math.round(x), Math.round(y), 3, 2, NSAND[3]); }
  }
  // byarnas öar
  for (const pt of COAST_ISLES) {
    const [x, y] = at(pt);
    P.ellips(x, y + 2, 26, 15, SEA[3]); P.ellips(x, y + 2, 24, 13, NSAND[2]); P.ellips(x - 3, y, 19, 9, NSAND[1]); P.rect(x - 12, y - 6, 8, 1, NSAND[0]);
    for (let i = 0; i < 4; i++) P.px(x - 18 + Math.floor(r() * 36), y + 4 + Math.floor(r() * 6), i % 2 ? GLOD[1] : ROSA[1]);
    // två palmer i ökanten
    for (const dx of [-18, 17]) { P.rect(x + dx, y - 6, 1, 8, TRA[3]); P.rect(x + dx - 3, y - 7, 7, 1, KELP[2]); P.px(x + dx - 4, y - 6, KELP[3]); P.px(x + dx + 4, y - 6, KELP[3]); P.rect(x + dx - 1, y - 8, 3, 1, KELP[1]); }
  }
  for (let i = 0; i < 20; i++) P.px(Math.floor(r() * w), Math.floor(r() * h), LYKT[1], 0.6);
}

// ======================================================================= NATTKARTAN (en sida per region)
// himlen ovanför stridens scen på höga skärmar (samma toner som scenens topp, mörkare uppåt, några stjärnor)
export function skySpr(w, h, boss) {
  return spr(`sky:${w}:${h}:${boss ? 1 : 0}`, w, Math.max(1, h), (P) => {
    const sky = boss ? [SHADOW[4], SHADOW[3]] : [NATT[5], NATT[4], NATT[3]];
    P.rect(0, 0, w, h, sky[0]);
    sky.forEach((col, i) => { if (i) P.rect(0, Math.round(h * (i / sky.length)), w, h, col); });
    const r = A.rng(w * 7 + h);
    for (let i = 0; i < Math.round(w * h / 260); i++) P.px(Math.floor(r() * w), Math.floor(r() * h), r() < 0.25 ? LYKT[1] : NATT[0]);
  }, false);
}
export const MAP_H = 300;
export function mapBg(w, region) {
  return spr(`map:${w}:${region}`, w, MAP_H, (P) => {
    if (region === 2) return coastMap(P, w);
    const frost = region === 1, h = MAP_H, r = A.rng(w * 7 + region);
    P.rect(0, 0, w, h, frost ? NATT[3] : NATT[4]);
    // fläckar av mark
    const G = frost ? [ICE[2], ICE[3], NATT[2]] : [0x2a4a3a, 0x24402e, NATT[3]];
    for (let i = 0; i < 26; i++) P.ellips(Math.floor(r() * w), Math.floor(r() * h), 10 + Math.floor(r() * 16), 6 + Math.floor(r() * 10), G[i % 3]);
    // sjö/bäck
    P.ellips(Math.round(w * 0.82), Math.round(h * 0.82), 18, 9, frost ? ICE[1] : NATT[2]); P.ellips(Math.round(w * 0.82), Math.round(h * 0.82), 15, 7, frost ? ICE[0] : NATT[1]);
    P.px(Math.round(w * 0.8), Math.round(h * 0.8), LYKT[1]);
    // träddungar (små granar)
    const T = frost ? [0x3e6e5c, 0x2a5046, ICE[0]] : [0x2a5046, 0x1c3a34, MOSS[3]];
    for (let i = 0; i < 70; i++) {
      const x = Math.floor(r() * w), y = 8 + Math.floor(r() * (h - 16));
      for (let yy = 0; yy < 8; yy++) { const ww = Math.round(yy / 2); P.rect(x - ww, y + yy, ww * 2 + 1, 1, yy < 3 ? T[0] : T[1]); }
      P.px(x, y + 8, TRA[4]); if (frost) P.px(x, y, T[2]);
    }
    // stjärnor i kanten (natt)
    for (let i = 0; i < 20; i++) P.px(Math.floor(r() * w), Math.floor(r() * h), LYKT[1], 0.6);
  }, false);
}
// en by på kartan: tänd = orange glöd och varma fönster, mörk = blå och släckt
export function villageSpr(lit, big = false, f = 0) {
  return spr(`vil:${lit ? 1 : 0}:${big ? 1 : 0}:${f}`, 30, 26, (P) => {
    const wall = lit ? [TRA[0], TRA[1], TRA[2]] : [NATT[1], NATT[2], NATT[3]], roof = lit ? [ROD[1], ROD[2], ROD[3]] : [NATT[2], NATT[3], NATT[4]];
    const win = lit ? (f ? LYKT[1] : LYKT[2]) : NATT[4];
    const house = (x, y, w, hh) => {
      P.rect(x, y, w, hh, wall[1]); P.rect(x, y, 2, hh, wall[0]); P.rect(x + w - 1, y, 1, hh, wall[2]);
      for (let i = 0; i <= Math.ceil(w / 2); i++) P.rect(x - 1 + i, y - 1 - i, w + 2 - i * 2, 1, i < 2 ? roof[0] : roof[1]);
      P.rect(x + 2, y + 2, 2, 2, win); P.rect(x + w - 4, y + 2, 2, 2, win);
    };
    house(3, 15, 9, 7); house(17, 16, 9, 6);
    // den stora lyktan på stolpe i mitten
    P.rect(14, 8, 2, 15, TRA[3]); P.rect(12, 3, 6, 2, STEN[3]); P.rect(12, 5, 6, 5, lit ? LYKT[2] : NATT[2]); P.rect(13, 6, 2, 3, lit ? LYKT[0] : NATT[1]); P.rect(12, 10, 6, 1, STEN[3]);
    P.skugga(15, 23, 13, 2);
  });
}
// glöd runt en tänd by (ritas under byn, ingen kontur)
export function glowSpr(r, f = 0) {
  return spr(`glow:${r}:${f}`, r * 2 + 2, r + 2, (P) => { for (const [k, a] of [[1, 0.1], [0.75, 0.12], [0.5, 0.16]]) P.ellips(r + 1, Math.round(r / 2) + 1, Math.round(r * k) + f, Math.round(r / 2 * k), LYKT[2], a); }, false);
}

// ======================================================================= LÄGRET
export const CAMP_H = 176;
export function campBg(w) {
  return spr(`camp:${w}`, w, CAMP_H, (P) => {
    const h = CAMP_H, r = A.rng(w * 11);
    P.rect(0, 0, w, h, NATT[5]); P.rect(0, 0, w, 40, NATT[4]); P.rect(0, 0, w, 18, NATT[3]);
    for (let i = 0; i < 30; i++) P.px(Math.floor(r() * w), Math.floor(r() * 60), r() < 0.3 ? LYKT[1] : NATT[0]);
    for (let x = -4; x < w + 4; x += 8) { const th = 26 + Math.floor(r() * 18); for (let y = 0; y < th; y++) { const ww = Math.round((y / th) * 6) + 1; P.rect(x - ww + 4, 96 - th + y, ww * 2, 1, NATT[3]); } }
    P.rect(0, 96, w, h - 96, 0x2e4e28); P.rect(0, 96, w, 2, 0x3c6430); P.rect(0, 130, w, h - 130, 0x223a20);
    for (let i = 0; i < 26; i++) P.rect(Math.floor(r() * w), 100 + Math.floor(r() * 70), 2, 1, 0x3c6430);
    // ljuset från elden (platta ringar)
    for (const [rx, ry, a] of [[80, 26, 0.1], [60, 20, 0.12], [40, 14, 0.14]]) P.ellips(Math.round(w / 2), 134, rx, ry, LYKT[2], a);
    // tält till vänster och höger
    const tent = (x, y, col) => { for (let i = 0; i < 20; i++) P.rect(x + 20 - i, y + i, i * 2 + 1, 1, i < 3 ? col[0] : col[1]); P.rect(x + 18, y + 10, 5, 10, NATT[5]); P.rect(x - 1, y + 20, 44, 1, TRA[4]); };
    tent(6, 92, [ROD[1], ROD[2]]); tent(w - 50, 94, [KRI[1], KRI[2]]);
    // stockar runt elden
    P.rect(Math.round(w / 2) - 34, 146, 18, 5, TRA[2]); P.rect(Math.round(w / 2) - 34, 146, 18, 1, TRA[1]); P.ellips(Math.round(w / 2) - 34, 148, 2, 2, TRA[1]);
    P.rect(Math.round(w / 2) + 16, 146, 18, 5, TRA[2]); P.rect(Math.round(w / 2) + 16, 146, 18, 1, TRA[1]); P.ellips(Math.round(w / 2) + 34, 148, 2, 2, TRA[1]);
  }, false);
}
// s5: lägrets byggnader. Nivå 0 = en tom tomt med en skylt; nivå 1–3 får fler detaljer.
export function buildSpr(kind, lv) {
  const dim = { smedja: [34, 30], kok: [30, 26], torn: [18, 50] }[kind];
  return spr(`b:${kind}:${lv}`, dim[0], dim[1], (P) => {
    const [w, h] = dim;
    if (lv <= 0) { // skylt på en tomt
      P.rect(2, h - 3, w - 4, 2, JORD ? JORD[2] : TRA[3]); P.rect(Math.round(w / 2) - 1, h - 14, 2, 12, TRA[3]);
      P.rect(Math.round(w / 2) - 7, h - 18, 14, 7, TRA[1]); P.rect(Math.round(w / 2) - 7, h - 18, 14, 1, TRA[0]); P.rect(Math.round(w / 2) - 7, h - 12, 14, 1, TRA[3]);
      P.rect(Math.round(w / 2) - 1, h - 16, 2, 3, TRA[4]);
      return;
    }
    if (kind === 'smedja') {
      P.rect(2, 12, 30, 16, STEN[2]); P.rect(2, 12, 30, 2, STEN[1]); for (let y = 16; y < 28; y += 4) for (let x = 3 + (y % 8 ? 0 : 3); x < 31; x += 6) P.rect(x, y, 4, 1, STEN[3]);
      for (let i = 0; i < 8; i++) P.rect(i, 12 - i, 34 - i * 2, 1, i < 2 ? TRA[1] : TRA[2]);
      P.rect(24, 0, 5, 9, STEN[3]); P.rect(24, 0, 2, 9, STEN[2]); if (lv >= 2) P.rect(25, 0, 3, 1, GLOD[1]);
      P.rect(9, 17, 10, 11, NATT[5]); P.rect(10, 20, 8, 8, GLOD[3]); P.rect(11, 23, 6, 5, GLOD[1]); P.rect(13, 25, 2, 3, GUL[0]);
      P.rect(21, 22, 8, 2, STEN[3]); P.rect(23, 24, 4, 4, STEN[3]); P.rect(21, 22, 8, 1, STEN[1]);
      if (lv >= 3) { P.rect(4, 15, 3, 9, ROD[1]); P.rect(4, 15, 1, 9, ROD[0]); P.rect(5, 18, 1, 2, GUL[1]); }
    } else if (kind === 'kok') {
      P.rect(3, 6, 2, 20, TRA[3]); P.rect(25, 6, 2, 20, TRA[3]);
      for (let i = 0; i < 6; i++) P.rect(1 + i, 6 - i, 28 - i * 2, 1, i % 2 ? PAP[2] : ROD[1]);
      P.rect(0, 6, 30, 3, ROD[2]); for (let x = 0; x < 30; x += 6) P.rect(x, 6, 3, 3, PAP[1]);
      P.ellips(15, 20, 7, 4, STEN[3]); P.rect(8, 16, 15, 3, STEN[2]); P.rect(9, 16, 13, 1, STEN[1]); P.rect(10, 15, 11, 1, lv >= 2 ? GRAS[2] : PAP[1]);
      P.rect(10, 24, 11, 2, GLOD[2]); P.rect(12, 23, 7, 1, GLOD[1]); P.px(15, 22, GUL[0]);
      if (lv >= 3) { P.rect(23, 18, 4, 6, TRA[2]); P.rect(23, 18, 4, 1, TRA[1]); P.rect(24, 15, 2, 3, PAP[1]); }
    } else {
      const top = 50 - (30 + lv * 6), py = top + 8;
      P.rect(3, py, 2, 50 - py, TRA[3]); P.rect(13, py, 2, 50 - py, TRA[3]);
      for (let y = py + 6; y < 48; y += 8) { for (let i = 0; i < 10; i++) P.px(4 + i, y + Math.round(i * 0.6), TRA[2]); }
      P.rect(1, py, 16, 3, TRA[2]); P.rect(1, py, 16, 1, TRA[1]); P.rect(2, py - 5, 1, 5, TRA[3]); P.rect(15, py - 5, 1, 5, TRA[3]);
      for (let i = 0; i < 5; i++) P.rect(1 + i, top + 3 - i + 0, 16 - i * 2, 1, i < 2 ? ROD[1] : ROD[2]);
      P.rect(0, top + 3, 18, 1, ROD[3]);
      if (lv >= 2) { P.rect(7, py - 4, 4, 4, LYKT[3]); P.rect(8, py - 3, 2, 2, LYKT[0]); }
      if (lv >= 3) { P.rect(8, top - 6, 1, 4, TRA[3]); P.rect(9, top - 6, 4, 2, MOSS[1]); }
    }
  });
}
export function fireSpr(fr) {
  return spr('f:' + fr, 22, 18, (P) => {
    const r = A.rng(fr * 31 + 7);
    P.rect(3, 14, 16, 3, TRA[3]); P.rect(3, 14, 16, 1, TRA[2]); P.rect(5, 13, 12, 1, TRA[4]);
    for (let x = 4; x < 18; x++) {
      const h = 4 + Math.round(6 * Math.sin((x - 3) / 14 * Math.PI) + r() * 3);
      for (let y = 0; y < h; y++) P.px(x, 13 - y, y > h - 3 ? GLOD[0] : y > h - 6 ? GLOD[1] : GLOD[2]);
      if (r() < 0.3) P.px(x, 12 - h, GUL[0]);
    }
    for (let x = 8; x < 14; x++) for (let y = 0; y < 3; y++) P.px(x, 12 - y, GUL[0]);
  }, false);
}
// lägrets stora lykta: fill 0–1 visar hur mycket olja som väntar
export function campLantern(fill, f = 0) {
  const lv = Math.round(Math.max(0, Math.min(1, fill)) * 10);
  return spr(`cl:${lv}:${f}`, 22, 44, (P) => {
    P.rect(10, 18, 3, 26, TRA[3]); P.rect(10, 18, 1, 26, TRA[2]); P.rect(6, 42, 11, 2, TRA[4]);
    P.rect(9, 0, 5, 2, STEN[3]); P.rect(4, 2, 15, 3, STEN[2]); P.rect(4, 2, 15, 1, STEN[1]);
    P.rect(5, 5, 13, 14, NATT[3]);
    const top = 5 + 14 - Math.round(14 * lv / 10);
    if (lv) { P.rect(5, top, 13, 19 - top, f ? LYKT[1] : LYKT[2]); P.rect(6, top, 4, 19 - top, LYKT[0]); P.rect(5, top, 13, 1, LYKT[0]); }
    P.rect(5, 5, 1, 14, STEN[3]); P.rect(17, 5, 1, 14, STEN[3]); P.rect(11, 5, 1, 14, STEN[3]);
    P.rect(4, 19, 15, 2, STEN[2]); P.rect(9, 21, 5, 1, STEN[3]);
  });
}

// ======================================================================= EFFEKTER
export function slimeSpr() { return spr('fx:slime', 12, 6, (P) => { P.ellips(6, 3, 5, 2, MOSS[1]); P.ellips(5, 2, 3, 1, MOSS[0]); P.px(2, 5, MOSS[2]); P.px(9, 5, MOSS[2]); }); }
export function zzzSpr() { return spr('fx:zzz', 9, 9, (P) => { P.rect(4, 0, 4, 1, VIT[0]); P.px(6, 1, VIT[0]); P.px(5, 2, VIT[0]); P.rect(4, 3, 4, 1, VIT[0]); P.rect(0, 5, 3, 1, VIT[1]); P.px(1, 6, VIT[1]); P.rect(0, 7, 3, 1, VIT[1]); }, false); }
export function starSpr(col = 0) { const cc = [LYKT[1], VIT[0], MOSS[0]][col] || LYKT[1]; return spr('fx:star' + col, 5, 5, (P) => { P.rect(2, 0, 1, 5, cc); P.rect(0, 2, 5, 1, cc); P.px(2, 2, VIT[0]); }, false); }
export function chestSpr(open) {
  return spr('chest:' + (open ? 1 : 0), 20, 16, (P) => {
    P.rect(1, 6, 18, 9, TRA[2]); P.rect(1, 6, 18, 1, TRA[1]); P.rect(1, 14, 18, 1, TRA[4]);
    if (open) { P.rect(1, 1, 18, 4, TRA[3]); P.rect(3, 5, 14, 2, LYKT[2]); P.rect(5, 4, 4, 2, LYKT[0]); }
    else { P.rect(1, 2, 18, 5, TRA[1]); P.rect(1, 2, 18, 1, TRA[0]); }
    P.rect(8, 6, 4, 4, LYKT[3]); P.px(9, 7, LYKT[0]); P.rect(0, 6, 1, 9, STEN[3]); P.rect(19, 6, 1, 9, STEN[3]);
  });
}
export { NATT, LYKT, MOSS };
