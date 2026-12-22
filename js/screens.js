// Skärmarna i Lanternfolk: nattkartan (start), lägret, butiken och vännerna, plus överraden och flikraden.
// Striden (battle.js) tar hela skärmen. Allt ritas om varje bildruta; knapparna anmäler sina ytor i ui.js.
import { V, PAL, rect, panel, meter, band, blit, shadow, text, textW } from './gfx.js';
import { para, wrap, LINE } from './font.js';
import { hit, button, iconButton, scroll, endScroll, dot } from './ui.js';
import { G, say1 } from './app.js';
import { L, LANG } from './i18n.js';
import * as A from './art.js';
import { HEROES, VILLAGES, REGIONS, PRODUCTS, SHOP_ORDER, LAST_VILLAGE, fightsOn } from './data.js';
import {
  S, persist, ownedHeroes, stat, power, upCost, upgrade, treeSteps, campOil, campCap, campRate, campFull, campFullAt, collectCamp, now,
  giftReady, dailyOpen, dailyRoad, giantOpen, giantState, owns, offerLeft, nick, today, canUpgradeAny, partySize, allLit, festOn, fest, festRoadOpen, onExped, expedLeft, expedHome, anyExpedHome, exped, buildLv, buildOpen, canBuildAny, towerOpen, towerReady, tower, wagon, useWagon,
} from './state.js';
import { drawBattle } from './battle.js';
import { buy, restore, priceText, hasProduct } from './shop.js';
import { play } from './sound.js';
import { vanner } from './vanner.js';
import { MAX_LV } from './data.js';

export const SCR = {};
export const TOP = 26, TABS = 34;
export const area = () => ({ x: V.cx, y: V.top + TOP, w: V.cw, h: V.H - V.bot - TABS - V.top - TOP });
const PREV = {};   // förra bildrutans ytor (överraden ritas efter skärmen)
const R = (name, x, y, w, h) => { G.rects[name] = PREV[name] = { x, y, w, h }; };
export function fmtTime(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); if (s >= 3600) return `${Math.floor(s / 3600)}${L(['h', 'h'])} ${Math.floor((s % 3600) / 60)}${L(['m', 'm'])}`; if (s >= 60) return `${Math.floor(s / 60)}${L(['m', 'm'])} ${s % 60}${L(['s', 's'])}`; return `${s}${L(['s', 's'])}`; }
export const fmtN = (n) => { const s = String(Math.round(n)); return s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s; };
// u5: köpens innehåll som märken
export function shopChips(k) {
  const C = {
    olja: [['oil', `${fmtN(1500)} ${L(['oil', 'olja'])}`]],
    startkaravan: [['owl', L(['Luna, healer', 'Luna, helare'])], ['oil', fmtN(2000)], ['friends', L(['4th place', 'plats 4'])]],
    lyktsmed: [['lantern', L(['×2 oil per hour', '×2 olja i timmen'])], ['lantern', L(['×2 room', '×2 plats'])], ['star', L(['forever', 'för alltid'])]],
    frostpaket: [['snow', 'Tuva'], ['paw', 'Vinja'], ['star', L(['Snowstar set', 'Snöstjärnan'])]],
    allt: [['crown', L(['all of the above', 'allt ovan'])], ['flame', L(['Flicker', 'Flimmer'])], ['oil', fmtN(10000)]],
    sack: [['sack', fmtN(5000) + ' ' + L(['oil', 'olja'])]],
    tunna: [['barrel', fmtN(12000) + ' ' + L(['oil', 'olja'])]],
  }[k] || (PRODUCTS[k]?.look ? [['map', L(['map and Camp', 'kartan och Lägret'])], ['eye', L(['looks only', 'bara utseende'])]] : []);
  return C.map(([ic, t]) => ({ ic, t, w: textW(t) + 22 }));
}
export function chipRows(chips, w) { const out = [[]]; let used = 0; for (const ch of chips) { if (used + ch.w > w && out[out.length - 1].length) { out.push([]); used = 0; } out[out.length - 1].push(ch); used += ch.w + 3; } return out; }
export function chip(c, x, y, ch, gold) { rect(c, x, y, ch.w, 18, gold ? PAL.gul3 : PAL.kontur); rect(c, x + 1, y + 1, ch.w - 2, 16, gold ? PAL.gul0 : PAL.natt4); A.icon(c, ch.ic, x + 2, y + 1); text(c, ch.t, x + 19, y + 5, { color: gold ? PAL.natt5 : PAL.lykt1 }); }
export function fit(s, w) { s = String(s); if (textW(s) <= w) return s; while (s.length > 1 && textW(s + '…') > w) s = s.slice(0, -1); return s + '…'; }
export const vName = (k) => L(VILLAGES[k].n);
export const heroName = (id) => L(HEROES[id].name);
export const productName = (k) => L(PRODUCTS[k].n);
export const productDesc = (k) => L(PRODUCTS[k].d);
export function newBadge(c, x, y) { const lab = L(['NEW', 'NY']), tw = textW(lab) + 6; rect(c, x, y, tw, 10, PAL.kontur); rect(c, x + 1, y + 1, tw - 2, 8, PAL.rod1); text(c, lab, x + 3, y + 1, { color: PAL.vit }); return tw; }
// p1: varifrån köpet kom (butik, erbjudande, retratt, lykta)
export async function doBuy(k, from = 'butik') {
  G.st8('kop_fran_' + from);
  const r = await buy(k);
  if (r === 'ok') play('buy');
  else if (r === 'web') say1(L(['Purchases work in the app.', 'Köp fungerar i appen.']), 'bad');
  else if (r === 'pending') say1(L(['Waiting for approval.', 'Väntar på godkännande.']));
  else if (r === 'error') say1(L(['The purchase did not go through.', 'Köpet gick inte igenom.']), 'bad');
  return r;
}

// ---------- överraden: olja (→ butiken), tända byar, dagens gåva, inställningar ----------
export function drawTop(c) {
  rect(c, 0, 0, V.W, V.top + TOP, PAL.natt5);
  band(c, 0, V.top, V.W, TOP);
  const x = V.cx + 4, y = V.top + 5;
  A.icon(c, 'oil', x, y);
  const ow = textW(fmtN(S.oil));
  const bump = G.oilFly && G.t - G.oilFly.t0 > 0.45 && G.t - G.oilFly.t0 < 0.75 ? 1 : 0;
  text(c, fmtN(S.oil), x + 18, y + 3 - bump, { color: bump ? PAL.lykt0 : PAL.lykt1, shadow: PAL.natt5 });
  const px = x + 21 + ow;
  rect(c, px, y + 2, 9, 9, PAL.kontur); rect(c, px + 1, y + 3, 7, 7, PAL.mossa); rect(c, px + 1, y + 3, 7, 1, PAL.gras0);
  rect(c, px + 4, y + 4, 1, 5, PAL.natt5); rect(c, px + 2, y + 6, 5, 1, PAL.natt5);
  hit(x - 2, y - 3, Math.max(56, px + 12 - x), 22, () => { G.shopFrom = 'olja'; G.go('shop'); });
  R('oil', x - 2, y - 3, Math.max(56, px + 12 - x), 22);
  // u2: byarna direkt efter oljan, och Gåva och Mer som knappar med text
  const lx = x + Math.max(60, px + 16 - x);
  A.icon(c, 'village', lx, y);
  text(c, `${S.lit}/${LAST_VILLAGE}`, lx + 18, y + 3, { color: PAL.lykt1, shadow: PAL.natt5 });
  const gl = fit(L(['Gift', 'Gåva']), 40), ml = fit(L(['More', 'Mer']), 40);
  const mw = textW(ml) + 26, gw = textW(gl) + 26, mx = V.cx + V.cw - 3 - mw, gx = mx - 3 - gw;
  button(c, gx, V.top + 2, gw, 21, gl, () => { if (!S.seen.tipGift) { S.seen.tipGift = 1; persist(); } G.show('gift'); }, { kind: giftReady() ? 'go' : 'night', icon: 'gift', dot: giftReady() });
  R('gift', gx, V.top + 2, gw, 21);
  button(c, mx, V.top + 2, mw, 21, ml, () => G.show('more'), { kind: 'night', icon: 'gear' });
  R('more', mx, V.top + 2, mw, 21);
}
// ---------- flikraden ----------
const TABLIST = [['map', 'map', ['Map', 'Karta']], ['camp', 'tent', ['Camp', 'Lägret']], ['shop', 'bag', ['Shop', 'Butik']], ['friends', 'friends', ['Friends', 'Vänner']]];
export function drawTabs(c) {
  const y = V.H - V.bot - TABS;
  rect(c, 0, y, V.W, TABS + V.bot, PAL.natt4);
  band(c, 0, y, V.W, 4);
  const tw = Math.floor(V.cw / TABLIST.length);
  TABLIST.forEach(([id, ic, name], i) => {
    const x = V.cx + i * tw, on = G.screen === id;
    const down = hit(x, y, tw, TABS, () => { if (G.screen !== id) G.go(id); });
    if (on) { rect(c, x + 2, y + 4, tw - 4, TABS - 5, PAL.kontur); rect(c, x + 3, y + 5, tw - 6, TABS - 7, PAL.lykt1); rect(c, x + 3, y + 5, tw - 6, 1, PAL.lykt0); }
    A.icon(c, ic, x + tw / 2 - 8, y + 6 + (down ? 1 : 0));
    text(c, fit(L(name), tw - 4), x + tw / 2, y + 23, { align: 'c', color: on ? PAL.natt5 : PAL.lykt1 });
    R('tab_' + id, x, y, tw, TABS);
    const d = (id === 'camp' && (campFull() || anyExpedHome() || canBuildAny() || (S.lit > 0 && canUpgradeAny()))) || (id === 'shop' && ['startkaravan', 'lyktsmed', 'frostpaket'].some((k) => offerLeft(k) > 0 && !owns(k)));
    if (d) dot(c, x + tw - 12, y + 6);
  });
}

// ======================================================================= NATTKARTAN
G.mapPage = 0;
const mapY = () => area().y + 28;
function villageXY(k, w, y0) { const v = VILLAGES[k]; return [Math.round(V.cx + 12 + v.x * (w - 24)), Math.round(y0 + 8 + v.y * (A.MAP_H - 20))]; }
SCR.map = (c) => {
  const a = area(), pg = G.mapPage, openAt = [0, 5, 10];   // s4: regionen öppnas när förra regionens boss-by är tänd
  rect(c, 0, a.y, V.W, a.h, PAL.natt5);
  // regionflikarna
  // u2: 24 punkter höga flikar, låset bredvid namnet i stället för över det
  const nR = REGIONS.length, tw = Math.floor((a.w - 8 - (nR - 1) * 4) / nR);
  const LOCK = [null, ['Light Stagfall to open the road to Frostvale.', 'Tänd Älgfallet så öppnas vägen till Frostdalen.'], ['Light Winterkeep to open the road to the Ember Coast.', 'Tänd Vinterborgen så öppnas vägen till Glödkusten.']];
  REGIONS.forEach((r, i) => {
    const on = pg === i, lock = S.lit < openAt[i];
    button(c, a.x + 4 + i * (tw + 4), a.y + 2, tw, 24, fit(L(r.name), tw - (lock ? 26 : 8)), () => { if (lock) { say1(L(LOCK[i]), 'bad'); return; } G.mapPage = i; G.onMapPage?.(i); }, { kind: lock ? 'dark' : on ? 'go' : 'night', icon: lock ? 'lock' : null });
    R('region_' + i, a.x + 4 + i * (tw + 4), a.y + 2, tw, 24);
  });

  const row3 = (festOn() && S.lit >= 1) || towerOpen(), y0 = mapY(), mapH = Math.min(A.MAP_H, a.y + a.h - y0 - 74 - (row3 ? 28 : 0));
  c.save(); c.beginPath(); c.rect(V.cx, y0, a.w, mapH); c.clip();
  const scrollY = Math.max(0, Math.min(A.MAP_H - mapH, (villageXY(Math.min(LAST_VILLAGE, S.lit + 1), a.w, 0)[1]) - mapH / 2));
  const oy = y0 - (pg === VILLAGES[Math.min(LAST_VILLAGE, S.lit + 1)].r ? scrollY : 0);
  c.drawImage(A.mapBg(a.w, pg), V.cx, oy);
  const ks = VILLAGES.map((v, k) => k).filter((k) => VILLAGES[k].r === pg);
  // vägarna
  for (const k of ks) {
    if (k === 0 || VILLAGES[k - 1].r !== pg) continue;
    const [x1, y1] = villageXY(k - 1, a.w, oy), [x2, y2] = villageXY(k, a.w, oy);
    const lit = k <= S.lit, next = k === S.lit + 1, n = Math.max(6, Math.round(Math.hypot(x2 - x1, y2 - y1) / 7));
    for (let i = 0; i <= n; i++) {
      const q = i / n, [vx, vy] = A.vagPt(k, q, a.w), x = V.cx + Math.round(vx), y = oy + Math.round(vy);
      if (lit) { rect(c, x - 2, y - 1, 4, 3, PAL.lykt4); rect(c, x - 1, y - 2, 2, 5, PAL.lykt4); rect(c, x - 1, y - 1, 2, 3, PAL.lykt2); rect(c, x - 1, y - 1, 1, 1, PAL.lykt0); }
      else if (next) { if ((i + Math.floor(G.t * 3)) % 3 !== 0) { rect(c, x - 1, y, 3, 2, PAL.kontur); rect(c, x - 1, y - 1, 3, 2, PAL.lykt1); } }
      else if (i % 2 === 0) rect(c, x, y, 2, 1, pg === 1 ? PAL.natt1 : PAL.natt4);
    }
  }
  // byarna
  const fr = Math.floor(G.t * 2) % 2, namn = [];   // namnen ritas sist, så att karavanen aldrig täcker dem
  for (const k of ks) {
    const [x, y] = villageXY(k, a.w, oy), lit = k <= S.lit, next = k === S.lit + 1;
    // a8: den nyss tända byn tänds på kartan: först mörk, sedan ett sken som växer och stjärnor runt
    const la = G.mapLight?.k === k ? G.t - G.mapLight.t0 : 9, on = lit && la > 0.4;
    if (on) { const gr = la < 1.2 ? Math.max(6, Math.round(6 + (la - 0.4) * 36)) : 34; blit(c, A.glowSpr(gr, fr), x - gr - 2, y - Math.round(gr * 0.65) - 2); }
    blit(c, A.villageSpr(lit && la > 0.4, false, fr, k), x - A.BYX, y - 31);
    if (la > 0.4 && la < 1.8) for (let s2 = 0; s2 < 5; s2++) { const an = G.t * 2 + s2 * 1.26; blit(c, A.starSpr(s2 % 2), x + Math.cos(an) * 28 - 3, y - 14 + Math.sin(an) * 16); }
    if (S.fest?.hung?.includes(k)) festLantern(c, x + 15, y - 24 + Math.round(Math.sin(G.t * 2 + k) * 1));
    namn.push(() => { const lab = vName(k), lw = textW(lab);
    text(c, lab, Math.max(V.cx + 2, Math.min(V.cx + a.w - lw - 2, Math.round(x - lw / 2))), y + 10, { color: lit ? PAL.lykt1 : next ? PAL.vit : PAL.natt0, outline: PAL.natt5 }); });
    if (VILLAGES[k].boss && !lit) A.icon(c, 'skull', x + 9, y - 26);
    hit(x - 22, y - 28, 44, 46, () => { if (lit) { G.show('village', { k }); if (!S.seen.vilTip) { S.seen.vilTip = 1; persist(); } } else if (next) G.goRoad?.(); else say1(L(['Light the villages before it first.', 'Tänd byarna före den först.']), 'bad'); });
    R('vil_' + k, x - 22, y - 28, 44, 46);
  }
  // karavanen vid senaste tända byn (eller på vägen)
  const at = S.road ? S.road.k : S.lit;
  if (VILLAGES[S.lit].r === pg || (S.road && VILLAGES[S.road.k].r === pg)) {
    // på väg: längs den krökta vägen mellan byarna. I vila: en bit ut på vägen, så att byn aldrig skyms
    const pt = (k2, q) => { const [px, py] = A.vagPt(k2, q, a.w); return [V.cx + px, oy + py]; }, sameR = (k2) => k2 >= 1 && k2 <= LAST_VILLAGE && VILLAGES[k2].r === pg && VILLAGES[k2 - 1].r === pg;
    let cx, cy;
    if (S.road && (!S.road.replay || G.walk) && sameR(S.road.k)) {
      const n0 = fightsOn(S.road.k), at0 = (f) => 0.24 + 0.5 * ((f + 0.5) / n0);
      let q = at0(S.road.fight);
      // a5: under vandringen glider karavanen från förra mötet till nästa
      if (G.walk) { const p = Math.min(1, (G.t - G.walk.t0) / 0.7), q0 = S.road.fight ? at0(S.road.fight - 1) : 0.16; q = q0 + (q - q0) * p; }
      [cx, cy] = pt(S.road.k, q);
    } else {
      const k2 = Math.min(at, LAST_VILLAGE);
      if (S.road && VILLAGES[S.road.k].r === pg) { [cx, cy] = villageXY(S.road.k, a.w, oy); cy += 32; }
      else if (sameR(k2 + 1)) [cx, cy] = pt(k2 + 1, 0.44); else if (sameR(k2)) [cx, cy] = pt(k2, 0.7); else { [cx, cy] = villageXY(k2, a.w, oy); cy += 32; }
    }
    cx = Math.max(V.cx + 38, Math.min(V.cx + a.w - 20, Math.round(cx))); cy = Math.round(cy);
    // p6: karavanens vagn rullar bakom ledaren
    const wg = wagon(), wb = G.walk ? Math.floor(G.t * 8) % 2 : 0;
    shadow(c, cx - 18, cy + 1, 15, 2);
    blit(c, A.vagnMini(wg, wb), cx - 36, cy - 22);
    shadow(c, cx + 8, cy + 1, 6, 1);
    blit(c, A.miniSpr(S.party[0] || 'igel', G.walk ? Math.floor(G.t * 8) % 2 : fr), cx, cy - 20);
    if (S.fest?.red) festLantern(c, cx + 14, cy - 28);
  }
  namn.forEach((f) => f());
  c.restore();
  // m7: efter guiden pekar en lapp i taget på dagens gåva och dagens väg, sedan på byarnas affär (u2)
  const note = G.guideOn?.() || S.lit < 1 || G.modal ? null : !S.seen.tipGift && giftReady() ? 'gift' : !S.seen.tipDaily && dailyOpen() ? 'daily' : null;
  if (!note && !G.guideOn?.() && S.lit >= 1 && !S.seen.vilTip && !S.road && pg === 0) {
    const tw2 = Math.min(a.w - 40, 170), lines = wrap(L(['Tap a lit village to shop there or walk its road again.', 'Tryck på en tänd by för att handla i byns affär eller vandra vägen igen.']), tw2 - 12), th = lines.length * LINE + 8;
    const tx = a.x + Math.round((a.w - tw2) / 2), ty = y0 + 4;
    panel(c, tx, ty, tw2, th, 'pap');
    lines.forEach((l, i) => text(c, l, tx + 6, ty + 4 + i * LINE, { color: PAL.ink }));
    hit(tx, ty, tw2, th, () => { S.seen.vilTip = 1; persist(); });
    R('vilTip', tx, ty, tw2, th);
  }
  // kortet längst ner: nästa väg, dagens väg och veckans jätte
  let y = y0 + mapH + 4;
  const k = Math.min(LAST_VILLAGE, S.lit + 1);
  panel(c, a.x + 4, y, a.w - 8, 40, 'night');
  if (allLit() && !S.road) {
    text(c, L(['Every lantern in Duskmere is lit!', 'Alla lyktor i Duskmere är tända!']), a.x + 10, y + 5, { color: PAL.lykt1 });
    para(c, L(['Walk old roads for oil, take the daily road and the weekly giant.', 'Vandra gamla vägar för olja, ta dagens väg och veckans jätte.']), a.x + 10, y + 16, a.w - 20, { color: PAL.natt0 });
  } else {
    const road = S.road && !S.road.replay ? S.road : null;
    text(c, fit(L(['Road to {0}', 'Vägen till {0}'], vName(k)), a.w - 100), a.x + 10, y + 5, { color: PAL.lykt1 });
    text(c, road ? L(['Battle {0} of {1}', 'Möte {0} av {1}'], road.fight + 1, fightsOn(k)) : L(['{0} battles · level {1}', '{0} möten · nivå {1}'], fightsOn(k), VILLAGES[k].lv), a.x + 10, y + 16, { color: PAL.natt0 });
    if (VILLAGES[k].boss) text(c, L(['A great night beast waits!', 'Ett stort nattodjur väntar!']), a.x + 10, y + 27, { color: PAL.rod0 });
    button(c, a.x + a.w - 84, y + 8, 74, 25, road ? L(['Go on', 'Fortsätt']) : L(['Go!', 'Gå!']), () => G.goRoad?.(), { kind: 'go', icon: 'road' });
    R('go', a.x + a.w - 84, y + 8, 74, 25);
  }
  y += 44;
  const bw = Math.floor((a.w - 12) / 2), dOpen = dailyOpen(), gOpen = giantOpen();
  button(c, a.x + 4, y, bw, 22, L(['Daily road', 'Dagens väg']), () => { if (!S.seen.tipDaily) { S.seen.tipDaily = 1; persist(); } G.show('daily'); }, { kind: dOpen ? 'moss' : 'night', icon: 'sun', dot: dOpen, disabled: S.lit < 1, onDisabled: () => say1(L(['Light your first village to open the daily road.', 'Tänd din första by så öppnas dagens väg.']), 'bad') });
  button(c, a.x + 8 + bw, y, bw, 22, L(['Night Giant', 'Nattjätten']), () => G.show('giant'), { kind: gOpen ? 'red' : 'night', icon: 'giant', dot: gOpen, disabled: S.lit < 2, onDisabled: () => say1(L(['Light two villages to meet the weekly Night Giant.', 'Tänd två byar så möter du veckans Nattjätte.']), 'bad') });
  R('daily', a.x + 4, y, bw, 22);
  // s6: Midvinterfesten och s1: Lykttornet delar den tredje raden
  const fOn = festOn() && S.lit >= 1, tOn = towerOpen(), w3 = fOn && tOn ? bw : a.w - 8;
  if (fOn) {
    const f = fest(), lab = fit(fOn && tOn ? `${L(['Festival', 'Festen'])} · ${f.lyktor}` : `${L(['Midwinter Festival', 'Midvinterfesten'])} · ${f.lyktor}`, w3 - 26);
    button(c, a.x + 4, y + 26, w3, 24, lab, () => G.show('fest'), { kind: 'gold', icon: 'lantern', dot: festRoadOpen() || f.lyktor > 0 && f.hung.length < S.lit });
    R('fest', a.x + 4, y + 26, w3, 24);
  }
  if (tOn) {
    const tx = fOn ? a.x + 8 + bw : a.x + 4, lab = fit(`${L(['Tower', 'Tornet'])} · ${tower().floor}`, w3 - 26);
    button(c, tx, y + 26, w3, 24, fOn ? lab : fit(`${L(['Lantern Tower', 'Lykttornet'])} · ${L(['floor {0}', 'våning {0}'], tower().floor)}`, w3 - 26), () => { G.st8('torn_oppnat'); G.show('tower'); }, { kind: towerReady() ? 'moss' : 'night', icon: 'trophy', dot: towerReady() });
    R('tower', tx, y + 26, w3, 24);
  }
  if (note) mapNote(c, note);
  void dailyRoad; void giantState;
};

// s6: en röd festlykta, 5×7 bildpunkter, med ett guldsken
export function festLantern(c, x, y) {
  rect(c, x + 3, y - 3, 1, 3, PAL.kontur); rect(c, x + 1, y - 1, 5, 11, PAL.rod3); rect(c, x, y + 1, 7, 7, PAL.rod3);
  rect(c, x + 1, y + 1, 5, 7, PAL.rod1); rect(c, x + 2, y, 3, 9, PAL.rod1); rect(c, x + 1, y + 1, 2, 5, PAL.rod0); rect(c, x + 3, y + 2, 1, 5, PAL.lykt2); rect(c, x + 3, y + 3, 1, 2, PAL.lykt0);
  rect(c, x + 2, y - 1, 3, 1, PAL.lykt3); rect(c, x + 2, y + 9, 3, 1, PAL.lykt3); rect(c, x + 3, y + 10, 1, 2, PAL.lykt4);
}

const NOTE = {
  gift: ['A gift waits every day. Tap Gift!', 'En gåva väntar varje dag. Tryck på Gåva!'],
  daily: ['The daily road: three battles with extra oil, once a day.', 'Dagens väg: tre möten med extra olja, en gång om dagen.'],
};
function mapNote(c, k) {
  const r = G.rects[k] || PREV[k]; if (!r) return;
  const w = Math.min(V.cw - 20, 170), lines = wrap(L(NOTE[k]), w - 12), h = lines.length * LINE + 8;
  const x = Math.max(V.cx + 6, Math.min(V.cx + V.cw - w - 6, Math.round(r.x + r.w / 2 - w / 2)));
  const up = k === 'daily', y = up ? r.y - h - 8 : r.y + r.h + 8, bob = Math.round(Math.sin(G.t * 5) * 1.5);
  panel(c, x, y + bob, w, h, 'pap');
  lines.forEach((l, i) => text(c, l, x + 6, y + bob + 4 + i * LINE, { color: PAL.ink }));
  const ax = Math.round(r.x + r.w / 2);
  for (let i = 0; i < 4; i++) rect(c, ax - 3 + i, up ? y + bob + h + i : y + bob - 1 - i, 7 - i * 2, 1, PAL.pap2);
  hit(x, y + bob, w, h, () => { S.seen[k === 'gift' ? 'tipGift' : 'tipDaily'] = 1; persist(); }, { quiet: true });
  R('note_' + k, x, y + bob, w, h);
}

// ======================================================================= LÄGRET
SCR.camp = (c) => {
  const a = area();
  rect(c, 0, a.y, V.W, a.h, PAL.natt5);
  const sceneH = Math.min(A.CAMP_H, 150), y0 = a.y;
  c.save(); c.beginPath(); c.rect(V.cx, y0, a.w, sceneH); c.clip();
  c.drawImage(A.campBg(a.w), V.cx, y0 - (A.CAMP_H - sceneH));
  const base = y0 - (A.CAMP_H - sceneH);
  const fr = Math.floor(G.t * 8) % 4, mid = V.cx + Math.round(a.w / 2), stad = buildOpen() || !!S.build;
  // s5: längst bak vid trädkanten står byggnaderna (tryck på dem eller på Bygg) och tälten
  if (stad) {
    const spots = { torn: [V.cx + 1, base + 113], smedja: [V.cx + 28, base + 116], kok: [V.cx + a.w - 72, base + 117] };
    blit(c, A.tentSpr(0), mid - 24, base + 120 - 37);
    for (const k of ['torn', 'smedja', 'kok']) {
      const im = A.buildSpr(k, buildLv(k)), bx = spots[k][0], by = spots[k][1] - im.height;
      shadow(c, bx + im.width / 2, by + im.height - 1, im.width / 2 - 2, 2);
      blit(c, im, bx, by);
      if (k === 'smedja' && buildLv(k) >= 1) for (let p = 0; p < 4; p++) { const age = (G.t * 0.45 + p / 4) % 1, q = age < 0.4 ? 2 : age < 0.75 ? 4 : 3; rect(c, bx + 36 + Math.round(Math.sin(age * 6 + p) * 2 + age * 5), by - 2 - Math.round(age * 22), q, q, age < 0.5 ? PAL.natt0 : PAL.natt1); }
      if (k === 'kok' && buildLv(k) >= 1) for (let p = 0; p < 3; p++) { const age = (G.t * 0.5 + p / 3) % 1; rect(c, bx + 13 + p * 6, by + 18 - Math.round(age * 8), 1, 2, PAL.pap0); }
      hit(bx, by, im.width, im.height, () => G.show('build'));
      R('bld_' + k, bx, by, im.width, im.height);
    }
  } else { blit(c, A.tentSpr(0), V.cx + 18, base + 126 - 37); blit(c, A.tentSpr(1), mid + 10, base + 121 - 37); }
  // lägrets lykta
  const oil = campOil(), cap = campCap(), lx = V.cx + a.w - 34, ly = base + 92;
  blit(c, A.glowSpr(26, Math.floor(G.t * 2) % 2), lx - 13, ly + 38);
  blit(c, A.campLantern(oil / cap, Math.floor(G.t * 2) % 2), lx, ly);
  if (oil > 0) { const lab = `+${fmtN(oil)}`; text(c, lab, lx + 15, ly - 11 + Math.round(Math.sin(G.t * 3) * 2), { align: 'c', color: PAL.lykt1, outline: PAL.natt5 }); }
  // p6: karavanens vagn till vänster – tryck på den för att byta utseende
  const wx = V.cx + 1, wy = base + 101, wg = wagon();
  shadow(c, wx + 24, wy + 38, 22, 3);
  blit(c, A.wagonSpr(wg, 0), wx, wy);
  blit(c, A.wagonGlow(wg), wx + 31, wy - 6);
  hit(wx, wy, A.WAGON_W, A.WAGON_H, () => { if (!S.seen.wagonTip) { S.seen.wagonTip = 1; persist(); } G.st8('vagn_oppnad'); G.show('look'); });
  R('wagon', wx, wy, A.WAGON_W, A.WAGON_H);
  // elden och gruppen runt den
  blit(c, A.glowSpr(30, fr % 2), mid - 32, base + 129);
  blit(c, A.fireSpr(fr), mid - 15, base + 124);
  [[-31, 156], [32, 157], [-66, 172], [56, 173]].forEach(([dx, fy], i) => { const id = S.party[i]; if (!id) return; shadow(c, mid + dx, base + fy + 1, 12, 2); A.heroAt(c, id, A.heroIdle(G.t * 0.8, i), mid + dx, base + fy, { flip: i % 2 === 1, glow: Math.floor(G.t * 2 + i) % 2 }); });
  hit(lx - 4, ly - 14, 38, 62, () => G.collect?.());
  R('lantern', lx - 4, ly - 14, 38, 62);
  c.restore();
  // p6: en lapp en gång som pekar på vagnen (bara när vagnarna finns att köpa)
  if (!S.seen.wagonTip && S.lit >= 1 && !G.guideOn?.() && !G.modal && hasProduct('vagn_frost')) {
    const tw2 = Math.min(a.w - 60, 150), lines = wrap(L(['Tap the wagon to change how your caravan looks.', 'Tryck på vagnen för att byta karavanens utseende.']), tw2 - 12), th = lines.length * LINE + 8;
    const tx = a.x + 6, ty = wy - th - 6;
    panel(c, tx, ty, tw2, th, 'pap');
    lines.forEach((l, i) => text(c, l, tx + 6, ty + 4 + i * LINE, { color: PAL.ink }));
    rect(c, tx + 18, ty + th, 4, 3, PAL.pap1);
    hit(tx, ty, tw2, th, () => { S.seen.wagonTip = 1; persist(); G.show('look'); });
    R('wagonTip', tx, ty, tw2, th);
  }
  if (buildOpen()) { button(c, a.x + 4, y0 + 4, 60, 20, L(['Build', 'Bygg']), () => { G.st8('bygg_oppnad'); G.show('build'); }, { kind: canBuildAny() ? 'go' : 'night', icon: 'hammer', dot: canBuildAny() }); R('build', a.x + 4, y0 + 4, 60, 20); }
  // lyktans rad
  let y = y0 + sceneH + 2;
  panel(c, a.x + 4, y, a.w - 8, 30, 'night');
  A.icon(c, 'lantern', a.x + 8, y + 7);
  text(c, L(['Camp lantern {0}/{1}', 'Lägrets lykta {0}/{1}'], fmtN(oil), fmtN(cap)), a.x + 27, y + 5, { color: PAL.lykt1 });
  // p4: en full lykta påminner om Lyktsmedens förråd varje gång, tills det är köpt
  if (oil >= cap && !owns('lyktsmed')) {
    const lab = fit(L(['Full! ×2 with the Lanternsmith →', 'Full! ×2 med Lyktsmeden →']), a.w - 106);
    text(c, lab, a.x + 27, y + 16, { color: PAL.lykt2 });
    hit(a.x + 25, y + 12, textW(lab) + 6, 18, () => { G.st8('lykta_smed'); G.show('offer', { k: 'lyktsmed', from: 'lykta' }); });
    R('smedHint', a.x + 25, y + 12, textW(lab) + 6, 18);
  } else text(c, oil >= cap ? L(['Full! Collect the oil.', 'Full! Samla oljan.']) : L(['{0} oil per hour · full in {1}', '{0} olja i timmen · full om {1}'], campRate(), fmtTime(campFullAt() - now())), a.x + 27, y + 16, { color: oil >= cap ? PAL.lykt2 : PAL.natt0 });
  button(c, a.x + a.w - 66, y + 5, 58, 20, L(['Collect', 'Samla']), () => G.collect?.(), { kind: oil > 0 ? 'go' : 'dark', disabled: oil <= 0, onDisabled: () => say1(L(['The lantern is still filling up.', 'Lyktan fylls fortfarande på.'])) });
  R('collect', a.x + a.w - 66, y + 5, 58, 20);
  y += 34;
  // följeslagarna
  text(c, L(['Companions · party {0}/{1}', 'Följeslagare · gruppen {0}/{1}'], S.party.length, partySize()), a.x + 6, y + 6, { color: PAL.lykt1 });
  // s2: expeditionerna, för dem som stannar i lägret
  if (ownedHeroes().length > S.party.length || Object.keys(exped()).length) {
    const nOut = Object.keys(exped()).length, home = anyExpedHome(), ew = 92;
    button(c, a.x + a.w - ew - 4, y, ew, 20, fit(home ? L(['Back home!', 'Hemma!']) : nOut ? L(['Expeditions · {0}', 'Expeditioner · {0}'], nOut) : L(['Expeditions', 'Expeditioner']), ew - 22), () => { G.st8('exped_oppnad'); G.show('exped'); }, { kind: home ? 'go' : 'night', icon: 'map', dot: home });
    R('exped', a.x + a.w - ew - 4, y, ew, 20);
  }
  y += 23;
  const list = ownedHeroes(), rowH = 38;
  const off = scroll(c, 'camp', a.x, y, a.w, a.y + a.h - y, list.length * rowH + 4);
  list.forEach((id, i) => {
    const yy = y + i * rowH - off, h = S.heroes[id], inP = S.party.includes(id), x = a.x + 4, w = a.w - 8;
    // u3: knappen säger vilken nivå man köper, och kortet visar om följeslagaren är med i gruppen
    const upW = 70, swW = inP ? 0 : 48, txtW = w - upW - swW - 32;
    panel(c, x, yy, w, rowH - 3, inP ? 'gold' : 'night');
    const la = G.lvlFx?.id === id ? G.t - G.lvlFx.t0 : 9, hop = la < 0.5 ? Math.round(Math.sin((la / 0.5) * Math.PI) * 4) : 0;
    A.heroFace(c, id, x + 3, yy + 5 - hop);
    if (la < 0.9) for (let s2 = 0; s2 < 4; s2++) blit(c, A.starSpr(s2 % 2), x + 4 + s2 * 6, yy + 2 + Math.round(la * 30) - s2 * 3);
    const ink = inP ? PAL.natt5 : PAL.lykt1, ink2 = inP ? PAL.ink2 : PAL.natt0;
    text(c, fit(`${heroName(id)} · ${L(['Lv {0}', 'Nv {0}'], h.lvl)}`, txtW), x + 25, yy + 4, { color: ink });
    text(c, fit(`${L(HEROES[id].role)} · ${L(['power {0}', 'styrka {0}'], power(id))}`, txtW), x + 25, yy + 14, { color: ink2 });
    for (let s2 = 0; s2 < 5; s2++) rect(c, x + 25 + s2 * 6, yy + 27, 4, 3, s2 < treeSteps(id) ? PAL.mossa : inP ? PAL.pap3 : PAL.natt2);
    if (inP) text(c, fit(`✓ ${L(['In the party', 'I gruppen'])}`, txtW - 32), x + 58, yy + 24, { color: PAL.gras4 });
    hit(x, yy, w - upW - swW - 6, rowH - 3, () => G.show('hero', { id }));
    R('herocard_' + id, x, yy, w - upW - swW - 6, rowH - 3);
    if (!inP && onExped(id)) {
      const sx = x + w - upW - swW - 4, back = expedHome(id);
      button(c, sx, yy + 3, swW, 30, '', () => G.show('exped'), { kind: back ? 'go' : 'dark' });
      text(c, back ? L(['Home!', 'Hemma!']) : L(['Away', 'Borta']), sx + swW / 2, yy + 7, { align: 'c', color: back ? PAL.natt5 : PAL.lykt1 });
      if (!back) text(c, fmtTime(expedLeft(id)), sx + swW / 2, yy + 18, { align: 'c', color: PAL.natt0 });
      R('swap_' + id, sx, yy + 3, swW, 30);
    } else if (!inP) {
      const sx = x + w - upW - swW - 4;
      button(c, sx, yy + 3, swW, 30, fit(S.party.length < partySize() ? L(['Take', 'Ta med']) : L(['Swap in', 'Byt in']), swW - 6), () => G.swapIn?.(id), { kind: 'night' });
      R('swap_' + id, sx, yy + 3, swW, 30);
    }
    const cost = upCost(h.lvl), max = h.lvl >= MAX_LV, can = S.oil >= cost && !max, bx = x + w - upW - 2;
    button(c, bx, yy + 3, upW, 30, '', () => G.upgrade?.(id), { kind: can ? 'go' : 'dark', disabled: max || S.oil < cost, onDisabled: () => { if (!max) G.show('needOil', { need: cost, from: 'lagret' }); } });
    const c1 = can ? PAL.natt5 : PAL.sten2;
    if (max) text(c, L(['Max', 'Max']), bx + upW / 2, yy + 13, { align: 'c', color: c1 });
    else { text(c, `→ ${L(['Lv {0}', 'Nv {0}'], h.lvl + 1)}`, bx + upW / 2, yy + 7, { align: 'c', color: c1 }); text(c, `${fmtN(cost)} ${L(['oil', 'olja'])}`, bx + upW / 2, yy + 18, { align: 'c', color: can ? PAL.ink2 : PAL.natt1 }); }
    R('up_' + id, bx, yy + 3, upW, 30);
  });
  endScroll(c);
  // a6: oljedroppar flyger från lyktan till räknaren uppe till vänster
  if (G.oilFly && G.t - G.oilFly.t0 < 0.8) {
    const o = PREV.oil || { x: V.cx + 4, y: V.top + 2, w: 40, h: 20 }, age = G.t - G.oilFly.t0;
    for (let k = 0; k < 6; k++) { const p = Math.max(0, Math.min(1, (age - k * 0.06) / 0.55)); if (p <= 0 || p >= 1) continue; const e = p * p; const sx = lx + 14, sy = ly + 16; blit(c, A.starSpr(0), Math.round(sx + (o.x + 8 - sx) * e + Math.sin(p * Math.PI) * (k - 3) * 4), Math.round(sy + (o.y + 8 - sy) * e - Math.sin(p * Math.PI) * 20)); }
  }
};
// ======================================================================= BUTIKEN
SCR.shop = (c) => {
  const a = area();
  rect(c, 0, a.y, V.W, a.h, PAL.natt5); c.drawImage(A.nattBg(a.w, a.h), a.x, a.y);
  const x = a.x + 4, w = a.w - 8;
  const offerK = ['startkaravan', 'lyktsmed', 'frostpaket'].find((k) => offerLeft(k) > 0 && !owns(k));
  const bought = (k) => PRODUCTS[k].once && owns(k);
  const list0 = (offerK ? [offerK, ...SHOP_ORDER.filter((k) => k !== offerK)] : SHOP_ORDER).filter((k) => hasProduct(k));
  const list = [...list0.filter((k) => !bought(k)), ...list0.filter(bought)];
  // u5: innehållet som märken (ikon + några ord) i stället för en lång mening
  const cw2 = w - 108, rows = (k) => chipRows(shopChips(k), cw2);
  const hOf = (k) => Math.max(52, 22 + rows(k).length * 20 + (offerK === k ? 14 : 4));
  const total = list.reduce((t, k) => t + hOf(k), 0) + 72;
  const off = scroll(c, 'shop', a.x, a.y + 2, a.w, a.h - 2, total);
  let y = a.y + 8 - off;
  const intro = L(['Fixed packs, no lucky boxes. Every region can be cleared for free.', 'Fasta paket, inga slumplådor. Alla regioner går att klara gratis.']);
  y += (para(c, intro, x, y - 2, w, { align: 'c', color: PAL.natt0 }) - 1) * LINE + 12;
  list.forEach((k) => {
    const rowH = hOf(k), P = PRODUCTS[k], own = bought(k), offer = offerK === k, best = k === 'allt', pop = k === 'startkaravan' && !offer;
    panel(c, x, y, w, rowH - 5, (best || offer) && !own ? 'gold' : own ? 'dark' : 'night');
    const gold = (best || offer) && !own, ink = gold ? PAL.natt5 : PAL.lykt1;
    rect(c, x + 5, y + 8, 26, 26, PAL.natt5); rect(c, x + 6, y + 9, 24, 24, PAL.natt3); A.icon(c, P.icon, x + 10, y + 13);
    text(c, fit(productName(k), w - 110), x + 37, y + 5, { color: ink });
    rows(k).forEach((row, ri) => { let cx2 = x + 37; for (const ch of row) { chip(c, cx2, y + 17 + ri * 20, ch, gold); cx2 += ch.w + 3; } });
    if ((best || pop || offer) && !own) { const lab = offer ? L(['Offer', 'Erbjudande']) : best ? L(['Best value', 'Bäst värde']) : L(['Most popular', 'Populärast']), tw = textW(lab) + 8; rect(c, x + w - tw - 4, y - 4, tw, 11, PAL.rod2); text(c, lab, x + w - 8, y - 3, { align: 'r', color: PAL.vit }); }
    if (offer && !own) text(c, L(['Offer ends in {0}', 'Erbjudandet slutar om {0}'], fmtTime(offerLeft(k))), x + 37, y + rowH - 17, { color: PAL.rod2 });
    if (own && P.look) { const inUse = wagon() === k; button(c, x + w - 66, y + 12, 60, 24, inUse ? L(['In use', 'I bruk']) : L(['Use', 'Använd']), () => { if (!inUse && useWagon(k)) { play('gift'); say1(L(['{0} leads the caravan!', '{0} leder karavanen!'], productName(k))); } }, { kind: inUse ? 'dark' : 'go', quiet: inUse }); }
    else if (own) text(c, L(['Owned', 'Köpt']), x + w - 10, y + 16, { align: 'r', color: PAL.mossa });
    else button(c, x + w - 66, y + 12, 60, 24, priceText(k), () => doBuy(k), { kind: 'go' });
    R('buy_' + k, x + w - 66, y + 12, 60, 24);
    y += rowH;
  });
  button(c, x + 20, y + 6, w - 40, 20, L(['Restore purchases', 'Återställ köp']), async () => { const n = await restore(); say1(n === 'web' ? L(['Purchases work in the app.', 'Köp fungerar i appen.']) : n === 'error' ? L(['Could not reach the App Store.', 'Kunde inte nå App Store.']) : L(['Purchases restored.', 'Köpen är återställda.'])); }, { kind: 'night' });
  endScroll(c);
};

// ======================================================================= VÄNNER
const fr = { t: -99, busy: false, list: null, entering: false, code: '' };
export const friends = fr;
SCR.friends = (c) => {
  const a = area();
  rect(c, 0, a.y, V.W, a.h, PAL.natt5); c.drawImage(A.nattBg(a.w, a.h), a.x, a.y);
  if (G.t - fr.t > 20 && !fr.busy) { fr.t = G.t; fr.busy = true; G.tellServer?.(); vanner.lista(today()).then((l) => { fr.list = l?.vanner || vanner.cachad?.()?.vanner || fr.list || []; }).catch(() => {}).finally(() => { fr.busy = false; }); }
  const x = a.x + 4, w = a.w - 8, kod = vanner.kod();
  let y = a.y + 6;
  panel(c, x, y, w, 50, 'gold');
  text(c, L(['Your caravan code', 'Din karavankod']), x + 8, y + 5, { color: PAL.natt5 });
  text(c, kod ? kod.slice(0, 3) + ' ' + kod.slice(3) : '· · ·', x + 8, y + 16, { scale: 2, color: PAL.natt4, shadow: PAL.lykt0 });
  text(c, nick(), x + 8, y + 37, { color: PAL.ink2 });
  button(c, x + w - 66, y + 26, 60, 19, L(['Invite', 'Bjud in']), () => G.invite(), { kind: 'night', icon: 'share' });
  y += 56;
  if (fr.entering) {
    text(c, L(["Enter a friend's code", 'Skriv en väns kod']), x + w / 2, y + 2, { align: 'c', color: PAL.lykt1 });
    const shown = (fr.code + '------').slice(0, 6);
    text(c, shown.slice(0, 3) + ' ' + shown.slice(3), x + w / 2, y + 14, { align: 'c', scale: 2, color: PAL.lykt2 });
    const kw = Math.floor((w - 8) / 3), kh = 22;
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '<', '0', 'OK'].forEach((k, i) => {
      const kx = x + (i % 3) * (kw + 4), ky = y + 36 + Math.floor(i / 3) * (kh + 3);
      button(c, kx, ky, kw, kh, k, async () => {
        if (k === '<') fr.code = fr.code.slice(0, -1);
        else if (k === 'OK') {
          if (fr.code.length !== 6) return;
          const res = await vanner.laggTill(fr.code);
          if (res?.ok) { fr.list = res.vanner || fr.list; fr.entering = false; fr.code = ''; play('gift'); say1(L(['Friend added!', 'Vän tillagd!'])); G.st8('kompis'); } else { play('fel'); say1(res?.fel === 'kod' ? L(['No caravan has that code.', 'Ingen karavan har den koden.']) : res?.fel === 'egen' ? L(['That is your own code.', 'Det är din egen kod.']) : L(['Could not reach the server.', 'Kunde inte nå servern.']), 'bad'); }
        } else if (fr.code.length < 6) fr.code += k;
      }, { kind: k === 'OK' ? (fr.code.length === 6 ? 'go' : 'dark') : 'night' });
    });
    button(c, x + 40, y + 36 + 4 * (kh + 3) + 2, w - 80, 20, L(['Cancel', 'Avbryt']), () => { fr.entering = false; fr.code = ''; }, { kind: 'red' });
    return;
  }
  button(c, x, y, w, 21, L(['Add a friend with a code', 'Lägg till vän med kod']), () => { fr.entering = true; fr.code = ''; }, { kind: 'moss', icon: 'plus' });
  y += 28;
  const list = fr.list || vanner.cachad?.()?.vanner || [];
  if (!list.length) { para(c, fr.busy && !fr.list ? L(['Looking for your friends …', 'Letar efter dina vänner …']) : L(['No friends yet. Share your code: you see each other’s lit villages, send a gift each day, and hear when a friend recruits a new companion.', 'Inga vänner än. Dela din kod: ni ser varandras tända byar, skickar en gåva varje dag och får höra när en vän värvar en ny följeslagare.']), x + 6, y + 8, w - 12, { color: PAL.natt0, align: 'c' }); return; }
  const litOf = (f) => (f.me ? S.lit : f.rang | 0);
  const board = [{ me: true, namn: nick(), rang: S.lit, streak: S.stats.bestRow, inne: true }, ...list].sort((p, q) => litOf(q) - litOf(p));
  text(c, L(['Leaderboard: villages lit', 'Topplista: tända byar']), x + 2, y, { color: PAL.lykt1 });
  y += 11;
  const rowH = 30, off = scroll(c, 'friends', a.x, y, a.w, a.y + a.h - y, board.length * rowH);
  board.forEach((f, i) => {
    const yy = y + i * rowH - off;
    panel(c, x, yy, w, rowH - 3, f.me ? 'gold' : 'night');
    const ink = f.me ? PAL.natt5 : PAL.lykt1;
    text(c, `${i + 1}`, x + 9, yy + 9, { align: 'c', color: i === 0 ? PAL.glod2 : ink });
    if (i === 0) A.icon(c, 'crown', x + 1, yy - 6);
    rect(c, x + 16, yy + 4, 4, 4, PAL.kontur); rect(c, x + 17, yy + 5, 2, 2, f.inne ? PAL.gras1 : PAL.natt2);
    text(c, fit(f.me ? L(['{0} (you)', '{0} (du)'], f.namn) : f.namn || '?', w - 120), x + 23, yy + 4, { color: ink });
    text(c, L(['{0} villages lit', '{0} byar tända'], litOf(f)) + (f.streak ? ` · ${L(['best run {0}', 'bästa svit {0}'], f.streak)}` : ''), x + 23, yy + 15, { color: f.me ? PAL.ink2 : PAL.natt0 });
    if (f.me) return;
    const sent = f.gav || fr.gav?.[f.kod] === today();
    button(c, x + w - 72, yy + 4, 66, 18, sent ? L(['Sent', 'Skickad']) : L(['Gift', 'Gåva']), async () => {
      const res = await vanner.gava(f.kod);
      if (res.ok || res.fel === 'redan') { fr.gav = { ...(fr.gav || {}), [f.kod]: today() }; f.gav = true; if (res.ok) { play('gift'); say1(L(['Gift sent to {0}!', 'Gåvan är skickad till {0}!'], f.namn || '?')); G.st8('gava_skickad'); } }
      else say1(L(['Could not reach the server.', 'Kunde inte nå servern.']), 'bad');
    }, { kind: sent ? 'dark' : 'go', icon: 'gift', disabled: sent, quiet: sent });
  });
  endScroll(c);
};

// ======================================================================= ritning
export function drawScreen(c, dt) {
  G.rects = {}; G.toastY = null;
  if (G.screen === 'battle') { drawBattle(c, dt); G.toastY = G.rects.foeText ? G.rects.foeText.y : V.top + (G.rects.turnOrder ? 50 : 26); return; }
  (SCR[G.screen] || SCR.map)(c, dt);
  drawTop(c);
  drawTabs(c);
}
export { fightsOn, stat, upgrade, collectCamp, persist };
void LANG; void meter;
