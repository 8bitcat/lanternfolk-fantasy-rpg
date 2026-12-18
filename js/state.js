// Sparläget (lanternfolk.save) och köpen (lanternfolk.kop, för sig så att inget i spelet kan ta bort ett köp).
// Här bor spelets regler: hjältarna, uppdragstavlan, grupperna på riktiga timers, chansen, bytet och berättelsen,
// rykte och områden, uppgraderingar, rekryter, marknaden, veckouppdraget, sviten och dagens gåva.
import { CLASSES, CLS_ORDER, REGIONS, QUESTS, CHAINS, ITEMS, ITEM, STORIES, NAMES, STARTERS, GIFTS, UPGRADES, NICK_A, NICK_B, FROST, CURIOS, CURIO_REWARD, BANNERS, PETS, DAILY, DAILY_GOLD, DAILY_BONUS, FEST, FESTS, PASS, TRAIT_ORDER, BEASTS } from './data.js';

const KEY = 'lanternfolk.save', KOP_KEY = 'lanternfolk.kop';
const MIN = 60e3, H = 60 * MIN, DAY = 24 * H;
const fresh = () => ({
  v: 1, gold: 60, rep: 0, potions: 1, horses: 0, heroes: [], nextId: 1, inv: [], board: { day: '', notes: [], refill: [] },
  parties: [], log: [], trophies: [], up: { board: 0, stable: 0, yard: 0, infirmary: 0, barracks: 0 },
  recruits: { day: '', list: [] }, market: { day: '', list: [] }, chain: { week: '', part: 0 },
  gift: { i: 0, last: '' }, streak: { n: 0, last: '', best: 0, freeze: '' }, days: [], sessions: 0, lastSeen: 0,
  nick: '', seen: {}, offer: 0, offers: {}, hardWin: false, stats: { quests: 0, great: 0, fails: 0, frost: 0, dailyAll: 0, today: { d: '', n: 0 } },
  guests: { day: '', used: [] }, lend: 0, t0: Date.now(), qn: 0, regSeen: 1,
  // 1.1
  curios: {}, cos: { banner: 'teal', pet: '' }, daily: { day: '', list: [], prog: {}, done: [], bonus: false }, fest: { n: 0, day: '', gift: '' }, ach: [], news: '',
  // 1.1.3
  exp: { day: '' }, beast: { week: '', dmg: 0, done: false },
  // 1.2
  festDone: {}, passBank: 0,
});
function read() {
  try { const s = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; s.up = { ...fresh().up, ...s.up }; s.stats = { ...fresh().stats, ...s.stats }; return s; }
  catch { return fresh(); }
}
export const S = read();
export const isNew = !localStorage.getItem(KEY);
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* ingen lagring */ } }

// ---------- tid och dagar (?dag=ÅÅÅÅ-MM-DD och ?fart= i proven) ----------
const pad = (n) => String(n).padStart(2, '0');
export const dateStr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
let fake = null, skew = 0;
try { const q = new URLSearchParams(location.search).get('dag'); if (/^\d{4}-\d\d-\d\d$/.test(q || '')) fake = q; } catch { /* ok */ }
export const now = () => Date.now() + skew;
export const skip = (ms) => { skew += ms; };            // proven: spola fram tiden
export const today = () => fake || dateStr(new Date(now()));
export const addDays = (date, n) => { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + n); return dateStr(d); };
const dayNum = (date) => Math.round(new Date(date + 'T12:00:00').getTime() / 864e5);
export function weekOf(date) { const d = new Date(date + 'T12:00:00'); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day + 3); const w1 = new Date(d.getFullYear(), 0, 4); return `${d.getFullYear()}-W${pad(1 + Math.round(((d - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7))}`; }
export function markDay() { const t = today(); if (!S.days.includes(t)) { S.days.push(t); if (S.days.length > 400) S.days.shift(); persist(); } }
export function markSession() { const n = now(); if (n - (S.lastSeen || 0) > 20 * MIN) S.sessions++; S.lastSeen = n; persist(); }
export function touch() { S.lastSeen = now(); }

// slumptal ur ett frö (samma tavla för samma dag)
const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];

// ---------- köpen ----------
export const PRODUCTS = {
  guldnyckel: { once: true, usd: '$19.99', icon: 'crown' },
  askkarta: { once: true, usd: '$9.99', icon: 'map' },
  bord3: { once: true, usd: '$4.99', icon: 'friends' },
  startgille: { once: true, usd: '$1.99', icon: 'bow' },
  hastar: { once: false, usd: '$0.99', icon: 'horse' },
  // 1.1 (nya köp för utbyggnaden; de gamla har samma pris som förut)
  frostkarta: { once: true, usd: '$4.99', icon: 'snow', nytt: true },
  lyktpaket: { once: true, usd: '$1.99', icon: 'lantern', nytt: true, fest: 'lyktfest-2026' },
  // 1.2: sällsynt hjälte (p5), festpasset (p7, ett per fest) och Vårpaketet (s8)
  hjalte3: { once: true, usd: '$2.99', icon: 'star2', nytt: true },
  festpass: { once: false, usd: '$2.99', icon: 'medal', nytt: true, pass: true },
  varpaket: { once: true, usd: '$1.99', icon: 'blossom', nytt: true, fest: 'varfest-2027' },
};
export const ORDER = ['guldnyckel', 'frostkarta', 'bord3', 'festpass', 'hjalte3', 'askkarta', 'varpaket', 'lyktpaket', 'startgille', 'hastar'];
// paketen syns alltid (granskaren ska hitta dem). Festpasset syns medan en fest pågår och passet inte är köpt, och
// mellan festerna som «till nästa fest» (köpt då sparas det i passBank och gäller när nästa fest börjar).
export const productOn = (k) => { const p = PRODUCTS[k]; if (!p) return false; if (p.pass) return festNow() ? !S.fest.pass : !!nextFest() && !(S.passBank > 0); return true; };
function readKop() { try { const k = JSON.parse(localStorage.getItem(KOP_KEY) || '{}'); return { own: k.own || {}, tx: k.tx || [] }; } catch { return { own: {}, tx: [] }; } }
export const kop = readKop();
export function persistKop() { try { localStorage.setItem(KOP_KEY, JSON.stringify(kop)); } catch { /* ok */ } }
export const owns = (k) => !!kop.own[k];
export const goldKey = () => owns('guldnyckel');
export function grantProduct(k) {
  const p = PRODUCTS[k];
  if (!p) return false;
  if (p.once && kop.own[k]) return false;
  if (p.once) kop.own[k] = true;
  if (k === 'hastar') { S.horses++; if (partiesOut().length) useHorse(); }
  if (k === 'startgille') { S.gold += 500; addHero('archer', 2); }
  if (k === 'askkarta' && !S.heroes.some((h) => h.cls === 'smith')) addHero('smith', Math.max(3, avgLevel()), S.heroes.some((h) => h.name === 'Brannoc') ? undefined : 'Brannoc');
  if (k === 'frostkarta' && !S.heroes.some((h) => h.cls === 'skald')) addHero('skald', Math.max(5, avgLevel()), S.heroes.some((h) => h.name === 'Sigrun') ? undefined : 'Sigrun');
  if (k === 'lyktpaket') { S.gold += 300; S.cos.banner = 'star'; S.cos.pet = 'owl'; }
  if (k === 'varpaket') { S.gold += 300; S.cos.banner = 'sun'; S.cos.pet = 'hare'; }
  if (k === 'hjalte3') rareHero();
  if (k === 'festpass') { if (festNow() && !S.fest.pass) S.fest.pass = true; else S.passBank = (S.passBank | 0) + 1; }
  if (k === 'guldnyckel') S.gold += 0;
  persist(); persistKop();
  return true;
}
// Startgillet erbjuds i 72 timmar från tredje sessionen (det går alltid att köpa i butiken)
export const offerLeft = () => (S.offer ? Math.max(0, S.offer + 72 * H - now()) : 0);

// ---------- rykte och områden ----------
export const regionOpen = (r) => r === 0 || goldKey() || (r === 3 && owns('askkarta')) || (r === FROST && owns('frostkarta')) || S.rep >= REGIONS[r].rep;
export const openRegions = () => REGIONS.map((_, i) => i).filter(regionOpen);
export const topRegion = () => Math.max(...openRegions());
export const classOpen = (cls) => regionOpen(CLASSES[cls].reg);
// nästa upplåsning (visas under ryktesmätaren)
export function nextUnlock() {
  for (let i = 1; i < REGIONS.length; i++) if (!regionOpen(i)) return { r: i, rep: REGIONS[i].rep, cls: CLS_ORDER.find((c) => CLASSES[c].reg === i) };
  return null;
}
export function repFrac() {
  const n = nextUnlock(); if (!n) return 1;
  const prev = REGIONS[n.r - 1] ? REGIONS.slice(0, n.r).filter((_, i) => S.rep >= REGIONS[i].rep).reduce((a, r) => Math.max(a, r.rep), 0) : 0;
  return Math.max(0, Math.min(1, (S.rep - prev) / Math.max(1, n.rep - prev)));
}

// ---------- hjältar ----------
export const tables = () => 2 + (owns('startgille') ? 1 : 0) + (owns('bord3') ? 1 : 0);
export const maxHeroes = () => 6 + 2 * S.up.barracks;
export const heroById = (id) => S.heroes.find((h) => h.id === id);
export const xpNeed = (lvl) => 10 + lvl * lvl * 6;
export const gearPower = (h) => ['w', 'a', 't'].reduce((a, s) => a + (h.gear[s] ? ITEM[h.gear[s]].p : 0), 0);
export const power = (h) => CLASSES[h.cls].base + (h.lvl - 1) * 2 + gearPower(h) + ((h.stars || 1) - 1) * 2 + (h.trait === 'chosen' ? 4 : 0);
export const avgLevel = () => S.heroes.length ? Math.round(S.heroes.reduce((a, h) => a + h.lvl, 0) / S.heroes.length) : 1;
export function heroState(h) {
  if (S.parties.some((p) => p.heroes.includes(h.id) && p.t1 > now())) return 'out';
  if (h.hurt > now()) return 'hurt';
  return 'home';
}
export const homeHeroes = () => S.heroes.filter((h) => heroState(h) === 'home');
function newName(r) { const used = new Set(S.heroes.map((h) => h.name)); const free = NAMES.filter((n) => !used.has(n)); return free.length ? pick(r, free) : pick(r, NAMES) + ' ' + (S.nextId); }
export function addHero(cls, lvl = 1, name, look) {
  const r = rng(S.nextId * 7717 + 13);
  const h = { id: S.nextId++, name: name || newName(r), cls, lvl, xp: 0, gear: { w: '', a: '', t: '' }, skin: look?.skin ?? Math.floor(r() * 5), hair: look?.hair ?? Math.floor(r() * 5), hurt: 0, done: 0, at: now() };
  h.trait = look?.trait || TRAIT_ORDER[Math.floor(r() * TRAIT_ORDER.length)]; h.stars = look?.stars || rollStars(r);
  S.heroes.push(h); persist();
  return h;
}
export function ensureStart() {
  if (S.heroes.length) return;
  STARTERS.forEach((s, i) => addHero(s.cls, 1, s.name, { skin: [0, 1, 2][i], hair: [1, 5, 2][i], trait: ['brave', 'owl', 'lucky'][i], stars: 2 }));
  S.inv = ['w0a'];
  persist();
}
export function equip(h, itemId) {
  const it = ITEM[itemId]; if (!it) return false;
  const i = S.inv.indexOf(itemId); if (i < 0) return false;
  S.inv.splice(i, 1);
  if (h.gear[it.s]) S.inv.push(h.gear[it.s]);
  h.gear[it.s] = itemId; bumpDaily('equip1'); persist(); return true;
}
export function unequip(h, slot) { if (!h.gear[slot]) return; S.inv.push(h.gear[slot]); h.gear[slot] = ''; persist(); }
export const healCost = (h) => 8 + h.lvl * 6;
export function heal(h) {
  if (h.hurt <= now()) return false;
  if (S.potions > 0) S.potions--; else if (S.gold >= healCost(h)) S.gold -= healCost(h); else return false;
  h.hurt = 0; persist(); return true;
}
export function dismiss(h) {
  if (S.heroes.length <= 3 || heroState(h) === 'out') return false;
  for (const s of ['w', 'a', 't']) if (h.gear[s]) S.inv.push(h.gear[s]);
  S.heroes = S.heroes.filter((x) => x !== h); if (S.lend === h.id) S.lend = 0; persist(); return true;
}

// ---------- uppdragen ----------
const DUR = { 1: [2, 3, 4], 2: [6, 10, 15], 3: [20, 30, 45], 4: [60, 90, 120], 5: [180, 240, 360] };
export const needPower = (q) => Math.round((5 + q.d * 7) * (1 + q.r * 0.85));
function makeQuest(seed, r, d, qi, extra = {}) {
  const rr = rng(seed), base = QUESTS[qi], min = extra.min || pick(rr, DUR[d]);
  const kind = extra.kind || base[1];
  const fits = CLS_ORDER.filter((c) => CLASSES[c].kinds.includes(kind) && classOpen(c));
  const nNeed = d <= 1 ? 0 : d === 2 ? (rr() < 0.5 ? 1 : 0) : d === 3 ? 1 : d === 4 ? (rr() < 0.5 ? 2 : 1) : 2;
  const need = [];
  for (let i = 0; i < nNeed && fits.length; i++) { const c = fits.splice(Math.floor(rr() * fits.length), 1)[0]; need.push(c); }
  return {
    id: `${seed}`, qi, r, d, kind, min, need, client: base[2],
    gold: Math.round((8 + min * 1.2) * (1 + r * 0.9) * (0.85 + d * 0.1)),
    xp: Math.round(6 * d * (1 + r * 0.5) + min * 0.3), rep: d + r + 1, ...extra,   // m8 (1.1.2): +1 rykte per uppdrag
  };
}
function randomQuest(seed) {
  const rr = rng(seed), open = openRegions(), top = Math.max(...open);
  const r = open.length === 1 ? 0 : rr() < (S.rep >= REGIONS[top].rep ? 0.5 : 0.3) ? top : pick(rr, open);   // köpt område: färre svåra lappar
  const d = Math.min(5, 1 + Math.floor(rr() * rr() * 5.2));
  // samma uppdrag står inte två gånger på tavlan (eller ute samtidigt)
  const taken = new Set([...(S.board.notes || []), ...S.parties.map((p) => p.q)].map((q) => q.qi));
  const all = QUESTS.map((q, i) => [q, i]).filter(([q]) => q[3] === r), free = all.filter(([, i]) => !taken.has(i));
  const [, qi] = pick(rr, free.length ? free : all);
  return makeQuest(seed ^ 0x5bd1, r, d, qi);
}
export const boardSize = () => 6 + S.up.board;
// tavlan: nya lappar varje dag; en tagen lapp ersätts av en ny efter en stund
export function refreshBoard() {
  const t = today(), b = S.board;
  if (b.day !== t) {
    b.day = t; b.refill = [];
    const base = dayNum(t) * 1013 + S.qn;
    if (!S.stats.quests && !S.parties.length) {   // första tavlan: korta, lätta uppdrag först
      b.notes = [makeQuest(base + 1, 0, 1, 0, { min: 2 }), makeQuest(base + 2, 0, 1, 4, { min: 3 }), makeQuest(base + 3, 0, 2, 2, { min: 6 }), makeQuest(base + 4, 0, 1, 1, { min: 4 }), makeQuest(base + 5, 0, 2, 3, { min: 10 }), makeQuest(base + 6, 0, 3, 5, { min: 20 })];
      b.notes.forEach((n) => { n.need = []; });
    } else { b.notes = []; for (let i = 0; i < boardSize(); i++) b.notes.push(randomQuest(base + i * 37)); }
    persist();
  }
  // påfyllning
  const n = now();
  let ch = false;
  b.refill = b.refill.filter((at) => { if (at <= n && b.notes.length < boardSize()) { S.qn++; b.notes.push(randomQuest(dayNum(t) * 1013 + S.qn * 101 + 7)); ch = true; return false; } return at > n; });
  while (b.notes.length + b.refill.length < boardSize()) { b.refill.push(n + 15 * MIN); ch = true; }
  if (ch) persist();
}
export const nextRefill = () => (S.board.refill.length ? Math.max(0, Math.min(...S.board.refill) - now()) : 0);
// veckouppdraget (tre delar)
export function chainNote() {
  const w = weekOf(today());
  if (S.chain.week !== w) { S.chain = { week: w, part: 0 }; persist(); }
  if (S.chain.part >= 3 || S.parties.some((p) => p.q.chain)) return null;
  if (S.stats.quests < 3) return null;     // först efter de tre första uppdragen
  const ci = Math.abs(dayNum(today()) / 7 | 0) % CHAINS.length, ch = CHAINS[ci], r = topRegion(), p = S.chain.part;
  const q = makeQuest(dayNum(today()) * 7 + p, r, 2 + p, QUESTS.findIndex((x) => x[3] === r), { min: [30, 60, 120][p], kind: ch.kind, chain: { c: ci, p } });
  q.gold = Math.round(q.gold * 1.6); q.rep += 4;
  return q;
}

// ---------- chansen ----------
export function partyPower(q, ids, guest) {
  const hs = ids.map(heroById).filter(Boolean);
  let p = hs.reduce((a, h) => a + power(h) + (h.trait === 'brave' && q.d >= 3 ? 3 : 0) + (h.trait === 'owl' && q.min >= 60 ? 3 : 0), 0);
  if (guest) p += CLASSES[guest.klass]?.base + (guest.niva - 1) * 3 || 0;
  return p;
}
export function chance(q, ids, guest) {
  if (!ids.length && !guest) return 0;
  const hs = ids.map(heroById).filter(Boolean), classes = hs.map((h) => h.cls).concat(guest ? [guest.klass] : []);
  const N = needPower(q), P = partyPower(q, ids, guest);
  const match = classes.filter((c) => CLASSES[c]?.kinds.includes(q.kind)).length;
  const missing = q.need.filter((c) => !classes.includes(c)).length;
  return Math.max(0.05, Math.min(0.97, 0.55 + 0.6 * (P - N) / N + 0.08 * match - 0.25 * missing));
}
export const travelMin = (q) => Math.max(1, Math.round(q.min * (1 - 0.1 * S.up.stable) * 10) / 10);
export const partiesOut = () => S.parties.filter((p) => p.t1 > now());
export const partiesHome = () => S.parties.filter((p) => p.t1 <= now());
export const freeTables = () => tables() - S.parties.length;
// skicka ut: lappen tas av tavlan, utfallet slås redan nu (samma resultat om appen stängs)
export function send(q, ids, guest) {
  if (freeTables() <= 0 || (!ids.length && !guest)) return null;
  if (ids.some((id) => heroState(heroById(id)) !== 'home')) return null;
  const ch = chance(q, ids, guest), roll = Math.random();
  const first = !S.stats.quests && !S.parties.length;
  const res = first ? 'great' : roll < ch * 0.45 ? 'great' : roll < ch ? 'ok' : 'fail';
  const swift = ids.some((id) => heroById(id)?.trait === 'swift');
  const t0 = now(), t1 = t0 + travelMin(q) * MIN * (swift ? 0.9 : 1);
  const p = { id: `${t0}`, q, heroes: ids.slice(0, 3), guest: guest || null, t0, t1, res, seed: Math.floor(roll * 1e6) };
  S.parties.push(p);
  bumpDaily('send3');
  if (q.exp) { S.exp.day = today(); }
  if (q.chain || q.fest || q.exp) { /* veckouppdraget, festlappen och expeditionen ligger inte på tavlan */ }
  else { const i = S.board.notes.findIndex((n) => n.id === q.id); if (i >= 0) { S.board.notes.splice(i, 1); S.board.refill.push(now() + 15 * MIN); } }
  if (guest) { if (S.guests.day !== today()) S.guests = { day: today(), used: [] }; S.guests.used.push(guest.kod); }
  persist();
  return p;
}
export const guestUsed = (kod) => S.guests.day === today() && S.guests.used.includes(kod);
// snabba hästar: alla grupper som är ute kommer hem direkt
export function useHorse() {
  const out = partiesOut(); if (!out.length || S.horses <= 0) return false;
  S.horses--; for (const p of out) p.t1 = now() - 1; persist(); return true;
}
// ta emot en grupp som kommit hem: byte, erfarenhet, sår, berättelse, rykte
export function collect(p) {
  const i = S.parties.indexOf(p); if (i < 0 || p.t1 > now()) return null;
  S.parties.splice(i, 1);
  const q = p.q, r = rng(p.seed + 99), hs = p.heroes.map(heroById).filter(Boolean);
  const ok = p.res !== 'fail', great = p.res === 'great';
  let gold = Math.round(q.gold * (great ? 1.5 : ok ? 1 : 0.25) * (goldKey() ? 2 : 1) * (hs.some((h) => h.trait === 'lucky') ? 1.1 : 1));
  let rep = ok ? q.rep + (great ? 1 : 0) : 0;
  const xp = Math.round(q.xp * (ok ? 1 : 0.5) * (1 + 0.25 * S.up.yard) * (hs.some((h) => h.trait === 'chosen') ? 1.1 : 1));
  S.gold += gold; S.rep += rep;
  const ups = [];
  for (const h of hs) {
    h.xp += h.trait === 'clumsy' ? Math.round(xp * 1.25) : xp; h.done++;
    while (h.lvl < 30 && h.xp >= xpNeed(h.lvl)) { h.xp -= xpNeed(h.lvl); h.lvl++; ups.push(h.id); }
    if (!ok && r() < 0.5) h.hurt = now() + q.d * 8 * MIN / Math.pow(2, S.up.infirmary) / (h.trait === 'tough' ? 2 : 1);
  }
  // byte: utrustning från uppdragets område
  let item = null;
  if (ok && (r() < 0.25 + q.d * 0.1 + (great ? 0.25 : 0) || q.exp)) { const pool = ITEMS.filter((x) => x.t === q.r); item = pick(r, pool).id; S.inv.push(item); }
  let potion = 0;
  if (ok && !item && r() < 0.3) { potion = 1; S.potions++; }
  // trofé: stort lyckat uppdrag
  let trophy = null;
  if (great && (q.d >= 3 || !S.trophies.includes(q.kind))) { trophy = q.kind; S.trophies.push(q.kind); if (S.trophies.length > 24) S.trophies.shift(); }
  // veckouppdraget
  let chainDone = false;
  if (q.chain && ok && S.chain.part === q.chain.p) { S.chain.part++; if (S.chain.part >= 3) { chainDone = true; const bonus = 400 * (1 + q.r); S.gold += bonus; gold += bonus; const top = ITEMS.filter((x) => x.t === q.r); const it = top[top.length - 1].id; S.inv.push(it); item = item || it; S.trophies.push('escort'); } }
  // 1.1: kuriosa från uppdragets område, festlappen, Frostfjällen
  let curio = null;
  if (ok) {
    const miss = CURIOS.filter((x) => x.r === q.r && !S.curios[x.id]);
    const firstHere = !CURIOS.some((x) => x.r === q.r && S.curios[x.id]);
    if (miss.length && r() < (firstHere ? 0.5 : 0.1 + q.d * 0.04 + (great ? 0.1 : 0))) { curio = pick(r, miss).id; S.curios[curio] = now(); }
  }
  const curiosDone = !!curio && CURIOS.every((x) => S.curios[x.id]);
  if (curiosDone) { S.gold += CURIO_REWARD; gold += CURIO_REWARD; S.cos.pet = 'fox'; }
  let fest = 0;
  const F = festNow();
  if (q.fest && ok && F && S.fest.day !== today()) { S.fest.n++; S.fest.day = today(); fest = S.fest.n; if (fest === F.notes) S.cos.banner = F.banner; }
  let passPts = 0;
  if (F) { passPts = 1 + (q.fest ? 4 : 0) + (q.exp ? 2 : 0); S.fest.pts = (S.fest.pts | 0) + passPts; }
  if (ok && q.r === FROST) { S.stats.frost++; bumpDaily('frost1'); }
  bumpDaily('chest2');
  if (great) bumpDaily('great1');
  if (ok && q.d >= 3) bumpDaily('hard1');
  // s4: Veckans odjur – varje hemkomst tar en bit av dess liv (lyckat: svårighet + 1, storartat + 2, misslyckat 1)
  let beastHit = 0, beastDown = null;
  if (beastOn() && !S.beast.done) {
    const b = beast(); beastHit = ok ? q.d + (great ? 2 : 1) : 1;
    S.beast.dmg = Math.min(b.hp, S.beast.dmg + beastHit);
    if (S.beast.dmg >= b.hp) { S.beast.done = true; beastDown = b.item; S.inv.push(b.item); S.rep += 15; rep += 15; }
  }
  // berättelsen
  const names = hs.map((h) => h.name).concat(p.guest ? [p.guest.namn] : []);
  while (names.length < 3) names.push(names[names.length - 1] || '?');
  const list = STORIES[p.res], si = Math.floor(r() * list.length);
  const entry = { repAfter: S.rep, t: now(), qi: q.qi, chain: q.chain || null, fest: q.fest ? 1 : 0, r: q.r, d: q.d, res: p.res, si, names, gold, rep, item, rest: hs.filter((h) => h.hurt > now()).map((h) => h.id), potion, trophy, ups, chainDone, curio, curiosDone, festN: fest, passPts, heroes: p.heroes.slice(), guest: p.guest, beastHit, beastDown, beastLeft: beastHit ? beast().hp - S.beast.dmg : 0 };
  S.log.unshift(entry); if (S.log.length > 60) S.log.pop();
  S.stats.quests++; if (great) S.stats.great++; if (!ok) S.stats.fails++;
  if (S.stats.today.d !== today()) S.stats.today = { d: today(), n: 0 };
  S.stats.today.n++;
  if (ok && q.d >= 3) S.hardWin = true;
  persist();
  return entry;
}

// ---------- rekryter (två vid dörren varje dag) ----------
export const recruitCost = () => Math.round(60 * Math.pow(1.6, Math.max(0, S.heroes.length - 3)) / 5) * 5;
export function recruits() {
  const t = today();
  if (S.recruits.day !== t) {
    const r = rng(dayNum(t) * 31 + S.heroes.length), open = CLS_ORDER.filter(classOpen);
    const missing = open.filter((c) => !S.heroes.some((h) => h.cls === c));
    const list = [];
    for (let i = 0; i < 2; i++) { const cls = missing[i] || pick(r, open); list.push({ cls, name: newName(r), skin: Math.floor(r() * 5), hair: Math.floor(r() * 5), lvl: Math.max(1, avgLevel() - 1), trait: pick(r, TRAIT_ORDER), stars: rollStars(r) }); }
    S.recruits = { day: t, list }; persist();
  }
  return S.recruits.list;
}
export function hire(i) {
  const c = S.recruits.list[i]; if (!c || S.heroes.length >= maxHeroes() || S.gold < recruitCost()) return null;
  S.gold -= recruitCost(); S.recruits.list.splice(i, 1);
  return addHero(c.cls, c.lvl, c.name, c);
}

// ---------- marknaden (tre saker om dagen) ----------
export const itemPrice = (id) => ITEM[id].p * 30 + ITEM[id].t * 60;
export function market() {
  const t = today();
  if (S.market.day !== t) { const r = rng(dayNum(t) * 53 + 1), top = topRegion(); const pool = ITEMS.filter((x) => x.t <= top && x.t >= top - 1); S.market = { day: t, list: [pick(r, pool.filter((x) => x.s === 'w')).id, pick(r, pool.filter((x) => x.s === 'a')).id, pick(r, pool.filter((x) => x.s === 't')).id] }; persist(); }
  return S.market.list;
}
export function buyItem(id) { const i = S.market.list.indexOf(id); if (i < 0 || S.gold < itemPrice(id)) return false; S.gold -= itemPrice(id); S.market.list.splice(i, 1); S.inv.push(id); bumpDaily('market1'); persist(); return true; }
export const sellPrice = (id) => Math.round(itemPrice(id) * 0.3);
export function sellItem(id) { const i = S.inv.indexOf(id); if (i < 0) return false; S.inv.splice(i, 1); S.gold += sellPrice(id); persist(); return true; }

// ---------- uppgraderingar ----------
export const upCost = (k) => UPGRADES[k].cost[S.up[k]] ?? null;
export function upgrade(k) { const c = upCost(k); if (c == null || S.gold < c) return false; S.gold -= c; S.up[k]++; persist(); if (k === 'board') refreshBoard(); return true; }

// ---------- sviten (dagar i rad med minst en hemkomst). Förlåtande: ett frysskydd i veckan ----------
export function streakNow() {
  const t = today(), s = S.streak;
  if (!s.last) return 0;
  if (s.last === t || s.last === addDays(t, -1)) return s.n;
  if (s.last === addDays(t, -2) && s.freeze !== weekOf(t)) return s.n;
  return 0;
}
export function bumpStreak() {
  const t = today(), s = S.streak;
  if (s.last === t) return { n: s.n };
  let froze = false;
  if (s.last === addDays(t, -1)) s.n++;
  else if (s.last === addDays(t, -2) && s.freeze !== weekOf(t)) { s.n++; s.freeze = weekOf(t); froze = true; } else s.n = 1;
  s.last = t; s.best = Math.max(s.best, s.n); persist();
  return { n: s.n, froze, milestone: [3, 7, 14, 30, 50, 100].includes(s.n) ? s.n : 0 };
}

// ---------- dagens gåva: sju kort, ett per dag man spelar ----------
export const giftReady = () => S.gift.last !== today();
export function takeGift() {
  if (!giftReady()) return null;
  const g = GIFTS[S.gift.i % 7], day = (S.gift.i % 7) + 1;
  const bonus = streakNow() >= 3 && g.gold ? Math.round(g.gold * 0.2) : 0;
  // p6: på guldkorten (dag 1, 3, 5) ger var fjärde gåva också ett par snabba hästar, så att man får känna på dem gratis
  const extraHorse = g.gold && !g.chest && (S.gift.i * 7 + 3) % 4 === 0 ? 2 : 0;
  S.gold += (g.gold || 0) + bonus; S.potions += g.potion || 0; S.horses += (g.horse || 0) + extraHorse;
  let item = null;
  if (g.chest) { const pool = ITEMS.filter((x) => x.t === topRegion()); item = pool[Math.floor(Math.random() * pool.length)].id; S.inv.push(item); }
  S.gift.i++; S.gift.last = today();
  persist();
  return { ...g, day, bonus, item, horse: (g.horse || 0) + extraHorse, extraHorse };
}

// ---------- smeknamn (kompislistan) ----------
export function nick() { if (!S.nick) rollNick(); return S.nick; }
export function rollNick() { S.nick = NICK_A[Math.floor(Math.random() * NICK_A.length)] + ' ' + NICK_B[Math.floor(Math.random() * NICK_B.length)]; persist(); return S.nick; }
export const DAYMS = DAY;

// ======================================================================= 1.1
// meddelanden till spelaren som state.js inte kan visa själv (main.js tömmer listan och visar dem som rutor/toast)
export const pending = [];

// ---------- dagens uppgifter: tre om dagen ur DAILY ----------
export function dailyList() {
  const t = today(), d = S.daily;
  if (d.day !== t) {
    const r = rng(dayNum(t) * 71 + 5), pool = Object.keys(DAILY).filter((k) => !DAILY[k].frost || regionOpen(FROST));
    const list = [];
    while (list.length < 3 && pool.length) list.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    S.daily = { day: t, list, prog: {}, done: [], bonus: false }; persist();
  }
  return S.daily.list;
}
export function bumpDaily(k, n = 1) {
  dailyList();
  const d = S.daily;
  if (!d.list.includes(k) || d.done.includes(k)) return;
  d.prog[k] = (d.prog[k] || 0) + n;
  if (d.prog[k] >= DAILY[k].n) {
    d.done.push(k); S.gold += DAILY_GOLD;
    pending.push({ t: 'daily', k, gold: DAILY_GOLD });
    if (d.done.length >= d.list.length && !d.bonus) { d.bonus = true; S.gold += DAILY_BONUS; S.potions++; S.stats.dailyAll = (S.stats.dailyAll | 0) + 1; pending.push({ t: 'dailyAll', gold: DAILY_BONUS }); }
  }
  persist();
}
export const dailyLeft = () => { dailyList(); return S.daily.list.length - S.daily.done.length; };

// ---------- festerna (1.1 Frostlyktefesten, 1.2 Vårfesten). Datumen kan bytas från servern: setFestDates ----------
const festD = Object.fromEntries(FESTS.map((f) => [f.id, { start: f.start, end: f.end }]));
const okD = (x) => /^\d{4}-\d\d-\d\d$/.test(x || '');
// {start, end} gäller Frostlyktefesten (som förut), {id, start, end} en viss fest och {fester: [...]} flera
export function setFestDates(o) {
  if (!o) return;
  for (const x of Array.isArray(o.fester) ? o.fester : [o]) { const id = x.id || FEST.id; if (festD[id] && okD(x.start) && okD(x.end)) festD[id] = { start: x.start, end: x.end }; }
}
export const festDates = (id) => festD[id || festNow()?.id || FEST.id];
// festen som pågår i dag (eller null). Byts festen nollställs lapparna och passet; den gamla festens lappar sparas.
export function festNow() {
  const t = today(), f = FESTS.find((x) => t >= festD[x.id].start && t <= festD[x.id].end) || null;
  if (f && S.fest.id !== f.id) {
    if (S.fest.id) S.festDone[S.fest.id] = Math.max(S.festDone[S.fest.id] | 0, S.fest.n | 0);
    S.fest = { id: f.id, n: 0, day: '', gift: S.fest.gift || '', pts: 0, pass: false, got: [] };
    if (S.passBank > 0) { S.passBank--; S.fest.pass = true; }
    persist();
  }
  return f;
}
export const festActive = () => !!festNow();
export const nextFest = () => { const t = today(); return FESTS.filter((x) => festD[x.id].start > t).sort((a, b) => (festD[a.id].start < festD[b.id].start ? -1 : 1))[0] || null; };
export const festDaysLeft = () => { const f = festNow(); return f ? Math.max(0, dayNum(festD[f.id].end) - dayNum(today()) + 1) : 0; };
export const festNotesOf = (id) => Math.max(S.festDone[id] | 0, S.fest.id === id ? S.fest.n | 0 : 0);
// en festlapp om dagen, från det högsta öppna området
// s6: en expedition över natten (8 h) om dagen från femte uppdraget: större byte och ett föremål säkert
export function expNote() {
  if (S.stats.quests < 5 || S.exp.day === today() || S.parties.some((p) => p.q.exp)) return null;
  const r = topRegion(), pool = QUESTS.map((q, i) => [q, i]).filter(([q]) => q[3] === r);
  const qi = pool[(dayNum(today()) * 3 + 1) % pool.length][1];
  const q = makeQuest(dayNum(today()) * 17 + 4242, r, Math.min(4, 2 + r), qi, { min: 480, exp: 1 });
  q.rep += 6;
  return q;
}
export function festNote() {
  if (!festActive() || S.fest.day === today() || S.stats.quests < 1) return null;
  if (S.parties.some((p) => p.q.fest)) return null;
  const r = topRegion(), d = Math.min(3, 1 + Math.floor(S.stats.quests / 15));
  const pool = QUESTS.map((q, i) => [q, i]).filter(([q]) => q[3] === r);
  const qi = pool[dayNum(today()) % pool.length][1];
  const q = makeQuest(dayNum(today()) * 13 + 777, r, d, qi, { min: 15, fest: 1 });
  q.gold = Math.round(q.gold * 1.5); q.rep += 3; q.need = [];
  return q;
}
export const festGiftReady = () => festActive() && S.fest.gift !== today();
export function takeFestGift() {
  if (!festGiftReady()) return null;
  const gold = Math.round((festNow()?.gift || FEST.gift) * (1 + topRegion() * 0.5));
  S.gold += gold; S.potions++; S.fest.gift = today(); persist();
  return { gold, potion: 1 };
}

// ---------- utseende: fanor och husdjur ----------
function howOk(how) {
  switch (how) {
    case 'start': return true;
    case 'great10': return S.stats.great >= 10;
    case 'frost': return regionOpen(FROST);
    case 'festival': return festNotesOf('lyktfest-2026') >= FEST.notes;
    case 'lyktpaket': return owns('lyktpaket');
    case 'varfest': return festNotesOf('varfest-2027') >= 5;
    case 'varpaket': return owns('varpaket');
    case 'guldnyckel': return goldKey();
    case 'quests25': return S.stats.quests >= 25;
    case 'days7': return S.days.length >= 7;
    case 'frost10': return (S.stats.frost | 0) >= 10;
    case 'curios': return CURIOS.every((x) => S.curios[x.id]);
    default: return false;
  }
}
export const bannerOwned = (id) => howOk(BANNERS.find((b) => b.id === id)?.how);
export const petOwned = (id) => howOk(PETS.find((b) => b.id === id)?.how);
export const banner = () => (bannerOwned(S.cos.banner) ? S.cos.banner : 'teal');
export const pet = () => (S.cos.pet && petOwned(S.cos.pet) ? S.cos.pet : '');
export function setBanner(id) { if (!bannerOwned(id)) return false; S.cos.banner = id; persist(); return true; }
export function setPet(id) { if (id && !petOwned(id)) return false; S.cos.pet = id || ''; persist(); return true; }
export const cosCount = () => BANNERS.filter((b) => bannerOwned(b.id)).length + PETS.filter((p) => petOwned(p.id)).length;
export const curioCount = () => CURIOS.filter((x) => S.curios[x.id]).length;

// ======================================================================= 1.1.2 (apprapporten 18 dec)
// köpknappar (snabba hästar) först från tredje speltillfället (p1); har man hästar visas knappen ändå
export const horsesOk = () => S.horses > 0 || S.sessions >= 3;
// bästa föremålet i kistan för en plats (högre än det hjälten har)
export function bestFor(h, s) {
  const cur = h.gear[s] ? ITEM[h.gear[s]].p : 0;
  let best = null;
  for (const id of S.inv) { const it = ITEM[id]; if (it.s === s && it.p > cur && (!best || it.p > ITEM[best].p)) best = id; }
  return best;
}
export const canImprove = (h) => ['w', 'a', 't'].some((s) => bestFor(h, s));
// «Utrusta bäst»: det starkaste ur kistan på varje plats → antal byten
export function equipBest(h) { let n = 0; for (const s of ['w', 'a', 't']) { const id = bestFor(h, s); if (id && equip(h, id)) n++; } return n; }
// vilken hjälte ett nytt föremål gör mest nytta hos (resultatets «Ta på», u4)
export function bestHeroFor(itemId) {
  const it = ITEM[itemId]; if (!it) return null;
  let best = null, gain = 0;
  for (const h of S.heroes) { const g = it.p - (h.gear[it.s] ? ITEM[h.gear[it.s]].p : 0); if (g > gain) { gain = g; best = h; } }
  return best ? { h: best, gain } : null;
}
// när en hjälte är tillbaka (ute eller vilar) → ms, 0 om hemma
export function backIn(h) {
  const p = S.parties.find((x) => x.heroes.includes(h.id) && x.t1 > now());
  if (p) return p.t1 - now();
  return h.hurt > now() ? h.hurt - now() : 0;
}
export const partyOfHero = (h) => S.parties.find((x) => x.heroes.includes(h.id) && x.t1 > now()) || null;
// ungefär hur många uppdrag till nästa område (snittet av de senaste lyckade)
export function questsToNext() {
  const n = nextUnlock(); if (!n) return 0;
  const ok = S.log.filter((e) => e.res !== 'fail').slice(0, 10);
  const avg = ok.length ? ok.reduce((a, e) => a + (e.rep || 0), 0) / ok.length : 2;
  return Math.max(1, Math.ceil((n.rep - S.rep) / Math.max(1, avg)));
}
// områden som öppnades av den här hemkomsten (rykte, inte köp)
export function openedBy(e) {
  if (!e?.rep || e.repAfter == null) return [];
  const before = e.repAfter - e.rep;
  return REGIONS.map((reg, i) => i).filter((i) => i > 0 && REGIONS[i].rep > before && REGIONS[i].rep <= e.repAfter && !(goldKey() || (i === 3 && owns('askkarta')) || (i === FROST && owns('frostkarta'))));
}

// ======================================================================= 1.1.3
// s2: stjärnor vid värvning (60 % en, 32 % två, 8 % tre) och egenskaper på gamla sparfiler
export function rollStars(r) { const x = r(); return x < 0.08 ? 3 : x < 0.4 ? 2 : 1; }
for (const h of S.heroes) { if (!h.trait) h.trait = TRAIT_ORDER[(h.id * 5 + 1) % TRAIT_ORDER.length]; if (!h.stars) h.stars = h.id <= 3 ? 2 : 1; }
for (const c of S.recruits.list || []) { if (!c.trait) c.trait = TRAIT_ORDER[(c.name.length * 3) % TRAIT_ORDER.length]; if (!c.stars) c.stars = 1 + (c.name.length % 2); }
// s3: Smedjan slår ihop tre föremål av samma sort och nivå till ett från nivån över (bokstaven från det bästa av de tre)
export const forgeGroups = () => {
  const out = [];
  for (const s of ['w', 'a', 't']) for (let t = 0; t < 4; t++) { const ids = S.inv.filter((x) => ITEM[x].s === s && ITEM[x].t === t).sort((a, b) => ITEM[a].p - ITEM[b].p); if (ids.length) out.push({ s, t, ids }); }
  return out;
};
export function forgeResult(g) { const three = g.ids.slice(0, 3), letter = three.map((x) => x[2]).sort().pop(); return ITEM[`${g.s}${g.t + 1}${letter}`] ? `${g.s}${g.t + 1}${letter}` : null; }
export function forge(g) {
  if (g.ids.length < 3) return null; const nx = forgeResult(g); if (!nx) return null;
  for (const id of g.ids.slice(0, 3)) S.inv.splice(S.inv.indexOf(id), 1);
  S.inv.push(nx); persist(); return nx;
}
export const forgeReady = () => forgeGroups().some((g) => g.ids.length >= 3 && forgeResult(g));
// s4: Veckans odjur, från tredje uppdraget. Liv efter området man har kommit till när veckan börjar.
export const beastOn = () => S.stats.quests >= 3;
export function beast() {
  const w = weekOf(today());
  if (S.beast.week !== w) { S.beast = { week: w, dmg: 0, done: false, r: Math.min(4, topRegion()) }; persist(); }
  const r = S.beast.r ?? 0;
  return { r, ...BEASTS[r], hp: 40 + r * 15, dmg: S.beast.dmg, done: S.beast.done, item: 'tb' + r };
}
export function weekDaysLeft() { const d = new Date(today() + 'T12:00:00'); return 7 - ((d.getDay() + 6) % 7); }

// ======================================================================= 1.2
// gamla sparfiler: festen utan id är Frostlyktefesten
if (!S.fest.id) S.fest.id = FEST.id;
if (!Array.isArray(S.fest.got)) S.fest.got = [];
if (!S.festDone || typeof S.festDone !== 'object') S.festDone = {};
// p5: den sällsynta hjälten. Tre stjärnor och egenskapen Utvald. Klassen är en öppen klass gillet saknar
// (annars den högsta öppna), och nivån som gillets snitt (minst 3). Får gå över platserna i salen.
export function rareHero() {
  const open = CLS_ORDER.filter(classOpen), missing = open.filter((c) => !S.heroes.some((h) => h.cls === c));
  const cls = missing.length ? missing[missing.length - 1] : open[open.length - 1];
  return addHero(cls, Math.max(3, avgLevel()), S.heroes.some((h) => h.name === 'Aurelia') ? undefined : 'Aurelia', { trait: 'chosen', stars: 3, skin: 1, hair: 1 });
}
// p7: festpasset. Steg i är nått när festpoängen räcker; den gratis belöningen kan alla ta, den i passet kräver passet.
export const passPts = () => (festNow() ? S.fest.pts | 0 : 0);
export const passReached = (i) => passPts() >= PASS.steps[i];
export const passTaken = (i, paid) => S.fest.got.includes((paid ? 'p' : 'f') + i);
export const passCan = (i, paid) => !!festNow() && passReached(i) && !passTaken(i, paid) && (!paid || !!S.fest.pass);
export const passReady = () => PASS.steps.some((_, i) => passCan(i, false) || passCan(i, true));
export function passGold(n) { return Math.round(n * (1 + topRegion() * 0.5)); }
export function passTake(i, paid) {
  if (!passCan(i, paid)) return null;
  const w = (paid ? PASS.paid : PASS.free)[i], out = { gold: 0, potions: 0, horses: 0, items: [] };
  if (w.g) { out.gold = passGold(w.g); S.gold += out.gold; }
  if (w.p) { out.potions = w.p; S.potions += w.p; }
  if (w.h) { out.horses = w.h; S.horses += w.h; }
  if (w.i) { const r = rng(now() % 1e9), top = Math.min(4, topRegion()); for (let n = 0; n < w.i; n++) { const pool = ITEMS.filter((x) => x.t === top); const it = pool[Math.floor(r() * pool.length)].id; S.inv.push(it); out.items.push(it); } }
  S.fest.got.push((paid ? 'p' : 'f') + i); persist();
  return out;
}
