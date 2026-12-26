// Navet i Lanternfolk. Skärmar, rutor och små meddelanden går via G, så att modulerna slipper importera varandra
// i cirkel. Rutor köas: en belöning som dyker upp medan en annan ruta är öppen väntar på sin tur.
import { V, PAL, rect, slab, panel } from './gfx.js';
import { text, wrap, textW, LINE } from './font.js';
import { L } from './i18n.js';
import { play } from './sound.js';

// lägger nästa ruta ur kön överst; → true om det fanns någon (proven kan byta ut G.queue, så läs den varje gång)
function nastaIKon() {
  const nasta = G.queue.shift();
  if (!nasta) return false;
  [G.modal, G.mdata] = nasta;
  return true;
}
function lagg(modal, data) { G.modal = modal; G.mdata = data; }

export const G = {
  t: 0, skydd: [],
  screen: 'guild',
  data: null,
  modal: null,
  mdata: null,
  queue: [],
  // ny skärm: den öppna rutan stängs och nästa i kön (pris, notisfråga …) får visas i stället för att tappas
  go(screen, data = null) {
    G.screen = screen;
    G.data = data;
    lagg(null, null);
    nastaIKon();
    if (G.onScreen) G.onScreen(screen);
  },
  // visa en ruta; är en annan redan öppen ställer den sig sist i kön
  show(modal, data = null) {
    if (G.modal) { G.queue.push([modal, data]); return; }
    lagg(modal, data);
    play('oppna');
  },
  // en ruta ovanpå den öppna (utrustning, språk …): den öppna kommer tillbaka när den nya stängs
  over(modal, data = null) {
    if (G.modal) G.queue.unshift([G.modal, G.mdata]);
    lagg(modal, data);
    play('oppna');
  },
  close() {
    lagg(null, null);
    if (nastaIKon()) play('oppna');
    else play('stang', 0.6);
  },
  // statistikhändelse till stats8 (finns den inte händer ingenting)
  st8(h) {
    try { window.stats8?.h(h); } catch { /* utan statistik */ }
  },
};

// ---- Meddelanden överst ----
// 'info' och 'bad' svarar på ett tryck och visas direkt. 'news' (dagens uppgift, prestation …) väntar i kö
// tills ingen ruta eller guidetips är öppet, och visas en åt gången under överraden.
let aktuellt = null;
const vantande = [];
export function say1(msg, kind = 'info') {
  if (aktuellt && aktuellt.msg === msg) { aktuellt.t = G.t; return; }   // samma sak igen: visa den lite längre
  if (vantande.find((m) => m.msg === msg)) return;
  if (kind === 'info' || kind === 'bad') aktuellt = { msg, kind, t: G.t };
  else vantande.push({ msg, kind });
}

// Guiden och små lappar anmäler sina rutor i G.skydd varje bildruta. Ett meddelande läggs på närmaste lediga plats (helst nedanför) och
// täcker aldrig dem. Finns ingen ledig plats: null, och meddelandet väntar tills guiden har gått vidare.
export function friPlats(x, w, h, onskad) {
  const min = V.top + 2, max = V.H - V.bot - h - 2, mark = 3, rutor = G.modal ? [] : G.skydd;
  const krock = (y) => rutor.some((r) => x < r.x + r.w + mark && x + w > r.x - mark && y < r.y + r.h + mark && y + h > r.y - mark);
  const alla = [onskad, ...rutor.flatMap((r) => [Math.ceil(r.y + r.h) + 6, Math.floor(r.y) - h - 6])];
  const fria = alla.filter((y, i) => !krock(y) && (i === 0 || (y >= min && y <= max)));
  return fria.length ? fria.sort((a, b) => (a < onskad) - (b < onskad) || Math.abs(a - onskad) - Math.abs(b - onskad))[0] : null;
}

export function drawToast(c) {
  const skymd = !!(G.modal || G.tipShown);
  if (aktuellt) {
    const livstid = vantande.length > 2 ? 1.8 : 2.6;          // snabbare när kön växer
    if (G.t - aktuellt.t > livstid) aktuellt = null;
    else if (aktuellt.kind === 'news' && skymd) { vantande.unshift({ msg: aktuellt.msg, kind: 'news' }); aktuellt = null; }
  }
  if (!aktuellt && vantande.length && !skymd) aktuellt = Object.assign(vantande.shift(), { t: G.t });
  if (!aktuellt) return;

  const dalig = aktuellt.kind === 'bad';
  const rader = wrap(aktuellt.msg, V.cw - 40);
  const w = 16 + Math.max(...rader.map((r) => textW(r)));
  const h = 9 + rader.length * LINE;
  // glider ner de första 0,125 sekunderna
  const glid = Math.round(-12 * Math.max(0, 1 - (G.t - aktuellt.t) * 8));
  // u4: när en ruta är öppen hamnar meddelandet längst ner, så att rutans rubrik och ✕ syns
  const x = Math.round(V.W / 2 - w / 2);
  const plats = G.modal ? V.H - V.bot - h - 4 : friPlats(x, w, h, G.toastY ?? V.top + 32);
  if (plats === null) { aktuellt.t = G.t; return; }   // guiden tar all plats: vänta
  const y = G.modal ? plats - glid : plats + (G.skydd.length ? 0 : glid);   // glider inte in när guiden syns, då kunde den åka över guidens ruta
  panel(c, x, y, w, h, dalig ? 'dark' : 'night');
  const farg = dalig ? PAL.rod0 : PAL.lykt1;
  rader.forEach((r, i) => text(c, r, V.W / 2, y + 5 + i * LINE, { align: 'c', color: farg }));
}

// ---- Pratbubbla från en hjälte: say(text, x, y), där (x, y) är munnen ----
let bubbla = null;
export function say(msg, x, y, secs = 2.4) {
  bubbla = { msg: L(msg), x, y, t: G.t, secs };
}
export const bubbleUp = () => bubbla !== null;

export function drawBubble(c) {
  if (!bubbla || G.tipShown) return;
  if (G.t - bubbla.t > bubbla.secs) { bubbla = null; return; }
  const rader = wrap(bubbla.msg, 120);
  const w = 10 + Math.max(...rader.map((r) => textW(r)));
  const h = 6 + rader.length * LINE;
  // bubblan hålls inom innehållskolumnen och under notchen
  const minX = V.cx + 2, maxX = V.cx + V.cw - w - 2;
  const x = Math.max(minX, Math.min(maxX, Math.round(bubbla.x - w / 2)));
  const y = Math.max(V.top + 2, Math.round(bubbla.y - h - 6));
  slab(c, x, y, w, h, PAL.kontur);
  rect(c, x + 1, y + 1, w - 2, h - 2, PAL.lykt0);           // lyktljust papper
  // spetsen pekar mot munnen
  const sx = Math.min(x + w - 6, Math.max(x + 4, Math.round(bubbla.x)));
  rect(c, sx, y + h - 1, 3, 2, PAL.lykt0);
  rect(c, sx - 1, y + h - 1, 1, 2, PAL.kontur);
  rect(c, sx + 3, y + h - 1, 1, 2, PAL.kontur);
  rect(c, sx + 1, y + h + 1, 1, 2, PAL.kontur);
  rader.forEach((r, i) => text(c, r, x + 5, y + 4 + i * LINE, { color: PAL.ink }));
}
