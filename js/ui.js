// Lanternfolks tryckyta och knappar (omedelbart läge). Varje bildruta ritas allt från början: den som ritar en knapp
// anmäler samtidigt dess yta med hit(). När fingret släpps utan att ha dragits vinner den yta som anmäldes sist,
// alltså den som ligger överst. block() drar ett streck: ytor anmälda före strecket kan inte längre tryckas.
import { V, PAL, rect, px, slab, panel, ribbon } from './gfx.js';
import { icon } from './art.js';
import { text, textW } from './font.js';
import { play } from './sound.js';

// Fingret. Fälten läses av andra moduler (pointer), så namnen ligger fast.
const finger = { x: -1, y: -1, pressN: 0, down: false, sx: 0, sy: 0, moved: false, tap: null, scrollId: null, t0: 0 };
export const pointer = finger;

const DRAGGRANS = 5;         // så många punkter (x + y) får fingret glida innan det räknas som drag
const FOKUSMARGINAL = 3;     // guidens utpekade rutor tar emot tryck lite utanför kanten
let ytor = [];               // årets tryckytor, i ritordning
let streck = 0;              // index där block() drog strecket
let fokus = null;            // guiden: bara de här rutorna svarar
const rullar = new Map();    // rullytornas tillstånd per id
const klipp = [];            // öppna rullytors klippning (en knapp i en rullyta trycks bara inom den)

const innanfor = (px0, py0, r) => px0 >= r.x && px0 < r.x + r.w && py0 >= r.y && py0 < r.y + r.h;
const ruta = (x, y, w, h) => ({ x, y, w, h });

export function initInput(cv) {
  // skärmpunkt → logisk punkt i spelets koordinater
  const logisk = (e) => {
    const b = cv.getBoundingClientRect();
    return [(e.clientX - b.left) * (V.W / b.width), (e.clientY - b.top) * (V.H / b.height)];
  };
  cv.addEventListener('pointerdown', (e) => {
    const [x, y] = logisk(e);
    finger.x = finger.sx = x;
    finger.y = finger.sy = y;
    finger.down = true;
    finger.moved = false;
    finger.scrollId = null;
    finger.t0 = performance.now();
    finger.pressN = (finger.pressN | 0) + 1;
    // fingret griper den rullyta det landar i (den sist registrerade om de överlappar) och stoppar dess fart
    rullar.forEach((r, id) => {
      if (!r.live || !innanfor(x, y, r)) return;
      finger.scrollId = id;
      r.v = 0;
    });
    try { cv.setPointerCapture(e.pointerId); } catch { /* äldre webbvyer saknar det */ }
    e.preventDefault();
  });
  cv.addEventListener('pointermove', (e) => {
    if (!finger.down) return;
    const [x, y] = logisk(e);
    const steg = y - finger.y;
    finger.x = x;
    finger.y = y;
    if (Math.abs(x - finger.sx) + Math.abs(y - finger.sy) > DRAGGRANS) finger.moved = true;
    const r = finger.scrollId && rullar.get(finger.scrollId);
    if (r && finger.moved) { r.off -= steg; r.v = -steg; }
  });
  cv.addEventListener('pointerup', () => {
    if (!finger.down) return;
    finger.down = false;
    if (!finger.moved) finger.tap = { x: finger.x, y: finger.y };
  });
  cv.addEventListener('pointercancel', () => { finger.down = false; });
}

// ny bildruta: glöm förra rutans ytor och markera alla rullytor som osedda
export function begin() {
  ytor = [];
  streck = 0;
  fokus = null;
  rullar.forEach((r) => { r.live = false; });
}

// guiden (grundregel 1c): bara de här rutorna tar emot tryck den här bildrutan
export function focusOnly(rects) { fokus = rects; }

// anmäl en tryckyta; o.quiet = inget klickljud. → true medan fingret hålls stilla på ytan (nedtryckt utseende)
export function hit(x, y, w, h, fn, o = {}) {
  ytor.push({ x, y, w, h, fn, clip: klipp.length ? klipp[klipp.length - 1] : null, quiet: o.quiet });
  return finger.down && !finger.moved && innanfor(finger.x, finger.y, ruta(x, y, w, h));
}

export function block() { streck = ytor.length; }

// bildrutans slut: ge ett eventuellt tryck till den översta ytan som träffas
export function end() {
  const tryck = finger.tap;
  finger.tap = null;
  // proven läser vilka ytor som går att trycka på just nu
  if (window.__prov && window.__tl) window.__tl.hits = ytor.slice(streck).map(({ x, y, w, h }) => ({ x, y, w, h }));
  if (!tryck) return;
  if (fokus) {
    const m = FOKUSMARGINAL;
    const traff = fokus.some((r) => innanfor(tryck.x, tryck.y, ruta(r.x - m, r.y - m, r.w + 2 * m, r.h + 2 * m)));
    if (!traff) return;
  }
  for (let i = ytor.length - 1; i >= streck; i -= 1) {
    const yta = ytor[i];
    if (!innanfor(tryck.x, tryck.y, yta)) continue;
    if (yta.clip && !innanfor(tryck.x, tryck.y, yta.clip)) continue;
    if (!yta.quiet) play('tap');
    if (yta.fn) yta.fn(tryck);
    return;
  }
}

// ---- Rullytor ----
// scroll() klipper till rutan och → hur långt innehållet är rullat (y). Avsluta med endScroll(c).
const FRIKTION = 0.92;
export function scroll(c, id, x, y, w, h, contentH) {
  if (!rullar.has(id)) rullar.set(id, { off: 0, v: 0 });
  const r = rullar.get(id);
  r.x = x; r.y = y; r.w = w; r.h = h; r.live = true;
  const langst = Math.max(0, contentH - h);
  const grepp = finger.down && finger.scrollId === id;
  if (!grepp) {
    // släppt: glid vidare och bromsa
    r.off += r.v;
    r.v *= FRIKTION;
    if (Math.abs(r.v) < 0.1) r.v = 0;
  }
  r.off = Math.min(langst, Math.max(0, r.off));
  c.save();
  c.beginPath();
  c.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  c.clip();
  klipp.push(ruta(x, y, w, h));
  if (langst > 0) {
    // rullningslisten: en smal stav i lyktguld längs högerkanten
    const stav = Math.max(8, Math.round((h * h) / contentH));
    rect(c, x + w - 2, y + Math.round(((h - stav) * r.off) / langst), 2, stav, 'rgba(200,120,24,0.75)');
  }
  return Math.round(r.off);
}
export function endScroll(c) {
  klipp.pop();
  c.restore();
}
export function resetScroll(id) { rullar.delete(id); }
export function scrollTo(id, off) {
  const r = rullar.get(id) || { off: 0, v: 0 };
  r.off = off;
  rullar.set(id, r);
}

// ---- Knappar ----
// Plattor med en läpp (mörkare underkant) som sjunker in när man trycker. Lyktsorterna (night) har en
// gyllene överlist, som ljuset från en lykta på en nattblå platta.
//   ljus = överkant/vänster, kropp, lapp = läppen, kant = konturen, black = textfärgen, list = guldkant upptill
const PLATTOR = {
  go: { ljus: PAL.lykt1, kropp: PAL.lykt3, lapp: PAL.lykt4, kant: PAL.glod3, black: PAL.natt5 },
  night: { ljus: PAL.natt1, kropp: PAL.natt2, lapp: PAL.natt3, kant: PAL.natt5, black: PAL.lykt1, list: PAL.lykt4 },
  moss: { ljus: PAL.gras0, kropp: PAL.mossa, lapp: PAL.gras3, kant: PAL.gras4, black: PAL.natt5 },
  gold: { ljus: PAL.gul0, kropp: PAL.gul1, lapp: PAL.gul2, kant: PAL.gul3, black: PAL.ink },
  teal: { ljus: PAL.kri0, kropp: PAL.kri1, lapp: PAL.kri2, kant: PAL.kri3, black: PAL.ink },
  wood: { ljus: PAL.tra0, kropp: PAL.tra1, lapp: PAL.tra2, kant: PAL.tra4, black: PAL.ink },
  pap: { ljus: PAL.vit, kropp: PAL.pap0, lapp: PAL.pap2, kant: PAL.tra4, black: PAL.ink },
  red: { ljus: PAL.rod0, kropp: PAL.rod1, lapp: PAL.rod2, kant: PAL.rod3, black: PAL.vit },
  dark: { ljus: PAL.natt2, kropp: PAL.natt3, lapp: PAL.natt4, kant: PAL.kontur, black: PAL.natt0 },
};
const platta = (namn) => PLATTOR[namn] || PLATTOR.wood;

// o: { kind, icon, disabled, onDisabled, quiet, dot }
export function button(c, x, y, w, h, label, fn, o = {}) {
  [x, y, w, h] = [x, y, w, h].map(Math.round);
  const av = !!o.disabled;
  const P = av ? PLATTOR.dark : platta(o.kind || 'night');
  // en avstängd knapp kan ändå svara (onDisabled förklarar varför); annars är den tyst
  const svar = av ? o.onDisabled || null : fn;
  const tyst = o.quiet || (av && !o.onDisabled);
  // u7: tryckytan är minst 26 punkter (43 pt på en 390-telefon) även när knappen ritas mindre
  const eh = Math.max(0, 26 - (h + 2)), ew = Math.max(0, 26 - w);
  const nere = hit(x - (ew >> 1), y - 2 - (eh >> 1), w + ew, h + 2 + eh, svar, { quiet: tyst }) && !av;
  const lapp = h >= 16 ? 2 : 1;
  const sank = nere ? lapp : 0;
  const top = y + sank;

  rect(c, x + 1, y + h, w - 2, 1, PAL.skugga);
  slab(c, x, top, w, h - sank, P.kant);
  rect(c, x + 1, top + 1, w - 2, h - 2 - sank, P.kropp);
  if (!nere) rect(c, x + 1, y + h - 1 - lapp, w - 2, lapp, P.lapp);
  rect(c, x + 2, top + 1, w - 4, 1, P.list || P.ljus);
  rect(c, x + 1, top + 2, 1, Math.max(1, h - 5 - lapp), P.ljus);
  if (P.list && w > 8) { px(c, x + 1, top + 1, P.ljus); px(c, x + w - 2, top + 1, P.ljus); }

  // innehållet: ikon (16) + 2 luft + text, centrerat ovanför läppen
  const ikonB = o.icon ? (label ? 18 : 16) : 0;
  const bredd = textW(label) + ikonB;
  const vx = x + Math.round((w - bredd) / 2);
  if (o.icon) icon(c, o.icon, vx, y + Math.round((h - lapp - 16) / 2) + sank, av ? { alpha: 0.5 } : {});
  if (label) text(c, label, vx + (o.icon ? 18 : 0), y + Math.round((h - lapp - 9) / 2) + 1 + sank, { color: av ? PAL.sten2 : P.black });
  if (o.dot) dot(c, x + w - 5, y - 2);
}

// röd prick: "något nytt här"
export function dot(c, x, y) {
  rect(c, x, y, 6, 6, PAL.kontur);
  rect(c, x + 1, y + 1, 4, 4, PAL.rod1);
  rect(c, x + 1, y + 1, 2, 1, PAL.rod0);
}

// rund ikonbricka; o: { size, kind, on (tänd = lyktorange), dot, badge }
export function iconButton(c, x, y, name, fn, o = {}) {
  x = Math.round(x); y = Math.round(y);
  const s = o.size || 22;
  const nere = hit(x - 3, y - 3, s + 6, s + 6, fn);
  const d = nere ? 1 : 0;
  const P = o.on ? PLATTOR.go : platta(o.kind || 'night');
  // rundad kontur av tre rektanglar, sedan kroppen av två
  rect(c, x + 2, y + d, s - 4, s - 1, P.kant);
  rect(c, x, y + 2 + d, s, s - 5, P.kant);
  rect(c, x + 1, y + 1 + d, s - 2, s - 3, P.kant);
  rect(c, x + 2, y + 1 + d, s - 4, s - 3, P.kropp);
  rect(c, x + 1, y + 2 + d, s - 2, s - 5, P.kropp);
  if (!nere) rect(c, x + 2, y + s - 3, s - 4, 1, P.lapp);
  rect(c, x + 2, y + 1 + d, s - 4, 1, P.list || P.ljus);
  icon(c, name, x + ((s - 16) >> 1), y + ((s - 17) >> 1) + d);
  if (o.dot) dot(c, x + s - 5, y - 2);
  if (o.badge != null) {
    const siffra = String(o.badge), sb = textW(siffra);
    rect(c, x + s - sb - 3, y + s - 9, sb + 4, 9, PAL.kontur);
    text(c, siffra, x + s - sb - 1, y + s - 8, { color: PAL.gul1 });
  }
}

// ---- Rutor ----
// Nattslöja över allt, en lyktram i järn och guld runt en panel, och rubriken på ett guldband.
// → innehållsytan { x, y, w, h } innanför ramen
export function modal(c, w, h, title, onClose, kind = 'pap') {
  rect(c, 0, 0, V.W, V.H, 'rgba(12,16,36,0.74)');
  block();
  hit(0, 0, V.W, V.H, onClose || null, { quiet: true });     // tryck utanför = stäng (om det går)
  const fri = V.H - V.top - V.bot;
  w = Math.min(w, V.cw - 8);
  h = Math.min(h, fri - 20);
  const x = Math.round((V.W - w) / 2);
  const y = Math.round(V.top + 6 + (fri - h) / 2);
  hit(x, y, w, h, null, { quiet: true });                     // själva rutan sväljer tryck
  lyktram(c, x, y, w, h);
  panel(c, x, y, w, h, kind);
  if (title) ribbon(c, V.W / 2, y - 8, title);
  // ✕ hålls innanför skärmkanten även på en 390-telefon (u2)
  if (onClose) iconButton(c, Math.min(x + w - 15, V.cx + V.cw - 23), y - 10, 'close', onClose, { size: 20, kind: 'pap' });
  return { x: x + 8, y: y + 12, w: w - 16, h: h - 18 };
}

// ramen runt en ruta, fyra punkter bred: mörk kontur, guldlist, nattblått järn, och en lykta i varje hörn
function lyktram(c, x, y, w, h) {
  rect(c, x - 4, y - 4, w + 8, h + 8, PAL.natt5);
  rect(c, x - 3, y - 3, w + 6, h + 6, PAL.lykt4);
  rect(c, x - 3, y - 3, w + 6, 1, PAL.lykt2);
  rect(c, x - 2, y - 2, w + 4, h + 4, PAL.natt3);
  rect(c, x - 2, y - 2, w + 4, 1, PAL.natt1);
  rect(c, x - 2, y + h + 1, w + 4, 1, PAL.natt4);
  const horn = [[x - 4, y - 4], [x + w - 1, y - 4], [x - 4, y + h - 1], [x + w - 1, y + h - 1]];
  for (const [hx, hy] of horn) {
    rect(c, hx, hy, 5, 5, PAL.natt5);
    rect(c, hx + 1, hy + 1, 3, 3, PAL.lykt3);
    px(c, hx + 1, hy + 1, PAL.lykt0);
    px(c, hx + 3, hy + 3, PAL.lykt4);
  }
}
