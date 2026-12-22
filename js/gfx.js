// Lanternfolks ritbord: duken, skalan och de minsta penseldragen som resten av spelet bygger på.
// Spelytan är stående och logiskt 216 punkter bred (innehållet högst 264), förstorad med heltal utan utjämning.
// Stilen följer Drömgården (grafikstilar/dromgarden): platta ytor, ljus uppifrån vänster, en mörkare kontur på
// en bildpunkt och varma färger. Lanternfolks egen prägel: nattblå kroppar med lyktguld i kanterna.
import { text, textW } from './font.js';

// ---- Färgerna ----
// Varje ramp skrivs som en rad hexkoder (ljus → mörk) och får nycklarna <namn>0, <namn>1 … i ordning.
// Värdena får inte ändras: art.js, skärmarna och striden ritar med exakt de här tonerna.
const DROMGARD = [
  ['plum', '2a1d2e 3c2a3e 54405a'],
  ['tra', 'e8b878 c98e52 a46a3a 7c4a2a 56321e'],
  ['pap', 'fff4dc f2e0b8 e0c890 c8a468 9c7a48'],
  ['sten', 'd8d0c0 b0a898 8a8278 645e58 443e3c'],
  ['gul', 'fff0a0 f6d050 d8a030 a87020'],
  ['rod', 'ff9a84 e8604c c23e3a 8c2636'],
  ['gras', 'a8d65a 86c04a 67a63e 4c8a36 386c2e'],
  ['vat', 'a8e4f0 6cc4e4 3e9ad0 2a70b0 1e4c84'],
  ['kri', '9ad4cc 6cb8b0 4f9d9a 36706e'],
  ['glod', 'ffb070 f0843c d9532b 9a3420'],
  ['lila', 'e0b8f0 a874d0 7a4ca8 52307c'],
  ['bla', 'b8d8ff 5a90dc 3d6cb8 284a88'],
];
// Lanternfolks egna: nattens blå (konceptets #141a33 och #3e5a7a) och lyktans gula (#f7e7b4, #f5a623)
const LYKTNATT = [
  ['natt', '7c98b8 56749a 3e5a7a 28385c 1c2646 141a33'],
  ['lykt', 'fff6d8 f7e7b4 f5c860 f5a623 c87818'],
];
function byggPalett() {
  const ut = { kontur: '#2a1c1e', ink: '#3a2622', ink2: '#5a3e30' };
  const ramper = (lista) => {
    for (const [namn, toner] of lista) toner.split(' ').forEach((hex, steg) => { ut[namn + steg] = '#' + hex; });
  };
  ramper(DROMGARD);
  // gräddvitt i stället för vitt; den ljusaste heter bara "vit"
  Object.assign(ut, { vit: '#fff8ec', vit1: '#f0e4cc', vit2: '#d8c8ac', skugga: 'rgba(30,26,20,0.26)' });
  ramper(LYKTNATT);
  ut.mossa = '#7ac74f';   // konceptets mossgröna
  return ut;
}
export const PAL = byggPalett();

// ---- Duken ----
export const cv = document.getElementById('game');
export const ctx = cv.getContext('2d');
// V = vyn: logisk bredd/höjd, heltalsskala, säkra kanter (notch och hemlinje) och innehållskolumnen
export const V = { W: 216, H: 400, S: 5, top: 0, bot: 0, cx: 0, cw: 216 };
const MIN_B = 216, MIN_H = 400, KOLUMN = 264;

// En osynlig mätpinne läser env(safe-area-inset-*) eftersom JS inte når dem direkt.
let matpinne = null;
function sakraKanter() {
  if (matpinne === null) {
    matpinne = document.createElement('div');
    matpinne.style.cssText = [
      'position:fixed', 'left:0', 'top:0', 'width:0', 'height:0', 'visibility:hidden',
      'padding-top:env(safe-area-inset-top)', 'padding-bottom:env(safe-area-inset-bottom)',
    ].join(';');
    document.body.appendChild(matpinne);
  }
  const stil = getComputedStyle(matpinne);
  return [parseFloat(stil.paddingTop) || 0, parseFloat(stil.paddingBottom) || 0];
}

export function resize() {
  const tat = window.devicePixelRatio || 1;
  const bredd = window.innerWidth, hojd = window.innerHeight;
  const fysB = Math.round(bredd * tat), fysH = Math.round(hojd * tat);
  // största heltalsskala där minst 216×400 logiska punkter får plats
  const skala = Math.max(1, Math.min(Math.floor(fysB / MIN_B), Math.floor(fysH / MIN_H)));
  V.S = skala;
  V.W = Math.ceil(fysB / skala);
  V.H = Math.ceil(fysH / skala);
  cv.width = V.W;
  cv.height = V.H;
  cv.style.width = `${(V.W * skala) / tat}px`;
  cv.style.height = `${(V.H * skala) / tat}px`;
  ctx.imageSmoothingEnabled = false;

  let [ovan, nedan] = sakraKanter();
  // Capacitor på en hög telefon utan rapporterade kanter: räkna med en notch ändå
  const inbyggd = !!window.Capacitor?.isNativePlatform?.();
  if (inbyggd && ovan === 0 && hojd / bredd > 2) { ovan = 50; nedan = 30; }
  // ?notch i adressen låtsas vara en iPhone med notch (skärmbilder, prov)
  if (new URLSearchParams(location.search).has('notch')) { ovan = 59; nedan = 34; }
  V.top = Math.ceil((ovan * tat) / skala);
  V.bot = Math.ceil((nedan * tat) / skala);
  V.cw = Math.min(V.W, KOLUMN);
  V.cx = Math.floor((V.W - V.cw) / 2);
}

// ---- Penseldragen ----
export function rect(c, x, y, w, h, col) {
  if (!(w > 0) || !(h > 0)) return;
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
export function px(c, x, y, col) {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), 1, 1);
}
// platta med avfasade hörn: ett kryss av två rektanglar (används av paneler, knappar och bubblor)
export function slab(c, x, y, w, h, col) {
  if (w < 8 || h < 8) { rect(c, x + 1, y, w - 2, h, col); rect(c, x, y + 1, w, h - 2, col); return; }
  // rundade hörn i två steg
  rect(c, x + 2, y, w - 4, h, col); rect(c, x + 1, y + 1, w - 2, h - 2, col); rect(c, x, y + 2, w, h - 4, col);
}

// Fröfunktionerna måste ge exakt samma tal som förut: bildcacher och dagens frön bygger på dem.
// hash = FNV-1a över UTF-16-enheterna, rnd = en blandning i murmur-stil → [0, 1)
const FNV_START = 0x811c9dc5, FNV_PRIM = 0x01000193;
export function hash(s) {
  let h = FNV_START;
  for (let i = 0, n = s.length; i < n; i += 1) h = Math.imul(h ^ s.charCodeAt(i), FNV_PRIM);
  return h >>> 0;
}
const GYLLEN = 0x9e3779b9, BLAND1 = 0x85ebca6b, BLAND2 = 0xc2b2ae35, SPANN = 2 ** 32;
export function rnd(n) {
  let v = Math.imul(n ^ GYLLEN, BLAND1);
  v = Math.imul(v ^ (v >>> 13), BLAND2);
  return ((v ^ (v >>> 16)) >>> 0) / SPANN;
}

export function blit(c, img, x, y) {
  if (img) c.drawImage(img, Math.round(x), Math.round(y));
}
// spegelvänd vid behov (figurer som vänder sig åt vänster)
export function blitF(c, img, x, y, flip) {
  if (!img) return;
  if (!flip) return blit(c, img, x, y);
  const vx = Math.round(x) + img.width, vy = Math.round(y);
  c.save();
  c.translate(vx, vy);
  c.scale(-1, 1);
  c.drawImage(img, 0, 0);
  c.restore();
}
// markskugga: en platt ellips i varm, halvgenomskinlig brun, ritad rad för rad
export function shadow(c, cx, cy, rx, ry = 2) {
  const r = ry + 0.5, rr = r * r;
  c.fillStyle = PAL.skugga;
  for (let rad = -ry; rad <= ry; rad += 1) {
    const halva = Math.round(rx * Math.sqrt(Math.max(0, 1 - (rad * rad) / rr)));
    if (halva < 1) continue;
    c.fillRect(Math.round(cx - halva), Math.round(cy + rad), halva * 2, 1);
  }
}

// ---- Paneler ----
// Varje sort: kropp, kontur, ljus kant, skuggkant, hörnprydnad och (för lyktsorterna) en gyllene list innanför konturen.
const SORTER = {
  pap: { kropp: PAL.pap0, kontur: PAL.tra4, ljus: PAL.vit, mork: PAL.pap2, prydnad: PAL.pap3 },
  note: { kropp: PAL.pap1, kontur: PAL.tra4, ljus: PAL.pap0, mork: PAL.pap2 },
  wood: { kropp: PAL.tra2, kontur: PAL.kontur, ljus: PAL.tra1, mork: PAL.tra3, prydnad: PAL.tra0, adring: PAL.tra3 },
  dark: { kropp: PAL.natt3, kontur: PAL.kontur, ljus: PAL.natt2, mork: PAL.natt4, prydnad: PAL.natt2 },
  night: { kropp: PAL.natt3, kontur: PAL.natt5, ljus: PAL.natt2, mork: PAL.natt4, prydnad: PAL.lykt2, list: PAL.lykt4, listLjus: PAL.lykt3 },
  teal: { kropp: PAL.kri1, kontur: PAL.kri3, ljus: PAL.kri0, mork: PAL.kri2, prydnad: PAL.kri0 },
  gold: { kropp: PAL.lykt1, kontur: PAL.lykt4, ljus: PAL.lykt0, mork: PAL.lykt2, prydnad: PAL.lykt3, list: PAL.lykt3, listLjus: PAL.lykt0 },
};

// en ram av enpixelslinjer: överkant och vänster i ljust, höger och nederkant i mörkt
function list(c, x, y, w, h, ljus, mork) {
  rect(c, x, y, w, 1, ljus);
  rect(c, x, y + 1, 1, h - 1, ljus);
  rect(c, x + w - 1, y + 1, 1, h - 1, mork);
  rect(c, x + 1, y + h - 1, w - 2, 1, mork);
}

export function panel(c, x, y, w, h, kind = 'pap') {
  [x, y, w, h] = [x, y, w, h].map(Math.round);
  const S = SORTER[kind] || SORTER.pap;
  rect(c, x + 2, y + h, w - 3, 1, PAL.skugga);
  slab(c, x, y, w, h, S.kontur);
  if (S.list && w > 14 && h > 12) {
    // en guldram mellan konturen och ytan: ljus uppe till vänster, mörk nere till höger, med en nit i varje hörn
    slab(c, x + 1, y + 1, w - 2, h - 2, S.list);
    rect(c, x + 3, y + 1, w - 6, 1, S.listLjus); rect(c, x + 1, y + 3, 1, h - 6, S.listLjus);
    slab(c, x + 2, y + 2, w - 4, h - 4, S.mork);
    rect(c, x + 3, y + 3, w - 6, h - 6, S.kropp);
    rect(c, x + 3, y + 3, w - 6, 1, S.ljus); rect(c, x + 3, y + h - 4, w - 6, 1, S.mork);
    if (w > 30 && h > 20) for (const [nx, ny] of [[x + 2, y + 2], [x + w - 4, y + 2], [x + 2, y + h - 4], [x + w - 4, y + h - 4]]) { rect(c, nx, ny, 2, 2, S.prydnad); px(c, nx, ny, PAL.lykt0); }
    return;
  }
  slab(c, x + 1, y + 1, w - 2, h - 2, S.kropp);
  // ljus från vänster ovan, skugga längst ner
  rect(c, x + 3, y + 1, w - 6, 1, S.ljus); rect(c, x + 1, y + 3, 1, h - 6, S.ljus); px(c, x + 2, y + 2, S.ljus);
  rect(c, x + 3, y + h - 2, w - 6, 1, S.mork); rect(c, x + 2, y + h - 3, w - 4, 1, S.mork); rect(c, x + w - 2, y + 3, 1, h - 6, S.mork);
  if (S.adring) for (let ay = y + 6; ay < y + h - 3; ay += 6) rect(c, x + 2, ay, w - 4, 1, S.adring);
}

// rubrikband/flikrad: nattblått järn med lyktmässingsnitar var 40:e punkt
export function band(c, x, y, w, h) {
  x = Math.round(x); y = Math.round(y);
  rect(c, x, y, w, h, PAL.natt5);
  rect(c, x, y + 1, w, h - 2, PAL.natt3);
  rect(c, x, y + 1, w, 1, PAL.natt2);
  rect(c, x, y + h - 3, w, 2, PAL.natt4);
  const nit = (nx, ny) => { rect(c, nx, ny, 2, 2, PAL.lykt4); px(c, nx, ny, PAL.lykt2); };
  for (let nx = x + 10; nx < x + w; nx += 40) { nit(nx, y + 3); nit(nx, y + h - 6); }
}

// rubrikband i lyktguld med kluvna ändar och en liten lykta som hänger i mitten (modalernas rubrik)
export function ribbon(c, cx, y, label) {
  const bw = textW(label) + 16, x0 = Math.round(cx - bw / 2), x1 = x0 + bw;
  // ändarna bakom bandet, med ett hack i ytterkanten
  for (const ex of [x0 - 3, x1 - 1]) {
    rect(c, ex, y + 3, 4, 9, PAL.lykt4);
    rect(c, ex + (ex < x0 ? 0 : 3), y + 7, 1, 1, PAL.natt5);
  }
  px(c, x0 - 3, y + 3, PAL.kontur);
  px(c, x1 + 2, y + 3, PAL.kontur);
  rect(c, x0, y, bw, 13, PAL.kontur);
  rect(c, x0 + 1, y + 1, bw - 2, 11, PAL.lykt3);
  rect(c, x0 + 1, y + 1, bw - 2, 1, PAL.lykt1);
  rect(c, x0 + 1, y + 10, bw - 2, 2, PAL.lykt4);
  // lyktan: handtag, mörk ram, glödande glas och en glimt uppe till vänster
  const lx = Math.round(cx) - 2, ly = y - 5;
  rect(c, lx + 1, ly - 1, 3, 1, PAL.kontur);
  rect(c, lx, ly, 5, 5, PAL.kontur);
  rect(c, lx + 1, ly + 1, 3, 3, PAL.lykt2);
  px(c, lx + 1, ly + 1, PAL.lykt0);
  text(c, label, cx, y + 2, { align: 'c', color: PAL.natt5 });
}

// mätare: mörk ram, nattblå ränna och en varm fyllnad som glöder i framkanten
const MATARFARG = {
  lykt: ['lykt1', 'lykt3', 'lykt4'], natt: ['natt0', 'natt1', 'natt2'], gul: ['gul0', 'gul1', 'gul2'],
  gras: ['gras0', 'gras1', 'gras3'], rod: ['rod0', 'rod1', 'rod2'], kri: ['kri0', 'kri1', 'kri2'], vat: ['vat0', 'vat1', 'vat3'],
};
export function meter(c, x, y, w, h, f, col = 'gul') {
  const [ljus, mitt, mork] = (MATARFARG[col] || MATARFARG.gul).map((k) => PAL[k]);
  x = Math.round(x); y = Math.round(y);
  rect(c, x, y, w, h, PAL.kontur);
  rect(c, x + 1, y + 1, w - 2, h - 2, PAL.natt4);
  const andel = Math.min(1, Math.max(0, f));
  const fyll = Math.round((w - 2) * andel);
  if (fyll <= 0) return;
  rect(c, x + 1, y + 1, fyll, h - 2, mitt);
  rect(c, x + 1, y + 1, fyll, 1, ljus);
  if (h > 4) rect(c, x + 1, y + h - 2, fyll, 1, mork);
  // glöden: framkanten lyser när mätaren inte är full
  if (fyll > 1 && fyll < w - 2) rect(c, x + fyll, y + 1, 1, h - 2, ljus);
}

export { text, textW };
