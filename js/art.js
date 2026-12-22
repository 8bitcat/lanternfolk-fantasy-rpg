// All grafik i Lanternfolk samlad på ett ställe (omritningen 22 dec 2026, Opus 5.6). Ritas i kod, inga bildfiler:
//   form.js – formverktyget (klot, kapslar, lager med skarv) ovanpå Drömgårdens kit (js/kit.js, window.ARK)
//   hjaltar.js, varelser.js – figurerna · scener.js – strid, karta, byar, läger, vagnar, effekter · ikoner.js – ikonerna
// Regler: 1 bildpunkt = 1 spelpixel överallt, ljus uppifrån vänster, färgad kontur (aldrig svart), varma skuggor.
import { heroSpr, HW, HH, HX, HY, LAMPA } from './hjaltar.js';
import { lampGlow } from './scener.js';
export * from './hjaltar.js';
export * from './varelser.js';
export * from './scener.js';
export * from './ikoner.js';

const flips = new WeakMap(), vita = new WeakMap();
export function flipped(im) { let k = flips.get(im); if (!k) { k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const g = k.getContext('2d'); g.translate(im.width, 0); g.scale(-1, 1); g.drawImage(im, 0, 0); flips.set(im, k); } return k; }
export function tinted(im, col) { let k = vita.get(im); if (!k) { k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const g = k.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, k.width, k.height); vita.set(im, k); } return k; }
// rita en hjälte med fötterna på (x, y); o: { flip, white, glow (lyktans sken, 0/1) }
export function heroAt(c, id, f, x, y, o = {}) {
  let im = heroSpr(id, f); const L = LAMPA[id + f];
  if (o.white) im = tinted(im, '#fff8ec'); if (o.flip) im = flipped(im);
  x = Math.round(x); y = Math.round(y);
  const x0 = o.flip ? x - (HW - 1 - HX) : x - HX, y0 = y - HY;
  if (o.glow != null && L && !o.white) c.drawImage(lampGlow(o.glow), x0 + (o.flip ? HW - 1 - Math.round(L[0]) : Math.round(L[0])) - 15, y0 + Math.round(L[1]) - 15);
  c.drawImage(im, x0, y0);
}
// en slagen hjälte sitter ner med slutna ögon, nattblå och utan ljus i lyktan
const ner = new Map();
export function heroDown(id) {
  let k = ner.get(id); if (k) return k;
  const im = heroSpr(id, 6); k = document.createElement('canvas'); k.width = HW; k.height = HH; const g = k.getContext('2d');
  g.drawImage(im, 0, 0, HW, HY - 6, 0, 7, HW, HY - 6);
  const d = g.getImageData(0, 0, HW, HH), q = d.data; for (let i = 0; i < q.length; i += 4) { const l = q[i] * 0.35 + q[i + 1] * 0.5 + q[i + 2] * 0.15; q[i] = l * 0.5 + 22; q[i + 1] = l * 0.58 + 28; q[i + 2] = l * 0.68 + 58; } g.putImageData(d, 0, 0);
  ner.set(id, k); return k;
}
