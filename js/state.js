// Sparläget (lanternfolk.save) och köpen (lanternfolk.kop, för sig så att inget i spelet kan ta bort ett köp).
// Här bor reglerna utanför striden: följeslagarna (nivå, träd, utrustning), gruppen, kartan och vägen man går,
// lägrets lykta, dagens gåva med förlåtande svit, dagens väg, veckans jätte, erbjudandena och statistiken.
import { HEROES, HERO_ORDER, STARTERS, TREE_LV, MAX_LV, VILLAGES, LAST_VILLAGE, ITEM, ITEMS, itemCost, GIFTS, CAMP, PRODUCTS, NICK_A, NICK_B, fightsOn, villageLv, BAL, lightReward, BUILD, BUILD_COST, BUILD_LIT } from './data.js';

export { PRODUCTS };
const KEY = 'lanternfolk.save', KOP_KEY = 'lanternfolk.kop';
const MIN = 60e3, H = 60 * MIN, DAY = 24 * H;
const fresh = () => ({
  v: 1, oil: 40, potions: 2, heroes: {}, party: [], inv: [], lit: 0, road: null, camp: { t: 0 }, gift: { i: 0, last: '' },
  daily: { day: '', fight: 0, done: false }, giant: { week: '', done: false, tryDay: '' }, days: [], sessions: 0, lastSeen: 0,
  nick: '', seen: {}, offers: {}, guide: 0, news: '', ach: [], stats: { wins: 0, losses: 0, row: 0, bestRow: 0, combos: 0, giants: 0, giftRow: 0 },
  t0: Date.now(), bal: 1,
});
function read() {
  try { const l = JSON.parse(localStorage.getItem(KEY) || 'null'), s = { ...fresh(), ...(l || {}) }; if (l && !l.bal) s.bal = 0;   /* sparad före balansen: behåller sina vägar */ s.stats = { ...fresh().stats, ...s.stats }; return s; }
  catch { return fresh(); }
}
export const S = read();
BAL.ny = S.bal === 1;
export const isNew = !localStorage.getItem(KEY);
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* ingen lagring */ } }
export const pending = [];     // nyheter till main.js (prestationer m.m.)

// ---------- tid och dagar (?dag=ÅÅÅÅ-MM-DD i proven, skip() spolar fram) ----------
const pad = (n) => String(n).padStart(2, '0');
export const dateStr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
let fake = null, skew = 0;
try { const q = new URLSearchParams(location.search).get('dag'); if (/^\d{4}-\d\d-\d\d$/.test(q || '')) fake = q; } catch { /* ok */ }
export const now = () => Date.now() + skew;
export const skip = (ms) => { skew += ms; };
export const setFakeDay = (d) => { fake = d; };
export const today = () => fake || dateStr(new Date(now()));
export const addDays = (date, n) => { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + n); return dateStr(d); };
export const dayNum = (date) => Math.round(new Date(date + 'T12:00:00').getTime() / 864e5);
export function weekOf(date) { const d = new Date(date + 'T12:00:00'); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day + 3); const w1 = new Date(d.getFullYear(), 0, 4); return `${d.getFullYear()}-W${pad(1 + Math.round(((d - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7))}`; }
export function markDay() { const t = today(); if (!S.days.includes(t)) { S.days.push(t); if (S.days.length > 400) S.days.shift(); persist(); } }
export function markSession() { const n = now(); if (n - (S.lastSeen || 0) > 20 * MIN) { S.sessions++; newPass(); } S.lastSeen = n; persist(); }
export function touch() { S.lastSeen = now(); }
export const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------- köpen ----------
function readKop() { try { const k = JSON.parse(localStorage.getItem(KOP_KEY) || '{}'); return { own: k.own || {}, tx: k.tx || [] }; } catch { return { own: {}, tx: [] }; } }
export const kop = readKop();
export function persistKop() { try { localStorage.setItem(KOP_KEY, JSON.stringify(kop)); } catch { /* ok */ } }
export const owns = (k) => !!kop.own[k] || (k !== 'allt' && k !== 'olja' && !!kop.own.allt);
// p6: vagnen som karavanen använder ('bas' är gratis)
export const wagon = () => (S.look && S.look !== 'bas' && kop.own[S.look] ? S.look : 'bas');
export const ownsWagon = (k) => k === 'bas' || !!kop.own[k];
export function useWagon(k) { if (!ownsWagon(k)) return false; S.look = k; persist(); return true; }
export function grantProduct(k) {
  const p = PRODUCTS[k];
  if (!p) return false;
  if (p.once && kop.own[k]) return false;
  if (p.once) kop.own[k] = true;
  if (k === 'olja') S.oil += 1500;
  if (k === 'sack') S.oil += 5000;
  if (k === 'tunna') S.oil += 12000;
  if (p.look) S.look = k;   // p6: den nya vagnen används direkt
  if (k === 'startkaravan' || k === 'allt') { if (!kop.own.startkaravan || k === 'startkaravan') S.oil += 2000; addHero('uggla'); }
  if (k === 'frostpaket' || k === 'allt') { addHero('isbjorn'); addHero('snohare'); for (const id of ['fw', 'fc', 'fx']) if (!S.inv.includes(id) && !Object.values(S.heroes).some((h) => h.w === id || h.c === id)) S.inv.push(id); }
  if (k === 'allt') { addHero('flimmer'); S.oil += 10000; }
  fillParty();
  persist(); persistKop();
  return true;
}
// erbjudandena (konceptets betalplan) visas en gång var och ligger överst i butiken i 72 h. Priset är alltid detsamma, så
// det finns ingen nedräkning: startkaravanen efter andra tända byn, smedens förråd första gången
// lägret är fullt, frostpaketet före Frostdalens boss (vägen till Vinterborgen)
export const offerLeft = (k) => (S.offers[k] ? Math.max(0, S.offers[k] + 72 * H - now()) : 0);
export function offerDue() {
  if (offerShown) return null;   // högst en säljruta per spelpass
  if (!owns('startkaravan') && S.lit >= 2 && !S.offers.startkaravan) return 'startkaravan';
  if (!owns('lyktsmed') && S.seen.campFull && !S.offers.lyktsmed) return 'lyktsmed';
  if (!owns('frostpaket') && S.lit >= 9 && !S.offers.frostpaket) return 'frostpaket';   // före Vinterborgen (by 10)
  return null;
}
let offerShown = false;
export const newPass = () => { offerShown = false; };
export function markOffer(k) { offerShown = true; S.offers[k] = now(); persist(); }

// ---------- följeslagare ----------
export function addHero(id) {
  if (!HEROES[id]) return false;
  if (S.heroes[id]) return false;
  S.heroes[id] = { lvl: Math.max(1, Math.min(avgLevel(), 12)), w: '', c: '', got: now() };
  persist();
  return true;
}
export const hasHero = (id) => !!S.heroes[id];
export const ownedHeroes = () => HERO_ORDER.filter((id) => S.heroes[id]);
export function avgLevel() { const l = Object.values(S.heroes).map((h) => h.lvl); return l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : 1; }
export const partySize = () => (owns('startkaravan') ? 4 : 3);
export function fillParty() {
  S.party = S.party.filter((id) => S.heroes[id]);
  for (const id of ownedHeroes()) { if (S.party.length >= partySize()) break; if (!S.party.includes(id)) S.party.push(id); }
}
export function setParty(id) {    // byt in/ut i gruppen
  if (!S.heroes[id]) return false;
  const i = S.party.indexOf(id);
  if (i >= 0) { if (S.party.length <= 1) return false; S.party.splice(i, 1); }
  else { if (S.party.length >= partySize() || onExped(id)) return false; S.party.push(id); }
  persist(); return true;
}
export const treeSteps = (id) => TREE_LV.filter((l) => (S.heroes[id]?.lvl || 0) >= l).length;
export const has = (id, step) => treeSteps(id) >= step;    // steg 1–5
// stats för en följeslagare med nivå, träd och utrustning
export function stat(id, lvl) {
  const H0 = HEROES[id], h = S.heroes[id] || { lvl: 1 };
  const L0 = (lvl ?? h.lvl) - 1 + (lvl == null ? (h.p || 0) / upSteps(h.lvl) : 0);   // b2: varje träning ger sin del av nivån direkt
  let hp = H0.hp * (1 + 0.09 * L0), atk = H0.atk * (1 + 0.08 * L0), def = H0.def + Math.floor(L0 / 4), spd = H0.spd;
  if (has(id, 1)) hp *= 1.15;
  if (has(id, 5)) { if (H0.tag === 'tank') def += id === 'isbjorn' ? 8 : 6; else if (id === 'uggla') spd += 5; else if (id !== 'rav' && id !== 'ekorre') atk *= id === 'groda' ? 1.25 : 1.2; }
  const w = ITEM[h.w], c = ITEM[h.c];
  if (w) atk += w.p;
  if (c) hp += c.p;
  if (h.w === 'fw' && h.c && ITEM[h.c]?.set) { atk += 4; hp += 20; }     // Snöstjärnan: två delar ger lite extra
  atk *= 1 + buildBonus('smedja'); hp *= 1 + buildBonus('kok');    // s5: lägrets byggnader
  return { hp: Math.round(hp), atk: Math.round(atk), def, spd };
}
export const power = (id) => { const s = stat(id); return Math.round(s.hp / 4 + s.atk * 2 + s.def * 2); };
export const upCost = (lvl) => Math.round(25 * Math.pow(lvl, 1.6));
// b2: från nivå 6 köps en nivå i flera träningar. Summan är exakt samma som hela nivån kostade förut.
export const upSteps = (lvl) => (lvl < 6 ? 1 : lvl < 12 ? 2 : lvl < 18 ? 3 : lvl < 26 ? 4 : 5);
export const stepNo = (id) => (S.heroes[id]?.p || 0) + 1;
export const stepCost = (id) => { const h = S.heroes[id], c = upCost(h.lvl), n = upSteps(h.lvl), p = h.p || 0; return Math.floor(c * (p + 1) / n) - Math.floor(c * p / n); };
export function upgrade(id) {
  const h = S.heroes[id];
  if (!h || h.lvl >= MAX_LV) return false;
  const c = stepCost(id), n = upSteps(h.lvl);
  if (S.oil < c) return false;
  const before = treeSteps(id);
  S.oil -= c;
  if ((h.p || 0) + 1 < n) { h.p = (h.p || 0) + 1; persist(); return { lvl: h.lvl, part: h.p, of: n, cost: c, newStep: 0 }; }
  h.lvl++; h.p = 0;
  persist();
  return { lvl: h.lvl, cost: c, newStep: treeSteps(id) > before ? treeSteps(id) : 0 };
}
export const canUpgradeAny = () => S.party.some((id) => S.heroes[id] && S.heroes[id].lvl < MAX_LV && S.oil >= stepCost(id));

// ---------- utrustning ----------
export function equip(id, itemId) {
  const h = S.heroes[id], it = ITEM[itemId];
  if (!h || !it) return false;
  const i = S.inv.indexOf(itemId); if (i < 0) return false;
  S.inv.splice(i, 1);
  const slot = it.s === 'w' ? 'w' : 'c';
  if (h[slot]) S.inv.push(h[slot]);
  h[slot] = itemId; persist(); return true;
}
export function unequip(id, slot) { const h = S.heroes[id]; if (!h?.[slot]) return false; S.inv.push(h[slot]); h[slot] = ''; persist(); return true; }
export function buyItem(itemId) { const it = ITEM[itemId], c = itemCost(it); if (!it || S.oil < c) return false; S.oil -= c; S.inv.push(itemId); persist(); return true; }
// bästa föremålet för en följeslagare i en plats (för «Bäst»-knappen)
export function bestFor(slot) { return S.inv.map((x) => ITEM[x]).filter((it) => it && (it.s === 'w' ? 'w' : 'c') === slot).sort((a, b) => b.p - a.p)[0]?.id || null; }
export function autoEquip(id) {
  let n = 0; const h = S.heroes[id];
  for (const slot of ['w', 'c']) { const b = bestFor(slot); if (b && (!h[slot] || ITEM[b].p > ITEM[h[slot]].p)) { equip(id, b); n++; } }
  return n;
}
export const randomDrop = (k, r = Math.random) => { const t = Math.min(5, Math.floor(k / 2)); const list = ITEMS.filter((i) => !i.set && i.tier <= t && i.tier >= t - 1); return list[Math.floor(r() * list.length)]?.id; };

// ---------- kartan och vägen ----------
export const villageLit = (k) => k <= S.lit;
export const nextVillage = () => Math.min(LAST_VILLAGE, S.lit + 1);
export const allLit = () => S.lit >= LAST_VILLAGE;
export const regionOf = (k) => VILLAGES[k].r;
export const curRegion = () => VILLAGES[Math.max(1, S.lit)].r;   // s4: regionen där karavanen är
// vägen som pågår: { k, fight, hp: { id: hp } , replay } – hp följer med mellan mötena, och full läkning i varje by
export function startRoad(k, replay = false) {
  S.road = { k, fight: 0, hp: {}, replay, oil: 0, drops: [] };
  persist(); return S.road;
}
export function roadFights(k) { return fightsOn(k); }
export function leaveRoad() { S.road = null; persist(); }
// strid vunnen på vägen: → { done, reward }
export function roadWin(hpLeft, oil, drop) {
  const r = S.road; if (!r) return null;
  r.fight++; r.hp = hpLeft; r.oil += oil; if (drop) r.drops.push(drop);
  S.oil += oil; if (drop) S.inv.push(drop);
  const done = r.fight >= roadFights(r.k);
  let lit = false, recruit = null, light = 0;
  if (done) {
    if (!r.replay && r.k > S.lit) {
      S.lit = r.k; lit = true; light = lightReward(r.k); S.oil += light;
      recruit = Object.keys(HEROES).find((id) => HEROES[id].recruit === r.k && !S.heroes[id]) || null;
      if (recruit) { addHero(recruit); fillParty(); }
    }
    S.road = null;
  }
  persist();
  return { done, lit, light, recruit, k: r.k };
}
// b3: varje förlust på vägen till nästa by gör gruppen lite starkare just där (4 %, högst 60 %), så att ingen by blir en mur. Flykt räknas inte.
export const VANA = { per: 0.04, max: 15 };
export const roadVana = (k) => (S.van?.k === k ? Math.min(VANA.max, S.van.n) * VANA.per : 0);
export function roadLose(fled = false) { const r = S.road; if (r && !r.replay && !fled) S.van = { k: r.k, n: S.van?.k === r.k ? S.van.n + 1 : 1 }; S.road = null; persist(); }

// ---------- lägrets lykta ----------
export const campRate = () => (CAMP.rate + CAMP.perVillage * S.lit) * (owns('lyktsmed') ? 2 : 1);
export const campCap = () => CAMP.cap * (owns('lyktsmed') ? 2 : 1) + S.lit * 40;
export function campOil() {
  if (!S.camp.t) { S.camp.t = now(); persist(); }
  return Math.min(campCap(), Math.floor((now() - S.camp.t) / H * campRate()));
}
export const campFull = () => campOil() >= campCap();
export const campFullAt = () => (S.camp.t || now()) + campCap() / campRate() * H;
export function collectCamp() {
  const n = campOil();
  if (n <= 0) return 0;
  // resten (bråkdelar) sparas inte: lyktan börjar om från noll
  S.oil += n; S.camp.t = now(); persist();
  return n;
}

// ---------- dagens gåva (sju kort, missade dagar flyttar inget) ----------
export const giftReady = () => S.gift.last !== today();
export function takeGift() {
  if (!giftReady()) return null;
  const t = today();
  const gap = S.gift.last ? dayNum(t) - dayNum(S.gift.last) : 1;
  if (gap > 2) S.stats.giftRow = 0;   // korten ligger kvar: en missad dag kostar inget
  const day = S.gift.i % 7, g = { ...GIFTS[day] };
  S.stats.giftRow = gap > 2 ? 1 : (S.stats.giftRow | 0) + 1;
  S.gift.i++; S.gift.last = t;
  const out = { day: day + 1, oil: g.oil || 0, potion: g.potion || 0, item: null, rare: null };
  S.oil += out.oil; S.potions += out.potion;
  if (g.item) { out.item = randomDrop(Math.max(1, S.lit)); if (out.item) S.inv.push(out.item); }
  if (g.rare && !S.heroes[g.rare]) { addHero(g.rare); fillParty(); out.rare = g.rare; }
  else if (g.rare) { out.oil += 300; S.oil += 300; }
  persist();
  return out;
}
export const giftDay = () => (giftReady() ? S.gift.i % 7 : (S.gift.i - 1) % 7);

// ---------- dagens väg (slumpade möten med bonus, en gång om dagen) ----------
export function dailyRoad() {
  const t = today();
  if (S.daily.day !== t) { S.daily = { day: t, fight: 0, done: false }; persist(); }
  return S.daily;
}
export const dailyOpen = () => S.lit >= 1 && !dailyRoad().done;
export const dailyLevel = () => Math.max(1, villageLv(Math.max(1, S.lit)) + 1);
export function dailyWin() { const d = dailyRoad(); d.fight++; if (d.fight >= 3) d.done = true; persist(); return d.done; }

// ---------- veckans jätte (en gång om dagen att försöka, belöning en gång i veckan) ----------
export function giantState() {
  const w = weekOf(today());
  if (S.giant.week !== w) { S.giant = { week: w, done: false, tryDay: '' }; persist(); }
  return S.giant;
}
export const giantOpen = () => S.lit >= 2 && !giantState().done && giantState().tryDay !== today();
export const giantLevel = () => Math.max(4, villageLv(Math.max(1, S.lit)) + 2);
export function giantTry() { giantState().tryDay = today(); persist(); }
export function giantWin() { const g = giantState(); g.done = true; S.stats.giants++; S.oil += 800; persist(); }

// ---------- statistik ----------
export function countWin(combos = 0) { S.stats.wins++; S.stats.row++; S.stats.bestRow = Math.max(S.stats.bestRow, S.stats.row); S.stats.combos += combos; persist(); }
export function countLoss() { S.stats.losses++; S.stats.row = 0; persist(); }

// ---------- namn och start ----------
export function nick() {
  if (!S.nick) { const r = rng(Date.now() & 0xffff); S.nick = NICK_A[Math.floor(r() * NICK_A.length)] + ' ' + NICK_B[Math.floor(r() * NICK_B.length)]; persist(); }
  return S.nick;
}
export function ensureStart() {
  if (!Object.keys(S.heroes).length) { for (const id of STARTERS) S.heroes[id] = { lvl: 1, w: '', c: '', got: now() }; S.inv = ['w0']; S.camp.t = now(); }
  fillParty();
  persist();
}
export const usePotion = () => { if (S.potions <= 0) return false; S.potions--; persist(); return true; };
export { MIN, H, DAY, ITEMS, itemCost };

// ---------- s6: Midvinterfesten 20 dec–6 jan: festlyktor från vägarna och festvägen, häng dem i byarna ----------
export const FEST = { from: '2026-12-20', to: '2027-01-06', goal: 5 };
export const festOn = () => { const t = today(); return t >= FEST.from && t <= FEST.to; };
export function fest() { if (!S.fest) S.fest = { lyktor: 0, hung: [], day: '', red: false }; return S.fest; }
export const festRoadOpen = () => festOn() && fest().day !== today() && S.lit >= 1;
export function hangLantern(k) {
  const f = fest();
  if (f.lyktor < 1 || f.hung.includes(k) || k < 0 || k > S.lit) return false;
  f.lyktor--; f.hung.push(k);
  if (f.hung.length >= FEST.goal && !f.red) { f.red = true; S.oil += 500; }
  persist(); return true;
}

// ---------- s2: expeditioner för följeslagare som stannar i lägret ----------
export const EXPED = [{ h: 1, mul: 1 }, { h: 4, mul: 3.4 }, { h: 8, mul: 6 }];
export function exped() { if (!S.exped) S.exped = {}; return S.exped; }
export const onExped = (id) => !!exped()[id];
export const expedLeft = (id) => { const e = exped()[id]; return e ? Math.max(0, e.t0 + e.h * H - now()) : 0; };
export const expedHome = (id) => onExped(id) && expedLeft(id) <= 0;
export const anyExpedHome = () => Object.keys(exped()).some(expedHome);
export const expedOil = (id, h) => Math.round((40 + 8 * (S.heroes[id]?.lvl || 1)) * (EXPED.find((e) => e.h === h)?.mul || 1));
export const canExped = (id) => !!S.heroes[id] && !S.party.includes(id) && !onExped(id);
export function sendExped(id, h) { if (!canExped(id)) return false; exped()[id] = { t0: now(), h }; persist(); return true; }
export function takeExped(id) {
  if (!expedHome(id)) return null;
  const e = exped()[id]; delete S.exped[id];
  const oil = expedOil(id, e.h); S.oil += oil;
  const drop = e.h >= 4 ? randomDrop(Math.max(1, S.lit) + (e.h >= 8 ? 1 : 0)) : null;
  if (drop) S.inv.push(drop);
  persist(); return { oil, drop, h: e.h };
}

// ---------- s5: lägret växer ----------
export const buildLv = (k) => S.build?.[k] || 0;
export const buildBonus = (k) => buildLv(k) * BUILD[k].per;
// oljan för en vunnen strid (utkikstornet ger mer). Balansen: 8 per by i stället för 7, så att spelandet väger mer än bortavaron
export const fightOil = (k, n) => Math.round((14 + 8 * k) * (1 + n * 0.15) * (1 + buildBonus('torn')));
export const buildOpen = () => S.lit >= BUILD_LIT;
export const buildCost = (k) => BUILD_COST[buildLv(k)] ?? null;
export const canBuildAny = () => buildOpen() && Object.keys(BUILD).some((k) => buildCost(k) != null && S.oil >= buildCost(k));
export function doBuild(k) {
  const c = buildCost(k); if (!buildOpen() || c == null || S.oil < c) return false;
  if (!S.build) S.build = {};
  S.oil -= c; S.build[k] = buildLv(k) + 1; persist(); return S.build[k];
}

// ---------- s1: Lykttornet – en ny våning varje dag man klarar en ----------
export const TOWER_LIT = 3;
export function tower() { if (!S.tower) S.tower = { floor: 0, day: '' }; return S.tower; }
export const towerOpen = () => S.lit >= TOWER_LIT;
export const towerReady = () => towerOpen() && tower().day !== today();
export const towerLevel = (f) => 4 + f;
export const towerOil = (f) => 80 + 40 * f;
export function towerWin() { const t = tower(); t.floor++; t.day = today(); persist(); return t.floor; }
