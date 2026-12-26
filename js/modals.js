// Rutorna i Lanternfolk: följeslagaren (nivå, träd, utrustning, gruppen), utrustningsvalet, byn (affär, vandra igen),
// segern, den tända byn, ny följeslagare, reträtten, dagens gåva, dagens väg, Nattjätten, erbjudanden, notisfrågan,
// Mer (inställningar), språk, Så spelar du, prestationer, Fler spel – och guiden som lär genom att spelaren trycker.
import { V, PAL, rect, panel, meter, blit, shadow, text, textW } from './gfx.js';
import { para, wrap, LINE } from './font.js';
import { hit, button, iconButton, modal, scroll, endScroll, focusOnly } from './ui.js';
import { G, say1 } from './app.js';
import { L, LANG, LANGS, langName, setLang } from './i18n.js';
import * as A from './art.js';
import { HEROES, VILLAGES, ITEM, itemCost, shopItems, TREE_LV, MAX_LV, GIFTS, ACHS, PRODUCTS, WAGONS, WAGON_BAS, fightsOn, CAMP, COMBOS, COMBO_OIL, BUILD, BUILD_ORDER, BUILD_COST, BUILD_LIT } from './data.js';
import {
  S, persist, stat, power, stepCost, stepNo, upSteps, treeSteps, setParty, partySize, equip, unequip, autoEquip, buyItem, giftReady, giftDay, takeGift,
  dailyRoad, dailyOpen, giantOpen, giantState, owns, markOffer, now, collectCamp, campCap, campRate, fest, festRoadOpen, hangLantern, FEST, EXPED, exped, onExped, expedLeft, expedHome, expedOil, canExped, sendExped, takeExped, ownedHeroes, buildLv, buildCost, buildOpen, doBuild, tower, towerReady, towerLevel, towerOil,
} from './state.js';
import { achDone, achCount } from './mal.js';
import { gcAvailable, gcShow } from './gamecenter.js';
import { fmtTime, fmtN, fit, vName, heroName, productName, productDesc, doBuy, shopChips, chipRows, chip, festLantern } from './screens.js';
import { priceText, restore, hasProduct } from './shop.js';
import { wagon, useWagon, ownsWagon } from './state.js';
import { notisOn, setNotis, askOnce, declineAsk } from './notify.js';
import { soundOn, musicOn, setSfx, setMusic, play } from './sound.js';
import { APP_STORE_ID, VERSION, WEB } from './config.js';
import { moreGames, loadMore, moreIcon, openStore } from './flerspel.js';

export const M = {};
const close = () => G.close();
const itemName = (id) => L(ITEM[id].n);
// en liten scen bakom figurer och byar: natthimmel med träd eller hav och mark längst ner
function scenruta(c, x, y, w, h, region, boss = false) {
  x = Math.round(x); y = Math.round(y);
  rect(c, x, y, w, h, PAL.lykt4); rect(c, x + 1, y + 1, w - 2, h - 2, PAL.natt5);
  const im = A.sceneBg(w, 0, region, boss); c.drawImage(im, 1, 142 - h, w - 2, h - 2, x + 1, y + 1, w - 2, h - 2);
}
// en bild till varje steg i «Så spelar du» och till dagens väg
function howBild(c, x, y, w, h, ic) {
  const fr = Math.floor(G.t * 2) % 2, m = Math.round(x + w / 2), g = y + h - 9;
  scenruta(c, x, y, w, h, 0); c.save(); c.beginPath(); c.rect(x + 1, y + 1, w - 2, h - 2); c.clip();
  const hj = (id, hx, f, flip) => { shadow(c, hx, g + 1, 12, 2); A.heroAt(c, id, f ?? A.heroIdle(G.t, hx), hx, g, { flip, glow: fr }); };
  const fi = (k, fx) => { const [fw, fh] = A.foeSize(k); shadow(c, fx, g + 1, Math.round(fw / 2.6), 2); blit(c, A.foeSpr(k, fr), fx - fw / 2, g - fh); };
  if (ic === 'road' || ic === 'sun') { const wb = Math.floor(G.t * 5) % 2; shadow(c, m - 40, g + 1, 22, 2); blit(c, A.wagonSpr(wagon(), wb), m - 68, g - 38); blit(c, A.wagonGlow(wagon()), m - 38, g - 46); hj(S.party[0] || 'igel', m + 6, 4 + wb); if (ic === 'sun') fi('wolf', m + 62); }
  else if (ic === 'sword') { hj('igel', m - 34, G.t % 1.6 < 0.4 ? 2 : 0); fi('wolf', m + 30); if (G.t % 1.6 < 0.24) blit(c, A.slagSpr(Math.floor((G.t % 1.6) / 0.06)), m + 2, g - 32); }
  else if (ic === 'star') { hj('groda', m - 62); hj('igel', m - 24, G.t % 2 < 0.4 ? 2 : 0); fi('golem', m + 40); blit(c, A.slimeSpr(), m + 28, g - 42); text(c, '×2', m + 40, g - 53, { align: 'c', color: PAL.mossa, outline: PAL.natt5 }); }
  else if (ic === 'village') { blit(c, A.glowSpr(34, fr), m - 36, g - 26); blit(c, A.villageSpr(true, false, fr, 2), m - A.BYX, g - A.BYY); }
  else if (ic === 'tent') { blit(c, A.tentSpr(0), m - 66, g - 38); blit(c, A.fireSpr(Math.floor(G.t * 8) % 4), m - 15, g - 26); hj('uggla', m + 32, undefined, true); }
  else { blit(c, A.glowSpr(26, fr), m - 28, g - 24); blit(c, A.chestSpr(true), m - 17, g - 28); }
  c.restore();
}
const slotName = (s) => (s === 'w' ? L(['Weapon', 'Vapen']) : L(['Charm', 'Amulett']));
const itemBonus = (it) => (it.s === 'w' ? L(['+{0} attack', '+{0} anfall'], it.p) : L(['+{0} health', '+{0} liv'], it.p));

// ---------- p6: karavanens utseende (tryck på vagnen i Lägret) ----------
M.look = (c) => {
  const list = WAGONS.filter((k) => k === 'bas' || ownsWagon(k) || hasProduct(k)), rowH = 52;
  const r = modal(c, 222, 52 + list.length * rowH, L(['Caravan looks', 'Karavanens utseende']), close, 'night');
  let y = r.y + 2;
  y += para(c, L(['Looks only. The wagon rolls on the map and stands in the Camp.', 'Bara utseende. Vagnen rullar på kartan och står i Lägret.']), r.x, y, r.w, { align: 'c', color: PAL.natt0 }) * LINE + 6;
  const cur = wagon(), fr = Math.floor(G.t * 2) % 2;
  list.forEach((k) => {
    const own = ownsWagon(k), on = cur === k, name = k === 'bas' ? L(WAGON_BAS) : L(PRODUCTS[k].n);
    panel(c, r.x, y, r.w, rowH - 4, on ? 'gold' : 'dark');
    shadow(c, r.x + 26, y + 41, 21, 2);
    blit(c, A.wagonSpr(k, on ? fr : 0), r.x + 2, y + 3);
    text(c, fit(name, r.w - 126), r.x + 58, y + 11, { color: on ? PAL.natt5 : PAL.lykt1 });
    text(c, fit(on ? L(['In use', 'I bruk']) : own ? L(['Yours', 'Din']) : L(['Looks only', 'Bara utseende']), r.w - 126), r.x + 58, y + 24, { color: on ? PAL.ink2 : PAL.natt0 });
    const bx = r.x + r.w - 66, by = y + 12;
    if (on) A.icon(c, 'check', bx + 22, by + 4);
    else if (own) button(c, bx, by, 60, 24, L(['Use', 'Använd']), () => { if (useWagon(k)) { play('gift'); G.st8('vagn_byt_' + k); } }, { kind: 'go' });
    else button(c, bx, by, 60, 24, priceText(k), async () => { if ((await doBuy(k, 'vagn')) === 'ok') G.close(); }, { kind: 'gold' });
    G.rects['look_' + k] = { x: bx, y: by, w: 60, h: 24 };
    y += rowH;
  });
};

// ---------- följeslagaren ----------
M.hero = (c) => {
  const id = G.mdata.id, H0 = HEROES[id], h = S.heroes[id];
  if (!h) { close(); return; }
  const r = modal(c, 224, 372, heroName(id), close, 'night');
  const s = stat(id), inP = S.party.includes(id);
  const off = scroll(c, 'hero', r.x - 4, r.y, r.w + 8, r.h - 28, 412);
  let y = r.y + 2 - off;
  rect(c, r.x, y, 50, 46, PAL.lykt4); rect(c, r.x + 1, y + 1, 48, 44, PAL.natt5); c.drawImage(A.nattBg(46, 42), r.x + 2, y + 2); rect(c, r.x + 2, y + 38, 46, 6, PAL.gras4);
  const la = G.lvlFx?.id === id ? G.t - G.lvlFx.t0 : 9, hop = la < 0.5 ? Math.round(Math.sin((la / 0.5) * Math.PI) * 5) : 0;
  shadow(c, r.x + 24, y + 42, 12, 1); c.save(); c.beginPath(); c.rect(r.x + 1, y + 1, 48, 44); c.clip(); A.heroAt(c, id, A.heroIdle(G.t), r.x + 22, y + 42 - hop, { glow: 0 }); c.restore();
  if (la < 0.9) for (let s2 = 0; s2 < 4; s2++) blit(c, A.starSpr(s2 % 2), r.x + 2 + s2 * 11, y + Math.round(la * 38) - s2 * 2);
  text(c, L(H0.role), r.x + 56, y + 1, { color: PAL.lykt2 });
  text(c, L(['Level {0}', 'Nivå {0}'], h.lvl) + (h.lvl >= MAX_LV ? ' (max)' : ''), r.x + 56, y + 12, { color: PAL.lykt1 });
  text(c, `${L(['HP', 'Liv'])} ${s.hp} · ${L(['ATK', 'Anf'])} ${s.atk}`, r.x + 56, y + 23, { color: PAL.natt0 });
  text(c, `${L(['DEF', 'Förs'])} ${s.def}`, r.x + 56, y + 34, { color: PAL.natt0 });
  y += 51;
  const cost = stepCost(id), bw = Math.floor((r.w - 6) / 2);
  // u4: knappen säger vad den gör: «Höj till nivå 8» och priset under
  const upMax = h.lvl >= MAX_LV, upOk = !upMax && S.oil >= cost;
  button(c, r.x, y, bw, 30, '', () => G.upgrade?.(id), { kind: 'go', disabled: upMax || S.oil < cost, onDisabled: () => { if (!upMax) G.over('needOil', { need: cost, from: 'foljeslagare' }); } });
  if (upMax) text(c, L(['Max level', 'Högsta nivån']), r.x + bw / 2, y + 11, { align: 'c', color: PAL.sten2 });
  else { text(c, fit(upSteps(h.lvl) > stepNo(id) ? L(['Train {0}/{1}', 'Träna {0}/{1}'], stepNo(id), upSteps(h.lvl)) : L(['Raise to level {0}', 'Höj till nivå {0}'], h.lvl + 1), bw - 6), r.x + bw / 2, y + 5, { align: 'c', color: upOk ? PAL.natt5 : PAL.sten2 }); text(c, `${fmtN(cost)} ${L(['oil', 'olja'])}`, r.x + bw / 2, y + 16, { align: 'c', color: upOk ? PAL.ink2 : PAL.natt1 }); }
  G.rects.heroUp = { x: r.x, y, w: bw, h: 30 };
  button(c, r.x + bw + 6, y, bw, 30, inP ? L(['In the party', 'I gruppen']) : L(['Take along', 'Ta med']), () => {
    if (!inP && onExped(id)) { say1(L(['{0} is on an expedition. Back in {1}.', '{0} är på expedition. Hemma om {1}.'], heroName(id), fmtTime(expedLeft(id))), 'bad'); return; }
    if (!inP && S.party.length >= partySize()) { G.over('swap', { id }); return; }
    if (!setParty(id)) say1(L(['The party needs at least one companion.', 'Gruppen behöver minst en följeslagare.']), 'bad');
    else play('equip');
  }, { kind: inP ? 'moss' : 'night' });
  y += 36;
  // utrustning
  text(c, L(['Gear', 'Utrustning']), r.x, y + 6, { color: PAL.lykt1 });
  const bestL = fit(L(['Equip best', 'Ta på bästa']), 90), bestW = textW(bestL) + 14;
  G.rects.bestGear = { x: r.x + r.w - bestW, y: y - 2, w: bestW, h: 22 };
  button(c, r.x + r.w - bestW, y - 2, bestW, 22, bestL, () => { const n = autoEquip(id); if (n) { play('equip'); say1(L(['Equipped the best gear.', 'Tog på den bästa utrustningen.'])); } else say1(L(['Nothing better in the bag.', 'Inget bättre i packningen.'])); }, { kind: 'night' });
  y += 24;
  for (const slot of ['w', 'c']) {
    const cur = h[slot] && ITEM[h[slot]];
    panel(c, r.x, y, r.w, 26, 'dark');
    A.icon(c, cur ? cur.id : A.SLOT_ICON[slot], r.x + 3, y + 5, cur ? {} : { alpha: 0.4 });
    // u4: raden ser ut som en knapp: «Byt →» i högerkanten
    const sw = L(['Change', 'Byt']) + ' →', swW = textW(sw);
    text(c, fit(cur ? `${itemName(cur.id)} (${itemBonus(cur)})` : `${slotName(slot)}: ${L(['empty', 'tomt'])}`, r.w - 34 - swW), r.x + 22, y + 9, { color: cur ? PAL.lykt1 : PAL.natt0 });
    text(c, sw, r.x + r.w - 5, y + 9, { align: 'r', color: PAL.lykt2 });
    hit(r.x, y, r.w, 26, () => G.over('items', { id, slot }));
    G.rects['gear_' + slot] = { x: r.x, y, w: r.w, h: 26 };
    y += 29;
  }
  y += 3;
  // förmågorna
  text(c, L(['Abilities', 'Förmågor']), r.x, y, { color: PAL.lykt1 });
  y += 12;
  for (const a of H0.ab) {
    text(c, L(a.n) + (a.cd ? ` · ${L(['waits {0}', 'väntar {0}'], a.cd)}` : ''), r.x, y, { color: PAL.lykt2 });
    y += 10;
    y += para(c, L(a.d), r.x + 4, y, r.w - 4, { color: PAL.natt0 }) * LINE + 2;
  }
  y += 2;
  // trädet
  text(c, L(['Skill tree', 'Färdighetsträd']), r.x, y, { color: PAL.lykt1 });
  y += 12;
  const n = treeSteps(id);
  H0.tree.forEach((t, i) => {
    const on = i < n;
    rect(c, r.x + 5, y - 4, 1, i ? 4 : 0, on ? PAL.mossa : PAL.natt2);
    rect(c, r.x, y, 11, 11, PAL.kontur); rect(c, r.x + 1, y + 1, 9, 9, on ? PAL.mossa : PAL.natt3);
    if (on) { rect(c, r.x + 2, y + 2, 3, 2, PAL.gras0); }
    text(c, fit(L(t), r.w - 50), r.x + 16, y + 1, { color: on ? PAL.lykt1 : PAL.natt0 });
    text(c, L(['Lv {0}', 'Nv {0}'], TREE_LV[i]), r.x + r.w, y + 1, { align: 'r', color: on ? PAL.mossa : PAL.natt1 });
    y += 15;
  });
  endScroll(c);
  button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, 'OK', close, { kind: 'go' });
};
M.items = (c) => {
  const { id, slot } = G.mdata, h = S.heroes[id];
  const r = modal(c, 214, 300, slotName(slot), close, 'night');
  const list = S.inv.filter((x) => ITEM[x] && (ITEM[x].s === 'w' ? 'w' : 'c') === slot);
  let y = r.y + 2;
  const cur = h[slot] && ITEM[h[slot]];
  text(c, cur ? L(['Now: {0}', 'Nu: {0}'], `${itemName(cur.id)} ${itemBonus(cur)}`) : L(['Nothing equipped', 'Inget på']), r.x, y, { color: PAL.natt0 });
  y += 14;
  if (!list.length) para(c, L(['Nothing in the bag. Buy gear in a lit village, or win it in battle.', 'Inget i packningen. Köp utrustning i en tänd by, eller vinn den i strid.']), r.x, y + 6, r.w, { color: PAL.lykt1, align: 'c' });
  const off = scroll(c, 'items', r.x - 2, y, r.w + 4, r.h - 54, list.length * 30);
  list.sort((a, b) => ITEM[b].p - ITEM[a].p).forEach((x, i) => {
    const it = ITEM[x], yy = y + i * 30 - off, better = !cur || it.p > cur.p;
    panel(c, r.x, yy, r.w, 27, better ? 'gold' : 'dark');
    A.icon(c, x, r.x + 3, yy + 5);
    text(c, fit(itemName(x), r.w - 90), r.x + 22, yy + 3, { color: better ? PAL.natt5 : PAL.lykt1 });
    text(c, itemBonus(it), r.x + 22, yy + 12, { color: better ? PAL.ink2 : PAL.natt0 });
    button(c, r.x + r.w - 52, yy + 2, 48, 23, L(['Equip', 'Ta på']), () => { if (equip(id, x)) { play('equip'); close(); } }, { kind: 'go' });
  });
  endScroll(c);
  if (cur) button(c, r.x, r.y + r.h - 24, 80, 22, L(['Take off', 'Ta av']), () => { unequip(id, slot); play('equip'); }, { kind: 'night' });
  button(c, r.x + r.w - 70, r.y + r.h - 24, 70, 22, 'OK', close, { kind: 'go' });
};

// ---------- u3/m6: byt in en följeslagare – välj vem i gruppen som går till lägret ----------
M.swap = (c) => {
  const id = G.mdata.id;
  if (!S.heroes[id] || S.party.includes(id)) { close(); return; }
  const n = S.party.length, r = modal(c, 214, 40 + n * 36, L(['Swap in {0}', 'Byt in {0}'], heroName(id)), close, 'night');
  let y = r.y + 2;
  para(c, L(['Who stays at camp?', 'Vem stannar i lägret?']), r.x, y, r.w, { color: PAL.lykt1, align: 'c' });
  y += 16;
  S.party.forEach((pid, i) => {
    panel(c, r.x, y, r.w, 32, 'dark');
    A.heroFace(c, pid, r.x + 4, y + 7);
    text(c, fit(`${heroName(pid)} · ${L(['Lv {0}', 'Nv {0}'], S.heroes[pid].lvl)}`, r.w - 100), r.x + 28, y + 6, { color: PAL.lykt1 });
    text(c, fit(L(['power {0}', 'styrka {0}'], power(pid)), r.w - 100), r.x + 28, y + 17, { color: PAL.natt0 });
    button(c, r.x + r.w - 70, y + 3, 66, 26, fit(L(['To camp', 'Till lägret']), 60), () => { S.party[i] = id; persist(); play('equip'); say1(L(['{0} joined the party.', '{0} gick med i gruppen.'], heroName(id))); G.st8('byt_in'); close(); }, { kind: 'go' });
    G.rects['swapout_' + pid] = { x: r.x + r.w - 70, y: y + 3, w: 66, h: 26 };
    y += 36;
  });
};

// ---------- byn ----------
M.village = (c) => {
  const k = G.mdata.k, v = VILLAGES[k];
  const r = modal(c, 220, 206 + shopItems(k).length * 27, vName(k), close, 'night');
  let y = r.y + 2;
  scenruta(c, r.x, y, r.w, 54, v.r);
  const fr = Math.floor(G.t * 2) % 2;
  c.save(); c.beginPath(); c.rect(r.x + 1, y + 1, r.w - 2, 52); c.clip(); blit(c, A.glowSpr(34, fr), r.x + r.w / 2 - 36, y + 24); c.restore();
  blit(c, A.villageSpr(true, false, fr, k), r.x + r.w / 2 - A.BYX, y + 8);
  y += 60;
  para(c, k === 0 ? L(['Your home village. The camp lantern burns here, and every road starts from it.', 'Din hemby. Här brinner lägrets lykta, och alla vägar börjar här.']) : L(['The big lantern burns again, and the villagers have opened their shop.', 'Den stora lyktan brinner igen, och byborna har öppnat sin affär.']), r.x, y, r.w, { color: PAL.natt0 });
  y += 26;
  text(c, L(['Shop', 'Affären']), r.x, y, { color: PAL.lykt1 });
  y += 12;
  for (const id of shopItems(k)) {
    const it = ITEM[id], cost = itemCost(it);
    panel(c, r.x, y, r.w, 24, 'dark');
    A.icon(c, id, r.x + 3, y + 4);
    text(c, fit(itemName(id), r.w - 100), r.x + 22, y + 3, { color: PAL.lykt1 });
    text(c, itemBonus(it), r.x + 22, y + 13, { color: PAL.natt0 });
    button(c, r.x + r.w - 66, y + 3, 62, 18, fmtN(cost), () => { if (buyItem(id)) { play('coins'); say1(L(['Bought! Give it to a companion in the Camp.', 'Köpt! Ge den till en följeslagare i Lägret.'])); } }, { kind: 'go', icon: 'oil', disabled: S.oil < cost, onDisabled: () => say1(L(['Not enough oil.', 'Inte tillräckligt med olja.']), 'bad') });
    y += 27;
  }
  y += 4;
  if (k >= 1) {
    para(c, L(['Walk the road here again: {0} battles, oil for every win.', 'Vandra vägen hit igen: {0} möten, olja för varje seger.'], fightsOn(k)), r.x, y, r.w, { color: PAL.natt0 });
    button(c, r.x + 20, r.y + r.h - 24, r.w - 40, 22, L(['Walk it again', 'Vandra igen']), () => { close(); G.goRoad?.(k); }, { kind: 'moss', icon: 'road' });
  } else button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, 'OK', close, { kind: 'go' });
};

// ---------- efter striden ----------
M.win = (c) => {
  const d = G.mdata, ids = S.party.filter((id) => S.heroes[id]);
  // m4: ett fynd som är bättre än det någon i gruppen har kan ges direkt
  const it = d.drop && ITEM[d.drop], slot = it && (it.s === 'w' ? 'w' : 'c');
  const getter = it && !d.given && S.inv.includes(d.drop) ? ids.map((id) => ({ id, p: ITEM[S.heroes[id][slot]]?.p ?? -1 })).filter((q) => q.p < it.p).sort((p, q) => p.p - q.p)[0] : null;
  const showHp = d.hp && d.left > 0;
  const r = modal(c, 214, 142 + (it ? 14 : 0) + (getter ? 28 : 0) + (showHp ? 16 + ids.length * 12 : 0), L(['Victory!', 'Seger!']), null, 'night');
  const fr = Math.floor(G.t * 3) % 2;
  blit(c, A.glowSpr(26, fr), r.x + r.w / 2 - 28, r.y + 8); blit(c, A.chestSpr(true), r.x + r.w / 2 - 17, r.y + 5 - fr);
  let y = r.y + 38;
  const age = G.t - (d.t0 ??= G.t);
  // a6: olja flyger ur kistan till talet
  for (let k = 0; k < 5; k++) { const p = Math.max(0, Math.min(1, (age - k * 0.07) / 0.45)); if (p > 0 && p < 1) blit(c, A.starSpr(0), Math.round(r.x + r.w / 2 - 2 + (k - 2) * 8 * p), Math.round(r.y + 10 + 18 * p - Math.sin(p * Math.PI) * 14)); }
  text(c, `+${fmtN(d.oil)}`, r.x + r.w / 2 + 2, y - (age > 0.4 && age < 0.6 ? 1 : 0), { align: 'c', color: PAL.lykt2, scale: 2 });
  A.icon(c, 'oil', r.x + r.w / 2 - textW(`+${fmtN(d.oil)}`, 2) / 2 - 18, y + 1);
  y += 22;
  if (it) {
    text(c, fit(L(['Found: {0} ({1})', 'Hittade: {0} ({1})'], itemName(d.drop), itemBonus(it)), r.w), r.x + r.w / 2, y, { align: 'c', color: PAL.mossa }); y += 13;
    if (d.given) { text(c, L(['{0} took it on.', '{0} tog på den.'], heroName(d.given)), r.x + r.w / 2, y, { align: 'c', color: PAL.natt0 }); y += 12; }
    else if (getter) {
      button(c, r.x + 20, y, r.w - 40, 24, fit(L(['Give to {0}', 'Ge till {0}'], heroName(getter.id)), r.w - 50), () => { if (equip(getter.id, d.drop)) { d.given = getter.id; play('equip'); G.st8('fynd_given'); } }, { kind: 'moss', icon: A.SLOT_ICON[slot] });
      G.rects.giveDrop = { x: r.x + 20, y, w: r.w - 40, h: 24 };
      y += 28;
    }
  }
  if (d.combos) { text(c, L(['Combos: {0}', 'Kombinationer: {0}'], d.combos), r.x + r.w / 2, y, { align: 'c', color: PAL.lykt1 }); y += 12; }
  if (d.left != null) { text(c, L(['{0} battle(s) left on this road.', '{0} möte(n) kvar på vägen.'], d.left), r.x + r.w / 2, y, { align: 'c', color: PAL.natt0 }); y += 12; }
  // m5: livet följer med till nästa möte och fylls på i nästa by
  if (showHp) {
    const first = !S.seen.hpTip;
    text(c, first ? L(['Health carries over! It refills in the next village.', 'Livet följer med! Det fylls på i nästa by.']) : L(['Health refills in the next village.', 'Livet fylls på i nästa by.']), r.x + r.w / 2, y + 2, { align: 'c', color: first ? PAL.lykt2 : PAL.natt0 });
    y += 15;
    ids.forEach((id) => { const mx = stat(id).hp, hp = Math.max(0, Math.min(mx, d.hp[id] ?? mx)); text(c, fit(heroName(id), 70), r.x + 4, y, { color: PAL.lykt1 }); meter(c, r.x + 78, y + 2, r.w - 120, 5, hp / mx, hp < mx * 0.3 ? 'rod' : 'gras'); text(c, `${hp}/${mx}`, r.x + r.w - 2, y, { align: 'r', color: PAL.natt0 }); y += 12; });
  }
  const bw = Math.floor((r.w - 6) / 2), seen = () => { if (showHp && !S.seen.hpTip) { S.seen.hpTip = 1; persist(); } };
  button(c, r.x, r.y + r.h - 24, bw, 22, L(['To the map', 'Till kartan']), () => { seen(); close(); G.go('map'); }, { kind: 'night' });
  button(c, r.x + bw + 6, r.y + r.h - 24, bw, 22, L(['Next battle', 'Nästa möte']), () => { seen(); close(); d.next?.(); }, { kind: 'go' });
  G.rects.nextFight = { x: r.x + bw + 6, y: r.y + r.h - 24, w: bw, h: 22 };
};
M.lit = (c) => {
  const d = G.mdata, age = G.t - (d.t0 ??= G.t);
  const r = modal(c, 214, 200, L(['A lantern is lit!', 'En lykta är tänd!']), null, 'night');
  const fr = Math.floor(G.t * 2) % 2, on = age > 0.7;
  if (on && !d.snd) { d.snd = 1; play('village_lit'); }
  scenruta(c, r.x, r.y + 2, r.w, 58, VILLAGES[d.k].r);
  const gr = Math.min(40, 10 + Math.round((age - 0.7) * 50));
  if (on) { c.save(); c.beginPath(); c.rect(r.x + 1, r.y + 3, r.w - 2, 56); c.clip(); blit(c, A.glowSpr(gr, fr), r.x + r.w / 2 - gr - 2, r.y + 44 - Math.round(gr * 0.65)); c.restore(); }
  blit(c, A.villageSpr(on, false, fr, d.k), r.x + r.w / 2 - A.BYX, r.y + 14);
  if (on) for (let i = 0; i < 6; i++) { const a = G.t * 1.5 + i; blit(c, A.starSpr(i % 2), r.x + r.w / 2 + Math.cos(a) * 34, r.y + 30 + Math.sin(a * 1.3) * 14); }
  let y = r.y + 66;
  text(c, L(['{0} shines again!', '{0} lyser igen!'], vName(d.k)), r.x + r.w / 2, y, { align: 'c', color: PAL.lykt1 });
  y += 14;
  text(c, L(['+{0} lantern oil', '+{0} lyktolja'], fmtN(d.light)), r.x + r.w / 2, y, { align: 'c', color: PAL.lykt2 });
  y += 14;
  para(c, d.k === 5 ? L(['The Shadow Stag is gone. The road north to Frostvale is open!', 'Skuggälgen är borta. Vägen norrut till Frostdalen är öppen!']) : d.k === 10 ? L(['The Winter Warden has fallen. The road to the Ember Coast is open!', 'Vinterväktaren har fallit. Vägen till Glödkusten är öppen!']) : d.k >= 15 ? L(['The Tide Serpent sinks into the sea. Every lantern in Duskmere burns!', 'Tidvattenormen sjunker ner i havet. Alla lyktor i Duskmere brinner!']) : L(['The villagers open their shop, and the next road leads into the dark.', 'Byborna öppnar sin affär, och nästa väg leder in i mörkret.']), r.x, y, r.w, { color: PAL.natt0, align: 'c' });
  button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, L(['Wonderful!', 'Underbart!']), () => { close(); G.afterLit?.(d); }, { kind: 'go' });
};
M.recruit = (c) => {
  const id = G.mdata.id;
  const abH = HEROES[id].ab.reduce((t, a) => t + wrap(`${L(a.n)}: ${L(a.d)}`, 190).length * LINE, 0);
  const r = modal(c, 206, 152 + abH, L(['New companion!', 'Ny följeslagare!']), null, 'night');
  scenruta(c, r.x, r.y + 2, r.w, 50, HEROES[id].tag === 'tank' && id === 'isbjorn' || id === 'snohare' ? 1 : 0);
  shadow(c, r.x + r.w / 2, r.y + 48, 13, 2); A.heroAt(c, id, G.t % 3 > 2.5 ? 2 : A.heroIdle(G.t), r.x + r.w / 2 - 3, r.y + 47, { glow: Math.floor(G.t * 2) % 2 });
  text(c, `${heroName(id)}, ${L(HEROES[id].role)}`, r.x + r.w / 2, r.y + 57, { align: 'c', color: PAL.lykt1 });
  let y = r.y + 71;
  for (const a of HEROES[id].ab) { y += para(c, `${L(a.n)}: ${L(a.d)}`, r.x, y, r.w, { color: PAL.natt0 }) * LINE; }
  const inP = S.party.includes(id);
  para(c, inP ? L(['Joined the party.', 'Gick med i gruppen.']) : L(['Waits at camp, or take them along now.', 'Väntar i lägret, eller ta med hen nu.']), r.x, y + 4, r.w, { color: PAL.mossa, align: 'c' });
  // m6: ta med direkt – rutan frågar vem som går till lägret när gruppen är full
  if (inP) button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, L(['Welcome!', 'Välkommen!']), close, { kind: 'go' });
  else {
    const bw = Math.floor((r.w - 6) / 2);
    button(c, r.x, r.y + r.h - 24, bw, 22, L(['Later', 'Senare']), close, { kind: 'night' });
    button(c, r.x + bw + 6, r.y + r.h - 24, bw, 22, L(['Take along', 'Ta med']), () => G.swapIn?.(id), { kind: 'go' });
    G.rects.recruitTake = { x: r.x + bw + 6, y: r.y + r.h - 24, w: bw, h: 22 };
  }
};
M.lost = (c) => {
  // p3: reträtten visar vem som är svagast och en kort väg: höj nivån, eller hämta olja när den inte räcker
  const weak = S.party.filter((id) => S.heroes[id] && S.heroes[id].lvl < MAX_LV).sort((p, q) => S.heroes[p].lvl - S.heroes[q].lvl || power(p) - power(q))[0];
  const part = weak && upSteps(S.heroes[weak].lvl) > stepNo(weak), cost = weak ? stepCost(weak) : 0, enough = weak && S.oil >= cost, fled = G.mdata?.fled;
  const vana = Math.round((G.mdata?.vana || 0) * 100), r = modal(c, 214, fled ? 150 : vana ? 240 : 214, L(['Retreat', 'Reträtt']), null, 'night');
  let y = r.y + 4;
  y += para(c, fled ? L(['The caravan slipped back to camp. The road starts over next time.', 'Karavanen smög tillbaka till lägret. Vägen börjar om nästa gång.']) : L(['The night was too strong this time. The caravan is back at camp, and nobody was hurt for real.', 'Natten var för stark den här gången. Karavanen är tillbaka i lägret, och ingen blev skadad på riktigt.']), r.x, y, r.w, { color: PAL.lykt1, align: 'c' }) * LINE + 6;
  if (vana) y += para(c, L(['The caravan knows this road better now: +{0}% strength here.', 'Karavanen känner vägen bättre nu: +{0} % styrka där.'], vana), r.x, y, r.w, { color: PAL.mossa, align: 'c' }) * LINE + 6;
  if (weak && !fled) {
    panel(c, r.x, y, r.w, 30, 'dark');
    A.heroFace(c, weak, r.x + 4, y + 7);
    text(c, fit(L(['{0} is the weakest (lv {1})', '{0} är svagast (nv {1})'], heroName(weak), S.heroes[weak].lvl), r.w - 30), r.x + 28, y + 5, { color: PAL.lykt1 });
    text(c, fit(enough ? part ? L(['Training costs {0} oil.', 'Träningen kostar {0} olja.'], fmtN(cost)) : L(['A level costs {0} oil.', 'En nivå kostar {0} olja.'], fmtN(cost)) : L(['You need {0} more oil.', 'Du behöver {0} olja till.'], fmtN(cost - S.oil)), r.w - 30), r.x + 28, y + 16, { color: PAL.natt0 });
    y += 36;
    if (enough) {
      button(c, r.x + 10, y, r.w - 20, 26, fit(part ? `${heroName(weak)} · ${L(['Train {0}/{1}', 'Träna {0}/{1}'], stepNo(weak), upSteps(S.heroes[weak].lvl))}` : L(['Raise {0} to level {1}', 'Höj {0} till nivå {1}'], heroName(weak), S.heroes[weak].lvl + 1), r.w - 30), () => G.upgrade?.(weak), { kind: 'moss' });
      G.rects.lostUp = { x: r.x + 10, y, w: r.w - 20, h: 26 };
    } else {
      const bw = Math.floor((r.w - 6) / 2), sk = !owns('startkaravan') ? 'startkaravan' : 'olja';
      button(c, r.x, y, bw, 26, fit(`${productName('olja')} ${priceText('olja')}`, bw - 6), () => doBuy('olja', 'retratt'), { kind: 'go' });
      if (sk !== 'olja') button(c, r.x + bw + 6, y, bw, 26, fit(`${productName(sk)} ${priceText(sk)}`, bw - 6), () => doBuy(sk, 'retratt'), { kind: 'gold' });
      else button(c, r.x + bw + 6, y, bw, 26, fit(L(['Walk a road', 'Vandra en väg']), bw - 6), () => { close(); G.go('map'); }, { kind: 'night', icon: 'road' });
      G.rects.lostOil = { x: r.x, y, w: bw, h: 26 };
    }
  }
  button(c, r.x + 20, r.y + r.h - 24, r.w - 40, 22, L(['To the camp', 'Till lägret']), () => { close(); G.go('camp'); }, { kind: 'go', icon: 'tent' });
};

// p3: «Inte tillräckligt med olja» får en väg vidare
M.needOil = (c) => {
  const d = G.mdata || {}, miss = Math.max(0, (d.need || 0) - S.oil);
  const r = modal(c, 206, 150, L(['More oil', 'Mer olja']), close, 'night');
  let y = r.y + 4;
  y += para(c, L(['You need {0} more oil. Collect the camp lantern, walk a road again, or buy a jar.', 'Du behöver {0} olja till. Samla lägrets lykta, vandra en väg igen, eller köp en kruka.'], fmtN(miss)), r.x, y, r.w, { color: PAL.lykt1, align: 'c' }) * LINE + 8;
  const bw = Math.floor((r.w - 6) / 2);
  button(c, r.x, r.y + r.h - 54, bw, 26, fit(L(['Walk a road', 'Vandra en väg']), bw - 6), () => { close(); G.go('map'); }, { kind: 'night', icon: 'road' });
  button(c, r.x + bw + 6, r.y + r.h - 54, bw, 26, fit(`${productName('olja')} ${priceText('olja')}`, bw - 6), async () => { if ((await doBuy('olja', d.from || 'olja_saknas')) === 'ok') close(); }, { kind: 'go' });
  button(c, r.x + 40, r.y + r.h - 24, r.w - 80, 22, 'OK', close, { kind: 'night' });
  G.rects.needOilBuy = { x: r.x + bw + 6, y: r.y + r.h - 54, w: bw, h: 26 };
};

// ---------- s5: lägret växer ----------
M.build = (c) => {
  const r = modal(c, 222, 262, L(['The camp grows', 'Lägret växer']), close, 'night');
  let y = r.y + 2;
  y += para(c, buildOpen() ? L(['Build with lantern oil. Each building has three levels and helps the whole caravan.', 'Bygg med lyktolja. Varje byggnad har tre nivåer och hjälper hela karavanen.']) : L(['Light {0} villages to start building.', 'Tänd {0} byar så kan du börja bygga.'], BUILD_LIT), r.x, y, r.w, { color: PAL.natt0, align: 'c' }) * LINE + 4;
  BUILD_ORDER.forEach((k) => {
    const b = BUILD[k], lv = buildLv(k), cost = buildCost(k), max = cost == null, can = buildOpen() && !max && S.oil >= cost;
    panel(c, r.x, y, r.w, 62, lv ? 'gold' : 'dark');
    const ink = lv ? PAL.natt5 : PAL.lykt1, ink2 = lv ? PAL.ink2 : PAL.natt0;
    const im = A.buildSpr(k, Math.max(1, lv)), sy = Math.max(0, Math.min(im.height - 56, 4)), sh = Math.min(im.height, 56);
    c.save(); if (!lv) c.globalAlpha = 0.45; c.drawImage(im, 0, sy, im.width, sh, r.x + 3 + Math.round((46 - im.width) / 2), y + 58 - sh, im.width, sh); c.restore();
    text(c, fit(L(b.n), r.w - 84), r.x + 53, y + 5, { color: ink });
    for (let i = 0; i < 3; i++) rect(c, r.x + r.w - 26 + i * 7, y + 7, 5, 4, i < lv ? PAL.mossa : lv ? PAL.pap3 : PAL.natt2);
    const pct = (n) => Math.round(n * b.per * 100);
    text(c, fit(lv ? L(b.eff, pct(lv)) + (max ? '' : `  → ${pct(lv + 1)} %`) : L(b.eff, pct(1)), r.w - 57), r.x + 53, y + 16, { color: ink2 });
    const bx = r.x + 53, bw = r.w - 58;
    if (max) text(c, L(['Fully built!', 'Färdigbyggd!']), bx + bw / 2, y + 40, { align: 'c', color: PAL.gras4 });
    else {
      button(c, bx, y + 30, bw, 26, fit(`${lv ? L(['Raise to level {0}', 'Höj till nivå {0}'], lv + 1) : L(['Build', 'Bygg'])} · ${fmtN(cost)} ${L(['oil', 'olja'])}`, bw - 8), () => {
        const n = doBuild(k); if (!n) return;
        play('levelup'); G.st8('bygg_' + k + '_' + n); G.buildFx = { k, t0: G.t };
        say1(L(['{0} is now level {1}!', '{0} har nu nivå {1}!'], L(b.n), n), 'info');
      }, { kind: can ? 'go' : 'dark', disabled: !can, onDisabled: () => { if (buildOpen()) G.over('needOil', { need: cost, from: 'bygg' }); else say1(L(['Light {0} villages to start building.', 'Tänd {0} byar så kan du börja bygga.'], BUILD_LIT), 'bad'); } });
      G.rects['build_' + k] = { x: bx, y: y + 30, w: bw, h: 26 };
    }
    y += 66;
  });
};

// ---------- s2: expeditioner ----------
M.exped = (c) => {
  const ids = ownedHeroes().filter((id) => !S.party.includes(id) || onExped(id));
  const r = modal(c, 222, Math.min(400, 116 + Math.max(1, ids.length) * 52), L(['Expeditions', 'Expeditioner']), close, 'night');
  let y = r.y + 2;
  y += para(c, L(['Companions who stay in camp can go out. 4 and 8 hours also bring back gear.', 'Följeslagare som stannar i lägret kan gå ut. 4 och 8 timmar ger också utrustning.']), r.x, y, r.w, { color: PAL.natt0, align: 'c' }) * LINE + 4;
  if (!ids.length) para(c, L(['Everyone is in the party. Companions you leave in camp can go on expeditions.', 'Alla är med i gruppen. Följeslagare du lämnar i lägret kan gå på expedition.']), r.x, y + 10, r.w, { color: PAL.lykt1, align: 'c' });
  const rowH = 52, off = scroll(c, 'exped', r.x - 2, y, r.w + 4, r.y + r.h - 28 - y, ids.length * rowH);
  ids.forEach((id, i) => {
    const yy = y + i * rowH - off, e = exped()[id], back = expedHome(id);
    panel(c, r.x, yy, r.w, rowH - 4, back ? 'gold' : 'dark');
    A.heroFace(c, id, r.x + 3, yy + 4);
    const ink = back ? PAL.natt5 : PAL.lykt1;
    text(c, fit(`${heroName(id)} · ${L(['Lv {0}', 'Nv {0}'], S.heroes[id].lvl)}`, r.w - 30), r.x + 25, yy + 4, { color: ink });
    if (e && back) {
      text(c, fit(L(['Back with {0} oil!', 'Hemma med {0} olja!'], fmtN(expedOil(id, e.h))) + (e.h >= 4 ? ' + ' + L(['gear', 'utrustning']) : ''), r.w - 30), r.x + 25, yy + 14, { color: PAL.ink2 });
      button(c, r.x + 6, yy + 24, r.w - 12, 22, L(['Collect', 'Hämta']), () => {
        const res = takeExped(id); if (!res) return;
        play('oil'); G.oilFly = { t0: G.t, n: res.oil }; G.st8('exped_hemma');
        say1(L(['+{0} lantern oil', '+{0} lyktolja'], fmtN(res.oil)) + (res.drop ? ' · ' + L(ITEM[res.drop].n) : ''));
      }, { kind: 'go', icon: 'oil' });
      G.rects['expTake_' + id] = { x: r.x + 6, y: yy + 24, w: r.w - 12, h: 22 };
    } else if (e) {
      text(c, fit(L(['Out for {0} h · back in {1}', 'Ute i {0} tim · hemma om {1}'], e.h, fmtTime(expedLeft(id))), r.w - 30), r.x + 25, yy + 14, { color: PAL.natt0 });
      const p = 1 - expedLeft(id) / (e.h * 3600e3);
      rect(c, r.x + 6, yy + 31, r.w - 12, 6, PAL.natt4); rect(c, r.x + 6, yy + 31, Math.round((r.w - 12) * p), 6, PAL.lykt2);
      const wx = r.x + 6 + Math.round((r.w - 20) * p);
      blit(c, A.miniSpr(id, Math.floor(G.t * 4) % 2), Math.min(r.x + r.w - 24, wx - 8), yy + 14);
    } else {
      text(c, fit(L(['Choose how long:', 'Välj hur länge:']), r.w - 30), r.x + 25, yy + 14, { color: PAL.natt0 });
      const bw = Math.floor((r.w - 12 - 8) / 3);
      EXPED.forEach((o, j) => {
        const bx = r.x + 6 + j * (bw + 4);
        button(c, bx, yy + 24, bw, 22, '', () => { if (sendExped(id, o.h)) { play('equip'); G.st8('exped_' + o.h + 'h'); say1(L(['{0} set out.', '{0} gav sig av.'], heroName(id))); } }, { kind: 'night' });
        text(c, `${o.h} ${L(['h', 'tim'])}`, bx + bw / 2, yy + 26, { align: 'c', color: PAL.lykt1 });
        text(c, `+${fmtN(expedOil(id, o.h))}`, bx + bw / 2, yy + 36, { align: 'c', color: PAL.lykt2 });
        G.rects[`expGo_${id}_${o.h}`] = { x: bx, y: yy + 24, w: bw, h: 22 };
      });
    }
  });
  endScroll(c);
  button(c, r.x + 40, r.y + r.h - 24, r.w - 80, 22, 'OK', close, { kind: 'go' });
};

// ---------- s6: Midvinterfesten ----------
M.fest = (c) => {
  const f = fest(), ks = Array.from({ length: S.lit + 1 }, (_, i) => i);
  const r = modal(c, 220, 380, L(['Midwinter Festival', 'Midvinterfesten']), close, 'night');
  let y = r.y + 2;
  y += para(c, L(['Until 6 January. Every road win gives a festival lantern, and the Midwinter road gives three. Hang {0} in the villages and the caravan gets a red lantern and 500 oil.', 'Till 6 januari. Varje seger på en väg ger en festlykta, och festvägen ger tre. Häng {0} i byarna så får karavanen en röd lykta och 500 olja.'], FEST.goal), r.x, y, r.w, { color: PAL.natt0, align: 'c' }) * LINE + 4;
  const cnt = fit(L(['{0} to hang · {1}/{2} hung', '{0} att hänga · {1}/{2} hängda'], f.lyktor, Math.min(f.hung.length, FEST.goal), FEST.goal), r.w - 12), cx0 = r.x + Math.round((r.w - textW(cnt) - 8) / 2);
  festLantern(c, cx0, y + 2);
  text(c, cnt, cx0 + 8, y + 2, { color: PAL.lykt1 });
  y += 14;
  if (f.red) { text(c, L(['The caravan carries the red lantern!', 'Karavanen bär den röda lyktan!']), r.x + r.w / 2, y, { align: 'c', color: PAL.lykt2 }); y += 12; }
  const open = festRoadOpen();
  button(c, r.x + 10, y, r.w - 20, 26, open ? L(['Midwinter road (+3)', 'Festvägen (+3)']) : L(['Midwinter road: again tomorrow', 'Festvägen: igen i morgon']), () => { close(); G.goFest?.(); }, { kind: 'red', icon: 'road', disabled: !open });
  G.rects.festRoad = { x: r.x + 10, y, w: r.w - 20, h: 26 };
  y += 32;
  const off = scroll(c, 'fest', r.x - 2, y, r.w + 4, r.y + r.h - 28 - y, ks.length * 26);
  ks.forEach((k, i) => {
    const yy = y + i * 26 - off, hung = f.hung.includes(k);
    panel(c, r.x, yy, r.w, 23, hung ? 'gold' : 'dark');
    if (hung) festLantern(c, r.x + 6, yy + 7);
    text(c, fit(vName(k), r.w - 90), r.x + 18, yy + 7, { color: hung ? PAL.natt5 : PAL.lykt1 });
    if (!hung) button(c, r.x + r.w - 62, yy + 2, 58, 19, L(['Hang', 'Häng']), () => { if (hangLantern(k)) { play('village_lit'); G.st8('fest_hangd'); if (fest().red && fest().hung.length === FEST.goal) say1(L(['The red lantern is yours! +500 oil', 'Den röda lyktan är din! +500 olja'])); } }, { kind: 'go', disabled: f.lyktor < 1, onDisabled: () => say1(L(['Win on a road or take the Midwinter road for more lanterns.', 'Vinn på en väg eller ta festvägen för fler lyktor.']), 'bad') });
    G.rects['hang_' + k] = { x: r.x + r.w - 62, y: yy + 2, w: 58, h: 19 };
  });
  endScroll(c);
  button(c, r.x + 40, r.y + r.h - 24, r.w - 80, 22, 'OK', close, { kind: 'go' });
};

// ---------- dagens gåva (sju kort) ----------
M.gift = (c) => {
  const r = modal(c, 220, 270, L(['Daily gift', 'Dagens gåva']), close, 'night');
  const ready = giftReady(), cur = giftDay(), cw = Math.floor((r.w - 12) / 4);
  GIFTS.forEach((g, i) => {
    const x = r.x + (i % 4) * (cw + 4), y = r.y + 4 + Math.floor(i / 4) * 52, done = ready ? i < cur : i <= cur, today = i === cur;
    panel(c, x, y, cw, 48, today ? 'gold' : done ? 'dark' : 'night');
    text(c, L(['Day {0}', 'Dag {0}'], i + 1), x + cw / 2, y + 3, { align: 'c', color: today ? PAL.natt5 : PAL.lykt1 });
    A.icon(c, g.rare ? (S.heroes[g.rare] ? 'chest' : 'star') : g.item ? 'sword' : g.potion ? 'potion' : 'oil', x + cw / 2 - 8, y + 14, done && !today ? { alpha: 0.4 } : {});
    text(c, g.rare && !S.heroes[g.rare] ? heroName(g.rare) : `+${g.oil}`, x + cw / 2, y + 34, { align: 'c', color: today ? PAL.ink2 : PAL.natt0 });
    if (done && !(today && ready)) A.icon(c, 'check', x + cw - 14, y + 30);
  });
  para(c, L(['One card a day, and missed days cost nothing. Card 7 brings Flicker, the rare Firefly Mage.', 'Ett kort om dagen, och missade dagar kostar inget. Kort 7 ger Flimmer, den sällsynta eldflugemagikern.']), r.x, r.y + 112, r.w, { color: PAL.natt0, align: 'c' });
  button(c, r.x + 20, r.y + r.h - 24, r.w - 40, 22, ready ? L(['Open', 'Öppna']) : L(['Come back tomorrow', 'Kom tillbaka i morgon']), () => {
    const g = takeGift(); if (!g) return;
    play('gift'); G.st8('gava_dag' + g.day);
    if (g.rare) { close(); G.show('recruit', { id: g.rare }); G.st8('sallsynt_' + g.rare); return; }
    say1(L(['+{0} oil', '+{0} olja'], g.oil) + (g.potion ? ' · ' + L(['+1 potion', '+1 dryck']) : '') + (g.item ? ' · ' + itemName(g.item) : ''));
  }, { kind: 'go', icon: 'gift', disabled: !ready, quiet: !ready });
  G.rects.giftOpen = { x: r.x + 20, y: r.y + r.h - 24, w: r.w - 40, h: 22 };
};

// ---------- dagens väg och veckans jätte ----------
M.daily = (c) => {
  const d = dailyRoad();
  const r = modal(c, 210, 236, L(['Daily road', 'Dagens väg']), close, 'night');
  howBild(c, r.x, r.y + 2, r.w, 62, 'sun');
  para(c, L(['A new road with random night creatures every day. Win all 3 battles for a bonus: 300 oil, a potion and maybe gear.', 'En ny väg med slumpade nattvarelser varje dag. Vinn alla 3 möten för en bonus: 300 olja, en dryck och kanske utrustning.']), r.x, r.y + 71, r.w, { color: PAL.lykt1, align: 'c' });
  text(c, d.done ? L(['Done today. A new road opens at midnight.', 'Klar i dag. En ny väg öppnar vid midnatt.']) : L(['Battle {0} of 3', 'Möte {0} av 3'], d.fight + 1), r.x + r.w / 2, r.y + r.h - 40, { align: 'c', color: d.done ? PAL.mossa : PAL.natt0 });
  button(c, r.x + 20, r.y + r.h - 24, r.w - 40, 22, d.fight ? L(['Go on', 'Fortsätt']) : L(['Go!', 'Gå!']), () => { close(); G.goDaily?.(); }, { kind: 'go', icon: 'road', disabled: !dailyOpen(), quiet: !dailyOpen() });
};
// ---------- s1: Lykttornet ----------
M.tower = (c) => {
  const t = tower(), next = t.floor + 1, ready = towerReady();
  const r = modal(c, 214, 300, L(['Lantern Tower', 'Lykttornet']), close, 'night');
  // tornet: våningar staplade uppåt, den klarade lyser och nästa blinkar
  const tw = 50, fh = 14, show = 6, base = Math.max(1, next - 3), tx = r.x + 8, ty = r.y + 20;
  scenruta(c, r.x, r.y + 2, tw + 16, show * fh + 24, 0);
  for (let i = 0; i < show; i++) {
    const fl = base + i, fy = ty + (show - 1 - i) * fh, done = fl <= t.floor, cur = fl === next, [a0, b0, c0, d0] = done ? [PAL.sten0, PAL.sten1, PAL.sten2, PAL.sten3] : [PAL.natt1, PAL.natt2, PAL.natt3, PAL.natt4];
    rect(c, tx, fy, tw, fh, PAL.kontur); rect(c, tx + 1, fy, tw - 2, fh - 1, b0); rect(c, tx + 1, fy, 3, fh - 1, a0); rect(c, tx + tw - 5, fy, 4, fh - 1, c0);
    rect(c, tx - 1, fy, tw + 2, 2, a0); rect(c, tx - 1, fy + 2, tw + 2, 1, d0);
    for (const [bx, by] of [[17, 5], [29, 9], [6, 11], [38, 11]]) rect(c, tx + bx, fy + by, 4, 1, c0);
    for (const wx of [tx + 6, tx + tw - 13]) { const on = done || (cur && Math.floor(G.t * 3) % 2); rect(c, wx, fy + 4, 7, 8, PAL.kontur); rect(c, wx + 1, fy + 5, 5, 7, on ? PAL.lykt3 : PAL.natt5); if (on) rect(c, wx + 2, fy + 6, 2, 4, PAL.lykt1); }
    text(c, String(fl), tx + tw / 2, fy + 4, { align: 'c', color: done ? PAL.natt5 : cur ? PAL.lykt1 : PAL.natt0 });
  }
  for (let i = 0; i < 12; i++) { const bw = Math.round(6 + (tw + 6 - 6) * (i / 11)); rect(c, tx + tw / 2 - bw / 2, ty - 12 + i, bw, 1, i === 11 ? PAL.rod3 : i % 4 === 3 ? PAL.rod2 : PAL.rod1); rect(c, tx + tw / 2 - bw / 2, ty - 12 + i, Math.max(1, bw * 0.3), 1, i % 4 === 3 ? PAL.rod1 : PAL.rod0); }
  const px = tx + tw + 16, pw = r.w - tw - 24;
  text(c, L(['Highest floor', 'Högsta våningen']), px, r.y + 6, { color: PAL.natt0 });
  text(c, String(t.floor), px, r.y + 17, { color: PAL.lykt1, scale: 2 });
  para(c, L(['A new floor every day you clear one. Every fifth floor has a boss and gear. Game Center counts the highest floor.', 'En ny våning varje dag du klarar en. Var femte våning har en boss och utrustning. Game Center räknar den högsta våningen.']), px, r.y + 40, pw, { color: PAL.natt0 });
  let y = ty + show * fh + 12;
  panel(c, r.x, y, r.w, 34, 'dark');
  text(c, fit(L(['Floor {0} · level {1}', 'Våning {0} · nivå {1}'], next, towerLevel(next)) + (next % 5 === 0 ? ' · ' + L(['boss!', 'boss!']) : ''), r.w - 10), r.x + 6, y + 5, { color: next % 5 === 0 ? PAL.rod0 : PAL.lykt1 });
  text(c, fit(L(['Reward: +{0} oil', 'Belöning: +{0} olja'], towerOil(next)) + (next % 5 === 0 ? ' + ' + L(['gear', 'utrustning']) : ''), r.w - 10), r.x + 6, y + 18, { color: PAL.natt0 });
  y += 40;
  button(c, r.x + 10, y, r.w - 20, 26, ready ? L(['Climb to floor {0}', 'Klättra till våning {0}'], next) : L(['The next floor opens tomorrow', 'Nästa våning öppnar i morgon']), () => { close(); G.goTower?.(); }, { kind: 'moss', icon: 'up', disabled: !ready });
  G.rects.towerGo = { x: r.x + 10, y, w: r.w - 20, h: 26 };
  if (gcAvailable()) button(c, r.x + 10, y + 30, r.w - 20, 22, L(['Leaderboard', 'Topplista']), async () => { const res = await gcShow(); if (res === 'login') say1(L(['Sign in to Game Center in Settings.', 'Logga in i Game Center under Inställningar.']), 'bad'); }, { kind: 'night', icon: 'trophy' });
  button(c, r.x + 40, r.y + r.h - 24, r.w - 80, 22, 'OK', close, { kind: 'go' });
};
M.giant = (c) => {
  const g = giantState();
  const r = modal(c, 210, 252, L(['The Night Giant', 'Nattjätten']), close, 'night');
  scenruta(c, r.x, r.y + 2, r.w, 88, 0, true); shadow(c, r.x + r.w / 2, r.y + 86, 30, 2);
  blit(c, A.foeSpr('giant', Math.floor(G.t * 1.6) % 2), r.x + r.w / 2 - 38, r.y + 8);
  para(c, L(['A giant shared by every caravan this week. Try once a day. Beat it for 800 oil. The leaderboard counts your longest run of wins without a loss.', 'En jätte som alla karavaner möter den här veckan. Försök en gång om dagen. Besegra den för 800 olja. Topplistan räknar din längsta svit av segrar utan förlust.']), r.x, r.y + 95, r.w, { color: PAL.lykt1, align: 'c' });
  text(c, L(['Best run: {0} wins', 'Bästa svit: {0} segrar'], S.stats.bestRow), r.x + r.w / 2, r.y + 163, { align: 'c', color: PAL.natt0 });
  button(c, r.x + 20, r.y + r.h - 24, r.w - 40, 22, g.done ? L(['Beaten this week!', 'Besegrad den här veckan!']) : giantOpen() ? L(['Challenge', 'Utmana']) : L(['Come back tomorrow', 'Kom tillbaka i morgon']), () => { close(); G.goGiant?.(); }, { kind: 'red', icon: 'giant', disabled: !giantOpen(), quiet: !giantOpen() });
};

// ---------- erbjudanden och belöningar ----------
const SHOP_ICON = { startkaravan: 'owl', lyktsmed: 'lantern', frostpaket: 'snow', allt: 'crown', olja: 'oil' };
M.offer = (c) => {
  const k = G.mdata.k;
  const r = modal(c, 214, 248, productName(k), close, 'gold');
  // u6: visa vad man får i stället för samma mening två gånger
  const fr = Math.floor(G.t * 2) % 2, mid = r.x + r.w / 2;
  let y = r.y + 2;
  scenruta(c, r.x, y, r.w, 78, k === 'frostpaket' ? 1 : 0);
  if (k === 'lyktsmed') {
    const cap = campCap(), capW = cap + CAMP.cap, rate = campRate();
    blit(c, A.campLantern(1, fr), mid - 68, y + 4);
    text(c, '→', mid - 18, y + 24, { color: PAL.lykt1, scale: 2 });
    blit(c, A.campLantern(1, fr), mid + 12, y + 4); blit(c, A.campLantern(1, 1 - fr), mid + 46, y + 4);
    text(c, fmtN(cap), mid - 53, y + 66, { align: 'c', color: PAL.lykt1, outline: PAL.natt5 });
    text(c, fmtN(capW), mid + 44, y + 66, { align: 'c', color: PAL.lykt2, outline: PAL.natt5 });
    y += 84;
    text(c, L(['The camp lantern is full!', 'Lägrets lykta är full!']), mid, y, { align: 'c', color: PAL.natt5 });
    y += 12;
    text(c, L(['{0} → {1} oil per hour', '{0} → {1} olja i timmen'], rate, rate * 2), mid, y, { align: 'c', color: PAL.ink2 });
  } else {
    if (k === 'startkaravan') {
      // gruppen i dag + Luna på den fjärde platsen
      const row = S.party.slice(0, 3), bw3 = Math.min(38, Math.floor((r.w - 56) / Math.max(1, row.length))), x0 = Math.round(mid - (row.length * bw3 + 52) / 2);
      row.forEach((pid, i) => { shadow(c, x0 + i * bw3 + 17, y + 71, 12, 2); A.heroAt(c, pid, A.heroIdle(G.t, i), x0 + i * bw3 + 17, y + 70, { glow: fr }); });
      const lx = x0 + row.length * bw3 + 10;
      text(c, '+', lx - 7, y + 48, { color: PAL.lykt1, outline: PAL.natt5 });
      rect(c, lx, y + 20, 42, 56, PAL.lykt2); rect(c, lx + 1, y + 21, 40, 54, PAL.lykt4); rect(c, lx + 2, y + 22, 38, 52, PAL.natt3);
      shadow(c, lx + 21, y + 71, 11, 2); A.heroAt(c, 'uggla', A.heroIdle(G.t, 3), lx + 19, y + 70, { glow: fr });
      text(c, L(['4th place', 'plats 4']), lx + 21, y + 7, { align: 'c', color: PAL.lykt2, outline: PAL.natt5 });
    } else {
      ['isbjorn', 'snohare'].forEach((id, i) => { const x = mid - 28 + i * 54; shadow(c, x, y + 71, 13, 2); A.heroAt(c, id, A.heroIdle(G.t, i), x, y + 70, { glow: fr }); });
    }
    y += 84;
    text(c, k === 'startkaravan' ? L(['Luna heals the whole party.', 'Luna läker hela gruppen.']) : L(['The Winter Warden waits ahead.', 'Vinterväktaren väntar längre fram.']), mid, y, { align: 'c', color: PAL.natt5 });
    y += 12;
  }
  y += 14;
  const rows = chipRows(shopChips(k), r.w);
  rows.forEach((row) => { const tw = row.reduce((t, ch) => t + ch.w + 3, -3); let x = mid - tw / 2; for (const ch of row) { chip(c, x, y, ch, true); x += ch.w + 3; } y += 21; });
  button(c, r.x + 10, r.y + r.h - 52, r.w - 20, 26, L(['Buy for {0}', 'Köp för {0}'], priceText(k)), async () => { const res = await doBuy(k, G.mdata.from || 'erbjudande'); if (res === 'ok') G.close(); }, { kind: 'go' });
  G.rects.offerBuy = { x: r.x + 10, y: r.y + r.h - 52, w: r.w - 20, h: 26 };
  button(c, r.x + 40, r.y + r.h - 24, r.w - 80, 22, L(['Not now', 'Inte nu']), close, { kind: 'night' });
};
M.reward = (c) => {
  const d = G.mdata;
  const r = modal(c, 200, 170, d.title, close, 'night');
  A.icon(c, d.icon || 'star', r.x + r.w / 2 - 8, r.y + 4);
  para(c, d.body, r.x, r.y + 26, r.w, { color: PAL.lykt1, align: 'c' });
  button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, L(['Hooray!', 'Hurra!']), close, { kind: 'go' });
};
M.notis = (c) => {
  const r = modal(c, 206, 190, L(['Notifications', 'Notiser']), null, 'night');
  A.icon(c, 'bell', r.x + r.w / 2 - 8, r.y + 4);
  para(c, L(['Want a note when the camp lantern is full, and when the daily road opens?', 'Vill du få en notis när lägrets lykta är full och när dagens väg öppnar?']), r.x, r.y + 26, r.w, { color: PAL.lykt1, align: 'c' });
  button(c, r.x + 10, r.y + r.h - 50, r.w - 20, 22, L(['Yes, tell me', 'Ja, säg till']), () => { askOnce(); close(); }, { kind: 'go' });
  button(c, r.x + 40, r.y + r.h - 24, r.w - 80, 20, L(['Not now', 'Inte nu']), () => { declineAsk(); close(); }, { kind: 'night' });
};

// ---------- Mer: inställningar ----------
M.more = (c) => {
  const r = modal(c, 214, 392, L(['More', 'Mer']), close, 'night');
  const rows = [
    [musicOn() ? L(['Music: on', 'Musik: på']) : L(['Music: off', 'Musik: av']), 'music', () => setMusic(!musicOn())],
    [soundOn() ? L(['Sounds: on', 'Ljud: på']) : L(['Sounds: off', 'Ljud: av']), 'sound', () => setSfx(!soundOn())],
    [notisOn() ? L(['Notifications: on', 'Notiser: på']) : L(['Notifications: off', 'Notiser: av']), 'bell', () => setNotis(!notisOn())],
    [`${L(['Language', 'Språk'])}: ${langName(LANG)}`, 'globe', () => G.over('lang')],
    [L(['How to play', 'Så spelar du']), 'book', () => { G.guideStep = 0; G.close(); G.show('how'); }],
    [L(['Achievements', 'Prestationer']), 'medal', () => { G.close(); G.show('ach'); }],
    [L(['Combo book {0}/{1}', 'Kombinationsboken {0}/{1}'], COMBOS.filter((x) => S.cbook?.[x.id]).length, COMBOS.length), 'star2', () => { G.close(); G.st8('kombobok'); G.show('cbook'); }],
    [L(['More games from 8bitcat', 'Fler spel från 8bitcat']), 'star', () => { G.close(); G.show('flerspel'); }],
    [L(['Restore purchases', 'Återställ köp']), 'bag', async () => { const n = await restore(); say1(n === 'web' ? L(['Purchases work in the app.', 'Köp fungerar i appen.']) : n === 'error' ? L(['Could not reach the App Store.', 'Kunde inte nå App Store.']) : L(['Purchases restored.', 'Köpen är återställda.'])); }],
    [L(['Rate Lanternfolk', 'Betygsätt Lanternfolk']), 'heart', () => openUrl(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`)],
    [L(['Privacy', 'Integritet']), 'lock', () => openUrl(WEB + 'privacy.html')],
  ];
  if (gcAvailable()) rows.splice(6, 0, ['Game Center', 'trophy', async () => { const res = await gcShow(); if (res === 'login') say1(L(['Sign in to Game Center in Settings.', 'Logga in i Game Center under Inställningar.']), 'bad'); }]);
  // u7: av och på syns på färgen – grönt när det är på, nattblått när det är av
  const onOff = [musicOn(), soundOn(), notisOn()];
  rows.forEach(([lab, ic, fn], i) => button(c, r.x, r.y + 2 + i * 27, r.w, 24, lab, fn, { kind: i < 3 ? (onOff[i] ? 'moss' : 'dark') : 'night', icon: ic }));
  text(c, `Lanternfolk ${VERSION}${G.appinfo ? ' · ' + G.appinfo : ''}`, r.x + r.w / 2, r.y + r.h - 8, { align: 'c', color: PAL.natt1 });
};
export function openUrl(u) { try { const B = window.Capacitor?.Plugins?.Browser; if (B?.open) B.open({ url: u }); else window.open(u, '_blank'); } catch { location.href = u; } }
M.lang = (c) => {
  const r = modal(c, 200, 26 + Math.ceil(LANGS.length / 2) * 25, L(['Language', 'Språk']), close, 'night');
  const cw = Math.floor((r.w - 4) / 2);
  LANGS.forEach(([id, name], i) => button(c, r.x + (i % 2) * (cw + 4), r.y + 2 + Math.floor(i / 2) * 25, cw, 21, name, () => { if (id !== LANG) setLang(id); else G.close(); }, { kind: id === LANG ? 'go' : 'night' }));
};
const HOW = [
  ['road', ['The night map', 'Nattkartan'], ['The sun no longer rises in Duskmere. Lead your caravan along the dashed road to the next dark village. Every road has 3 to 5 battles.', 'Solen går inte upp längre i Duskmere. Led karavanen längs den streckade vägen till nästa mörka by. Varje väg har 3 till 5 möten.']],
  ['sword', ['Three taps', 'Tre tryck'], ['In battle, tap a companion, then an ability, then a target. When everyone has acted, the night creatures strike back.', 'I striden trycker du på en följeslagare, sedan en förmåga och sist ett mål. När alla har gjort sitt slår nattvarelserna tillbaka.']],
  ['star', ['Combos', 'Kombinationer'], ['Mossa\u2019s Slime plus Sir Bristle\u2019s Spike Roll does double damage. The Lantern Beam is extra strong against shadows. Try Auto and 2× if you like.', 'Mossas Slem plus Sir Taggs Taggrulle gör dubbel skada. Lyktstrålen är extra stark mot skuggor. Prova Auto och 2× om du vill.']],
  ['village', ['Light the villages', 'Tänd byarna'], ['Win the last battle and the village lantern is lit. The village opens a shop, and some villages send a new companion.', 'Vinn sista mötet så tänds byns lykta. Byn öppnar en affär, och några byar skickar en ny följeslagare.']],
  ['tent', ['The camp', 'Lägret'], ['The camp lantern gathers oil even when you are away. Spend oil to raise levels. Each companion unlocks a five-step skill tree.', 'Lägrets lykta samlar olja även när du är borta. Använd oljan till att höja nivåer. Varje följeslagare låser upp ett färdighetsträd i fem steg.']],
  ['gift', ['Every day', 'Varje dag'], ['Open the daily gift, walk the daily road, and challenge the weekly Night Giant.', 'Öppna dagens gåva, vandra dagens väg och utmana veckans Nattjätte.']],
];
M.how = (c) => {
  const n = HOW.length, i = Math.max(0, Math.min(n - 1, G.guideStep | 0)), [ic, t, body] = HOW[i];
  const r = modal(c, 214, 272, L(t), close, 'night');
  howBild(c, r.x, r.y + 2, r.w, 66, ic);
  para(c, L(body), r.x, r.y + 76, r.w, { color: PAL.lykt1, align: 'c' });
  for (let k = 0; k < n; k++) rect(c, r.x + r.w / 2 - n * 5 + k * 10, r.y + r.h - 56, 6, 4, k === i ? PAL.lykt3 : PAL.natt2);
  button(c, r.x + 20, r.y + r.h - 50, r.w - 40, 20, L(['Show the guide again', 'Visa guiden igen']), () => { S.guide = 0; persist(); G.close(); G.go('map'); }, { kind: 'moss' });
  const bw = Math.floor((r.w - 8) / 2), by = r.y + r.h - 24;
  if (i > 0) button(c, r.x, by, bw, 22, L(['Back', 'Tillbaka']), () => { G.guideStep = i - 1; }, { kind: 'night' });
  button(c, r.x + bw + 8, by, bw, 22, i < n - 1 ? L(['Next', 'Nästa']) : L(['Done', 'Klar']), () => { if (i < n - 1) G.guideStep = i + 1; else G.close(); }, { kind: 'go' });
};
M.ach = (c) => {
  const r = modal(c, 220, 360, L(['Achievements', 'Prestationer']), close, 'night');
  text(c, L(['{0} of {1}', '{0} av {1}'], achCount(), ACHS.length), r.x + r.w / 2, r.y + 1, { align: 'c', color: PAL.natt0 });
  const off = scroll(c, 'ach', r.x - 2, r.y + 12, r.w + 4, r.h - 14, ACHS.length * 30);
  ACHS.forEach((a, i) => {
    const y = r.y + 14 + i * 30 - off, done = achDone(a.id);
    panel(c, r.x, y, r.w, 27, done ? 'gold' : 'dark');
    A.icon(c, done ? 'medal' : 'lock', r.x + 4, y + 5, done ? {} : { alpha: 0.5 });
    text(c, fit(L(a.n), r.w - 70), r.x + 24, y + 4, { color: done ? PAL.natt5 : PAL.lykt1 });
    text(c, fit(L(a.d), r.w - 30), r.x + 24, y + 15, { color: done ? PAL.ink2 : PAL.natt0 });
    text(c, `+${a.p * 10}`, r.x + r.w - 4, y + 4, { align: 'r', color: done ? PAL.ink2 : PAL.lykt2 });
  });
  endScroll(c);
};
// ---------- s3: kombinationsboken ----------
const ABN = (hero, id) => L(HEROES[hero].ab.find((a) => a.id === id).n);
const STN = { slime: ['is slimy', 'är slemmig'], sleep: ['is asleep', 'sover'], burn: ['is burning', 'brinner'], stun: ['is stunned', 'är yr'] };
M.cbook = (c) => {
  const r = modal(c, 222, 380, L(['Combo book', 'Kombinationsboken']), close, 'night');
  const found = COMBOS.filter((x) => S.cbook?.[x.id]).length;
  text(c, L(['{0} of {1} · +{2} oil for each new one', '{0} av {1} · +{2} olja för varje ny'], found, COMBOS.length, COMBO_OIL), r.x + r.w / 2, r.y + 1, { align: 'c', color: PAL.natt0 });
  const rowH = 58, off = scroll(c, 'cbook', r.x - 2, r.y + 12, r.w + 4, r.h - 14, COMBOS.length * rowH);
  COMBOS.forEach((cb, i) => {
    const y = r.y + 14 + i * rowH - off, done = !!S.cbook?.[cb.id], ink = done ? PAL.natt5 : PAL.lykt1, ink2 = done ? PAL.ink2 : PAL.natt0;
    panel(c, r.x, y, r.w, rowH - 4, done ? 'gold' : 'dark');
    const owned = (id) => !!S.heroes[id];
    const face = (id, fx) => { c.globalAlpha = owned(id) ? 1 : 0.35; A.heroFace(c, id, fx, y + 4); c.globalAlpha = 1; };
    const [byH, byA] = cb.by.split(':'); face(byH, r.x + 3); text(c, '+', r.x + 24, y + 10, { color: ink2 }); face(cb.hero, r.x + 30);
    text(c, fit(done ? L(cb.n) : '? ? ?', r.w - 60), r.x + 52, y + 4, { color: ink });
    if (done) text(c, `×${S.cbook[cb.id]}`, r.x + r.w - 4, y + 4, { align: 'r', color: ink2 });
    const how = L(['{0} ({1}), then {2} ({3}) on an enemy that {4}: ×2', '{0} ({1}), sedan {2} ({3}) på en fiende som {4}: ×2'], ABN(byH, byA), heroName(byH), ABN(cb.hero, cb.ab), heroName(cb.hero), L(STN[cb.st]));
    para(c, how, r.x + 52, y + 15, r.w - 56, { color: ink2 });
  });
  endScroll(c);
};
M.flerspel = (c) => {
  loadMore();
  const r = modal(c, 220, 340, L(['More games', 'Fler spel']), close, 'night');
  const list = moreGames();
  const off = scroll(c, 'flerspel', r.x - 2, r.y, r.w + 4, r.h, list.length * 30);
  list.forEach((g, i) => {
    const y = r.y + i * 30 - off;
    panel(c, r.x, y, r.w, 27, 'dark');
    const im = moreIcon(g);
    if (im) c.drawImage(im, r.x + 2, y + 2); else rect(c, r.x + 2, y + 2, 23, 23, PAL.natt2);
    text(c, fit(g.namn, r.w - 34), r.x + 30, y + 9, { color: PAL.lykt1 });
    hit(r.x, y, r.w, 27, () => openStore(g));
  });
  endScroll(c);
};

export function drawModal(c) { (M[G.modal] || (() => G.close()))(c); }

// ======================================================================= GUIDEN (grundregel 1c)
// Pekar ett steg på en knapp går guiden vidare först när spelaren trycker på just den. Resten är nedtonat.
// Guiden har sex moment (grundregel 1c: 3–6 steg), som prickarna i rutan visar: 1 Gå!, 2 Mossas slem på vargen,
// 3 Sir Taggs taggrulle och kombinationen, 4 lägrets lykta, 5 uppgradera, 6 tillbaka till kartan. Ett moment kan ha
// flera tryck i rad (följeslagare → förmåga → mål); indexen nedan är de som main.js och battle.js anropar tipStep med.
const MOMENT = 6;
const STEPS = [
  { del: 1, scr: 'map', rect: 'go', t: ['Tap Go! to lead the caravan toward Moss Glade.', 'Tryck på Gå! för att leda karavanen mot Mossgläntan.'] },
  { del: 2, scr: 'battle', rect: 'hero_groda', t: ['A Shadow Wolf! Tap Mossa, the frog witch.', 'En skuggvarg! Tryck på Mossa, grodhäxan.'] },
  { del: 2, scr: 'battle', rect: 'ab_slime', t: ['Tap Slime.', 'Tryck på Slem.'] },
  { del: 2, scr: 'battle', rect: 'foe_0', t: ['Now tap the wolf to make it slimy.', 'Tryck nu på vargen så blir den slemmig.'] },
  { del: 3, scr: 'battle', rect: 'hero_igel', t: ['Next: Sir Bristle. Tap him.', 'Nu Sir Tagg. Tryck på honom.'], wait: () => window.__sh?.B?.phase === 'pick' },
  { del: 3, scr: 'battle', rect: 'ab_roll', t: ['Tap Spike Roll: double damage on slimy enemies!', 'Tryck på Taggrulle: dubbel skada mot slemmiga fiender!'] },
  { del: 3, scr: 'battle', rect: 'foe_0', t: ['Tap the wolf!', 'Tryck på vargen!'] },
  { del: 3, scr: 'battle', explain: true, wait: () => { const B = window.__sh?.B; return !!B && !B.anim && (B.phase !== 'won' || B.t - B.endT > 0.6); }, t: ['Slime + spikes = double damage! Win every battle on the road and the village lantern is lit.', 'Slem + taggar = dubbel skada! Vinn alla möten på vägen så tänds byns lykta.'] },
  { del: 4, scr: 'map', rect: 'tab_camp', need: () => S.lit >= 1, t: ['Moss Glade shines! Now tap Camp.', 'Mossgläntan lyser! Tryck nu på Lägret.'] },
  { del: 4, scr: 'camp', rect: 'lantern', t: ['The camp lantern gathers oil, even while you are away. Tap it.', 'Lägrets lykta samlar olja, även när du är borta. Tryck på den.'] },
  { del: 5, scr: 'camp', rect: 'up_igel', t: ['Spend oil to raise Sir Bristle a level. Tap here.', 'Använd oljan till att höja Sir Tagg en nivå. Tryck här.'] },
  { del: 6, scr: 'camp', rect: 'tab_map', t: ['Well done! Tap Map and walk on toward the next village.', 'Bra jobbat! Tryck på Karta och gå vidare mot nästa by.'] },
];
export const GUIDE_DONE = STEPS.length;
export const guideOn = () => S.guide < GUIDE_DONE;
// main.js och battle.js anropar tipStep(n) när spelaren har gjort steg n
export function tipStep(n) { if (S.guide === n) { S.guide = n + 1; persist(); G.st8('guide_' + (n + 1)); if (S.guide === GUIDE_DONE) G.st8('intro_klar'); } }
export function drawTips(c) {
  G.tipShown = false;
  if (!guideOn()) return;
  const st = STEPS[S.guide];
  if (!st || G.screen !== st.scr || G.modal || (st.need && !st.need()) || (st.wait && !st.wait())) return;
  const r = st.rect ? G.rects[st.rect] : null;
  if (st.rect && !r) return;
  G.tipShown = true;
  // nedtoning runt den utpekade knappen
  const dim = 'rgba(10,14,32,0.66)';
  if (r) { rect(c, 0, 0, V.W, r.y - 2, dim); rect(c, 0, r.y + r.h + 2, V.W, V.H, dim); rect(c, 0, r.y - 2, r.x - 2, r.h + 4, dim); rect(c, r.x + r.w + 2, r.y - 2, V.W, r.h + 4, dim);
    const p = Math.floor(G.t * 4) % 2; rect(c, r.x - 3 - p, r.y - 3 - p, r.w + 6 + p * 2, 1, PAL.lykt1); rect(c, r.x - 3 - p, r.y + r.h + 2 + p, r.w + 6 + p * 2, 1, PAL.lykt1); rect(c, r.x - 3 - p, r.y - 3 - p, 1, r.h + 6 + p * 2, PAL.lykt1); rect(c, r.x + r.w + 2 + p, r.y - 3 - p, 1, r.h + 6 + p * 2, PAL.lykt1);
  } else rect(c, 0, 0, V.W, V.H, st.scr === 'battle' ? 'rgba(10,14,32,0.35)' : dim);
  // texten ovanför eller under
  const lines = wrap(L(st.t), V.cw - 40), bh = lines.length * LINE + 38, bw = V.cw - 24;
  const below = !r || r.y < V.H / 2;
  // m1: en förklaring i striden ligger ovanför scenen, så att den aldrig täcker figurerna
  const by = r ? (below ? Math.min(V.H - V.bot - bh - 8, r.y + r.h + 14) : Math.max(V.top + 4, r.y - bh - 14)) : st.scr === 'battle' ? V.top + 28 : V.H / 2 - bh / 2;
  const bx = V.cx + 12;
  panel(c, bx, by, bw, bh, 'gold');
  lines.forEach((l, i) => text(c, l, bx + bw / 2, by + 6 + i * LINE, { align: 'c', color: PAL.natt5 }));
  // sex prickar: vilket moment av sex spelaren är på
  for (let k = 1; k <= MOMENT; k++) { const px0 = bx + bw / 2 - MOMENT * 4 + (k - 1) * 8; rect(c, px0, by - 3, 6, 6, PAL.kontur); rect(c, px0 + 1, by - 2, 4, 4, k <= st.del ? PAL.lykt1 : PAL.natt2); }
  if (r) { const ax = Math.round(r.x + r.w / 2), bob = Math.round(Math.sin(G.t * 6) * 2); if (below) { for (let i = 0; i < 4; i++) rect(c, ax - i, r.y + r.h + 6 + i + bob, i * 2 + 1, 1, PAL.lykt1); } else { for (let i = 0; i < 4; i++) rect(c, ax - i, r.y - 6 - i + bob, i * 2 + 1, 1, PAL.lykt1); } }
  // u7: guidens knappar 24 punkter höga (var 15)
  const skip = { x: bx + bw - 76, y: by + bh - 28, w: 70, h: 24 };
  const rects = [skip];
  if (st.explain) { const nx = { x: bx + 6, y: by + bh - 28, w: 76, h: 24 }; button(c, nx.x, nx.y, nx.w, nx.h, L(['Next', 'Nästa']), () => tipStep(S.guide), { kind: 'go' }); rects.push(nx); G.rects.tipNext = nx; }
  button(c, skip.x, skip.y, skip.w, skip.h, L(['Skip guide', 'Hoppa över']), () => { S.guide = GUIDE_DONE; persist(); G.st8('guide_hoppad'); }, { kind: 'night' });
  G.rects.tipSkip = skip;
  if (r) rects.push(r);
  G.skydd.push({ x: bx, y: by - 3, w: bw, h: bh + 3 }); if (r) G.skydd.push(r);
  focusOnly(rects);
}
void iconButton; void meter; void ITEM; void PRODUCTS; void owns; void markOffer; void now; void collectCamp; void dailyOpen; void giantOpen; void power; void TREE_LV;
