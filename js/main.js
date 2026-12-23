// Lanternfolk – start, huvudloop och spelets flöde: kartan → vägen (3–5 möten) → byn tänds → (ny följeslagare,
// erbjudande, notisfrågan, betygsfrågan) i tur och ordning, aldrig mitt i en strid.
import { cv, ctx, resize, V, hash } from './gfx.js';
import { initInput, begin, end } from './ui.js';
import { G, drawToast, say1 } from './app.js';
import { L } from './i18n.js';
import * as ST from './state.js';
import {
  S, isNew, persist, markDay, markSession, touch, owns, today, ensureStart, nick, skip, now, pending, startRoad, roadWin, roadLose,
  nextVillage, allLit, countWin, countLoss, randomDrop, collectCamp, campFull, upgrade, dailyRoad, dailyOpen, dailyLevel, dailyWin,
  giantOpen, giantLevel, giantTry, giantWin, offerDue, markOffer, dayNum, treeSteps, partySize, festOn, fest, festRoadOpen, onExped, expedLeft, tower, towerReady, towerLevel, towerOil, towerWin,
} from './state.js';
import { HEROES, VILLAGES, ACHS, DAILY_FOES, fightsOn, ITEM, PRODUCTS } from './data.js';
import { checkAch } from './mal.js';
import { gcStart, gcCheck } from './gamecenter.js';
import { drawScreen, productName, vName, heroName, fmtTime } from './screens.js';
import { drawModal, drawTips, tipStep, guideOn, GUIDE_DONE } from './modals.js';
import { startBattle, foesFor, endBattle, B, _battle } from './battle.js';
import { unlock, music, play, miljo } from './sound.js';
import { startShop } from './shop.js';
import { startNotify, canAsk, tellServer } from './notify.js';
import { happyMoment } from './rate.js';
import { startaAppuppdatering, appinfo, vidAppinfo } from './appupdate.js';
import { shareGame, loadMore } from './flerspel.js';
import { vanner } from './vanner.js';
import { VERSION, STATS_APP } from './config.js';

try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false }); } catch { /* ingen statistik */ }
startaAppuppdatering();
const visaInfo = () => appinfo().then((i) => { G.appinfo = [i.app && `app ${i.app}`, i.vantar && `→ ${i.vantar}`].filter(Boolean).join(' '); }).catch(() => {});
visaInfo(); vidAppinfo(visaInfo);

G.screen = 'map';
G.rects = {};
G.tellServer = () => tellServer();
G.guideOn = () => S.guide >= 1 && S.guide <= 7;
G.invite = async () => {
  const k = vanner.kod();
  if (!k) { say1(L(['No connection to the server right now.', 'Ingen kontakt med servern just nu.']), 'bad'); return; }
  G.st8('bjud_in');
  await shareGame(k);
};

// ---------------------------------------------------------------- vägen
const fightOil = (k, n) => Math.round((14 + 7 * k) * (1 + n * 0.15) * (1 + ST.buildBonus('torn')));   // s5: utkikstornet ger mer olja
function report() { vanner.rapportera({ dag: today(), stjarnor: Math.min(9, S.lit), tips: 0, ledtradar: S.stats.wins, streak: S.stats.giftRow | 0, rang: S.lit | 0 }); }
function afterGuideWin() { if (S.guide >= 1 && S.guide < 8) { S.guide = 8; persist(); } }

G.goRoad = (k) => {
  if (G.walk) return;
  tipStep(0);
  if (k != null && k <= S.lit) startRoad(k, true);
  else if (!S.road) {
    if (allLit()) { say1(L(['Every lantern burns! Walk an old road again, take the daily road or challenge the Night Giant.', 'Alla lyktor brinner! Vandra en gammal väg igen, ta dagens väg eller utmana Nattjätten.'])); return; }
    startRoad(nextVillage(), false);
  }
  roadFight();
};
// a5: karavanen vandrar en bit på kartan (0,8 s) innan mötet börjar
function roadFight() {
  const r = S.road; if (!r || G.walk) return;
  G.mapPage = VILLAGES[r.k].r;
  G.walk = { t0: G.t, k: r.k, n: r.fight, total: fightsOn(r.k), go: roadFight0 };
  if (G.screen !== 'map') G.go('map');
}
function roadFight0() {
  const r = S.road; if (!r) return;
  const k = r.k, n = r.fight, total = fightsOn(k), last = n === total - 1, v = VILLAGES[k];
  if (n === 0) G.st8(r.replay ? 'vag_igen' : 'vag_' + k);
  startBattle({
    kind: 'road', k, n, total, region: v.r, boss: last && !!v.boss,
    title: L(['To {0} · {1}/{2}', 'Mot {0} · {1}/{2}'], vName(k), n + 1, total),
    foes: foesFor(k, n, last, hash(`${k}:${n}:${S.stats.wins}:${today()}`)),
    hp: n ? r.hp : null, vana: r.replay ? 0 : ST.roadVana(k),
    onWin: (res) => {
      const boss = last && !!v.boss;
      const drop = boss || Math.random() < 0.22 ? randomDrop(k) : null;
      const oil = fightOil(k, n) * (boss ? 3 : 1);
      const first = !S.stats.wins;
      countWin(res.combos);
      if (res.combos) G.st8('kombination');
      const out = roadWin(res.hp, oil, drop);
      if (festOn()) { fest().lyktor++; persist(); }   // s6: varje seger på en väg ger en festlykta under festen
      afterGuideWin();
      if (first) { G.st8('forsta_vinst'); }
      report();
      if (out.done) {
        G.go('map');
        if (out.lit) {
          play('village_lit');
          G.show('lit', { k: out.k, light: out.light });
          if (out.recruit) { G.show('recruit', { id: out.recruit }); G.st8('varvad_' + out.recruit); }
          G.st8('by_' + out.k); window.balans8?.niva(out.k);
          if (out.k === 5) G.st8('alg_besegrad');
          if (out.k === 10) G.st8('vaktare_besegrad');
          if (out.k === 15) G.st8('orm_besegrad');
        } else {
          play('success');
          G.show('reward', { icon: 'road', title: L(['Road walked!', 'Vägen avklarad!']), body: L(['The road to {0} is safe again, and the oil you found is in your jar.', 'Vägen till {0} är trygg igen, och oljan du hittade ligger i krukan.'], vName(out.k)) });
        }
      } else {
        G.show('win', { oil, drop, combos: res.combos, left: total - n - 1, next: roadFight, hp: res.hp });
        if (first && canAsk()) G.show('notis');
      }
    },
    onLose: (res) => { roadLose(!!B?.fled); countLoss(); G.st8(B?.fled ? 'flydde' : 'forlust'); G.show('lost', { fled: !!B?.fled, rounds: res.rounds, vana: r.replay || B?.fled ? 0 : ST.roadVana(k) }); },
  });
}
// efter rutan «En lykta är tänd!»: Frostdalen, erbjudanden och betygsfrågan
G.afterLit = (d) => {
  G.mapLight = { k: d.k, t0: G.t };   // a8: byn tänds på kartan när rutan stängs
  G.mapPage = VILLAGES[Math.min(VILLAGES.length - 1, d.k + 1)].r;   // s4: efter regionens boss visas nästa region
  if (d.k >= 2) happyMoment('by' + d.k, S.days.length);
  maybeOffer();
};
function maybeOffer() {
  const k = offerDue();
  if (!k) return false;
  markOffer(k); G.show('offer', { k }); G.st8('erbjudande_visat'); G.st8('erbjudande_' + k);
  return true;
}

// ---------------------------------------------------------------- dagens väg och jätten
let dailyHp = null;
const dailySeed = () => hash('dag:' + today());
G.goDaily = () => {
  if (!dailyOpen()) return;
  const d = dailyRoad(), n = d.fight, lv = dailyLevel(), pair = DAILY_FOES[(dailySeed() + (S.lit >= 6 ? 3 : 0)) % DAILY_FOES.length];
  if (n === 0) { dailyHp = null; G.st8('dagens_vag'); }
  const foes = Array.from({ length: 2 + (n >= 1 ? 1 : 0) }, (_, i) => _battle.makeFoe(pair[(i + n) % 2], lv, i));
  startBattle({
    kind: 'daily', k: Math.max(1, S.lit), n, total: 3, region: ST.curRegion(), title: L(['Daily road · {0}/3', 'Dagens väg · {0}/3'], n + 1), foes, hp: dailyHp,
    onWin: (res) => {
      countWin(res.combos); dailyHp = res.hp;
      const oil = fightOil(Math.max(1, S.lit), n);
      S.oil += oil;
      const done = dailyWin(); persist(); report();
      if (done) {
        const drop = randomDrop(Math.max(1, S.lit) + 1);
        S.oil += 300; S.potions++; if (drop) S.inv.push(drop); persist();
        G.go('map'); play('gift'); G.st8('dagens_vag_klar');
        G.show('reward', { icon: 'sun', title: L(['Daily road done!', 'Dagens väg klar!']), body: L(['+300 oil and a potion', '+300 olja och en dryck']) + (drop ? ' · ' + L(ITEM[drop].n) : '') + '. ' + L(['A new road opens tomorrow.', 'En ny väg öppnar i morgon.']) });
      } else G.show('win', { oil, combos: res.combos, left: 3 - n - 1, next: G.goDaily, hp: res.hp });
    },
    onLose: () => { countLoss(); dailyHp = null; G.show('lost', { fled: !!B?.fled }); },
  });
};
// s6: festvägen, ett möte om dagen under Midvinterfesten, ger tre festlyktor
G.goFest = () => {
  if (!festRoadOpen()) return;
  const lv = dailyLevel() + 1, keys = ST.curRegion() === 2 ? ['krabba', 'manet', 'tangtroll'] : S.lit >= 6 ? ['frostvarg', 'isfjaril', 'isspoke'] : ['varg', 'fjaril', 'fladder'];
  G.st8('fest_vag');
  startBattle({
    kind: 'fest', k: Math.max(1, S.lit), n: 0, total: 1, region: ST.curRegion(), title: L(['Midwinter road', 'Festvägen']),
    foes: keys.map((key, i) => _battle.makeFoe(key, lv, i)), hp: null,
    onWin: (res) => {
      countWin(res.combos); const f = fest(); f.lyktor += 3; f.day = today(); persist(); report();
      G.go('map'); play('gift'); G.st8('fest_vag_klar');
      G.show('reward', { icon: 'lantern', title: L(['Midwinter road done!', 'Festvägen klar!']), body: L(['+3 festival lanterns. Tap Midwinter Festival on the map to hang them in the villages.', '+3 festlyktor. Tryck på Midvinterfesten på kartan för att hänga dem i byarna.']) });
    },
    onLose: () => { countLoss(); G.show('lost', { fled: !!B?.fled }); },
  });
};
// s1: Lykttornet. Var femte våning har en boss, och efter våning 10 kommer frostens varelser.
G.goTower = () => {
  if (!towerReady()) return;
  const f = tower().floor + 1, lv = towerLevel(f), boss = f % 5 === 0, frost = f > 10, coast = f > 20;
  const keys = coast ? ['krabba', 'manet', 'tangtroll'] : frost ? ['frostvarg', 'isfjaril', 'snogolem', 'isspoke'] : ['varg', 'fjaril', 'golem', 'irrbloss', 'fladder'];
  const foes = boss ? [_battle.makeFoe(coast ? 'orm' : frost ? 'vaktare' : 'alg', lv, 0), _battle.makeFoe(keys[f % keys.length], lv - 1, 1)]
    : Array.from({ length: 3 }, (_, i) => _battle.makeFoe(keys[(f + i) % keys.length], lv, i));
  G.st8('torn_start');
  startBattle({
    kind: 'tower', k: Math.max(1, S.lit), n: 0, total: 1, region: coast ? 2 : frost ? 1 : 0, boss, title: L(['Lantern Tower · floor {0}', 'Lykttornet · våning {0}'], f), foes, hp: null,
    onWin: (res) => {
      countWin(res.combos); const fl = towerWin(), oil = towerOil(fl);
      const drop = fl % 5 === 0 ? randomDrop(Math.max(1, S.lit) + 1) : null;
      S.oil += oil; if (drop) S.inv.push(drop); persist(); report();
      G.go('map'); play('victory'); G.st8('torn_vaning'); G.st8('torn_' + Math.min(fl, 30));
      G.show('reward', { icon: 'trophy', title: L(['Floor {0} cleared!', 'Våning {0} klar!'], fl), body: L(['+{0} oil', '+{0} olja'], oil) + (drop ? ' · ' + L(ITEM[drop].n) : '') + '. ' + L(['The next floor opens tomorrow.', 'Nästa våning öppnar i morgon.']) });
    },
    onLose: () => { countLoss(); G.show('lost', { fled: !!B?.fled }); },
  });
};
G.goGiant = () => {
  if (!giantOpen()) return;
  giantTry(); G.st8('jatte_forsok');
  startBattle({
    kind: 'giant', k: Math.max(1, S.lit), n: 0, total: 1, region: ST.curRegion(), boss: true, title: L(['The Night Giant', 'Nattjätten']),
    foes: [_battle.makeFoe('natjatte', giantLevel(), 0)], hp: null,
    onWin: (res) => {
      countWin(res.combos); giantWin(); report(); G.go('map'); play('victory'); G.st8('jatte_besegrad');
      G.show('reward', { icon: 'giant', title: L(['The giant is beaten!', 'Jätten är besegrad!']), body: L(['+800 oil. A new Night Giant comes on Monday.', '+800 olja. En ny Nattjätte kommer på måndag.']) });
      happyMoment('jatte', S.days.length);
    },
    onLose: () => { countLoss(); G.show('lost', { fled: !!B?.fled }); },
  });
};

// ---------------------------------------------------------------- lägret
G.collect = () => {
  const n = collectCamp();
  tipStep(9);
  if (n > 0) { play('oil'); G.oilFly = { t0: G.t, n }; say1(L(['+{0} lantern oil', '+{0} lyktolja'], n)); G.st8('lagret_samlat'); if (!G.modal && offerDue() === 'lyktsmed') setTimeout(() => { if (!G.modal) maybeOffer(); }, 1200); }
  else say1(L(['The lantern is still filling up.', 'Lyktan fylls fortfarande på.']));
};
G.upgrade = (id) => {
  const r = upgrade(id);
  if (!r) { window.balans8?.valutaSlut(); play('fel'); say1(L(['Not enough oil.', 'Inte tillräckligt med olja.']), 'bad'); return; }
  play('levelup'); tipStep(10); G.st8('uppgradering');
  G.lvlFx = { id, t0: G.t };   // a6: följeslagaren hoppar och stjärnor faller
  if (r.newStep) { const t = HEROES[id].tree[r.newStep - 1]; say1(L(['{0} learned: {1}', '{0} lärde sig: {1}'], heroName(id), L(t)), 'info'); G.st8('trad_' + r.newStep); }
  else if (r.part) say1(L(['{0} trained: {1} of {2} to level {3}', '{0} tränade: {1} av {2} till nivå {3}'], heroName(id), r.part, r.of, r.lvl + 1));
  else say1(L(['{0} reached level {1}!', '{0} nådde nivå {1}!'], heroName(id), r.lvl));
};

// u3/m6: ta med direkt om det finns plats, annars välja vem som går till lägret
G.swapIn = (id) => {
  if (S.party.includes(id)) return;
  if (onExped(id)) { say1(L(['{0} is on an expedition. Back in {1}.', '{0} är på expedition. Hemma om {1}.'], heroName(id), fmtTime(expedLeft(id))), 'bad'); return; }
  if (S.party.length < partySize()) { S.party.push(id); persist(); play('equip'); say1(L(['{0} joined the party.', '{0} gick med i gruppen.'], heroName(id))); return; }
  if (G.modal) G.over('swap', { id }); else G.show('swap', { id });
};

// ---------------------------------------------------------------- köpen
let lastBuy = { k: '', t: 0 };
G.onBought = (k) => {
  if (!k) return;
  if (lastBuy.k === k && Date.now() - lastBuy.t < 4000) return;
  lastBuy = { k, t: Date.now() };
  const extra = {
    olja: ['1,500 oil is in your jar.', '1 500 olja finns i krukan.'],
    startkaravan: ['Luna the Moon Owl has joined, and the party has room for four.', 'Månugglan Luna har gått med, och gruppen har plats för fyra.'],
    lyktsmed: ['The camp lantern now gathers double oil and holds twice as much.', 'Lägrets lykta samlar nu dubbelt så mycket olja och rymmer dubbelt så mycket.'],
    frostpaket: ['Tuva and Vinja wait in the Camp, and the Snowstar gear is in the bag.', 'Tuva och Vinja väntar i Lägret, och Snöstjärnans utrustning ligger i packningen.'],
    allt: ['Everything is yours. Flicker lights the way!', 'Allt är ditt. Flimmer lyser upp vägen!'],
    sack: ['5,000 oil is in your jar.', '5 000 olja finns i krukan.'],
    tunna: ['12,000 oil is in your jar.', '12 000 olja finns i krukan.'],
  }[k] || (PRODUCTS[k]?.look ? ['The new wagon now rolls on the map and stands in the Camp. Tap it in the Camp to switch.', 'Den nya vagnen rullar nu på kartan och står i Lägret. Tryck på den i Lägret för att byta.'] : null);
  G.show('reward', { icon: { olja: 'oil', startkaravan: 'owl', lyktsmed: 'lantern', frostpaket: 'snow', allt: 'crown' }[k] || PRODUCTS[k]?.icon || 'star', title: productName(k), body: L(['Thank you! Your purchase is ready.', 'Tack! Ditt köp är klart.']) + (extra ? ' ' + L(extra) : '') });
};

// ---------------------------------------------------------------- skärmbyten, musik och guiden i striden
const musicFor = (s) => (s === 'battle' ? (B?.boss || B?.foes?.some((f) => f.boss) ? 'boss' : 'battle') : s === 'map' ? (G.mapPage === 1 ? 'frost' : 'map')  /* s4: Glödkusten spelar kartans låt */ : s === 'camp' ? 'camp' : 'village');
G.onScreen = (s) => {
  if (s !== 'battle') endBattle();
  music(musicFor(s));
  miljo(s === 'camp' ? { lager: 1 } : {});
  if (s === 'shop') { G.st8('butik_oppnad'); G.st8('butik_fran_' + (G.shopFrom || 'flik')); G.shopFrom = null; }   // p1: platsen
  if (s === 'camp') { if (S.lit >= 1 && !ST.canUpgradeAny() && !ST.canBuildAny()) window.balans8?.ingetAttKopa(); tipStep(8); G.st8('lagret_oppnat'); if (campFull() && !S.seen.campFull) { S.seen.campFull = 1; persist(); } if (!G.modal && offerDue() !== 'lyktsmed') maybeOffer(); }
  if (s === 'map') { tipStep(11); }
  if (s === 'friends') G.st8('vanner_oppnad');
};
G.holdEnd = () => S.guide === 7;   // m1: segern väntar tills spelaren har läst förklaringen om kombinationen
G.onMapPage = (pg) => { music(pg === 1 ? 'frost' : 'map'); if (pg === 1) G.st8('frost_kartsida'); };
G.onBattleTip = (kind, val) => {
  const g = S.guide;
  if (g === 1 && kind === 'hero' && val === 'groda') tipStep(1);
  else if (g === 2 && kind === 'ab' && val === 'slime') tipStep(2);
  else if (g === 3 && kind === 'target') tipStep(3);
  else if (g === 4 && kind === 'hero' && val === 'igel') tipStep(4);
  else if (g === 5 && kind === 'ab' && val === 'roll') tipStep(5);
  else if (g === 6 && kind === 'target') tipStep(6);
};
const show0 = G.show;
G.show = (m, d) => { show0(m, d); if (['gift', 'daily', 'giant', 'ach', 'flerspel', 'how', 'village', 'hero'].includes(m)) G.st8('ruta_' + m); if (m === 'more' || m === 'flerspel') loadMore(); };

// prestationer: ett meddelande i taget när ingen ruta är öppen
let achT = 0;
function drainNews() {
  while (pending.length) pending.shift();
  if (G.t - achT > 2) {
    achT = G.t;
    const got = checkAch();
    if (got.length === 1) { const a = ACHS.find((x) => x.id === got[0].id); play('levelup', 0.7); say1(L(['Achievement: {0} (+{1} oil)', 'Prestation: {0} (+{1} olja)'], L(a.n), got[0].oil), 'news'); }
    else if (got.length > 1) { play('levelup', 0.7); say1(L(['{0} achievements! +{1} oil', '{0} prestationer! +{1} olja'], got.length, got.reduce((t, g) => t + g.oil, 0)), 'news'); }
    if (got.length) { got.forEach((g) => G.st8('prestation_' + g.id)); gcCheck(); }
  }
}
// gåvor från vänner (olja)
async function gifts() {
  const g = await vanner.hamtaGavor();
  if (!g || !(g.guld > 0)) return;
  S.oil += g.guld; persist();
  const who = (g.fran || []).map((f) => f.namn).filter(Boolean).slice(0, 2).join(', ');
  play('gift');
  say1(L(['{0} sent you a gift: +{1} oil', '{0} skickade en gåva: +{1} olja'], who || L(['Your friends', 'Dina vänner']), g.guld), 'news');
  G.st8('gava_mottagen');
}

// ---------------------------------------------------------------- start
let ready = false;
resize(); initInput(cv);
window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 200));
const firstTouch = () => { unlock(); if (ready) { music(musicFor(G.screen)); miljo(G.screen === 'camp' ? { lager: 1 } : {}); } window.removeEventListener('pointerdown', firstTouch); };
window.addEventListener('pointerdown', firstTouch);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { markSession(); markDay(); gifts(); } else { touch(); persist(); } });

function boot() {
  ready = true;
  ensureStart();
  markSession(); markDay();
  nick();
  startShop((k) => { if (k) G.onBought(k); });
  startNotify((djup) => { if (G.screen === 'battle') return; G.go(djup === 'lager' ? 'camp' : djup === 'vanner' ? 'friends' : 'map'); });
  if (isNew) G.st8('intro_start');
  gcStart();
  gifts();
  loadMore();
  // djuplänk lanternfolk://v/<kod> lägger till en vän
  try {
    const App = window.Capacitor?.Plugins?.App;
    App?.addListener?.('appUrlOpen', async (e) => { const k = vanner.kodUrLank?.(e?.url || ''); if (!k) return; const res = await vanner.laggTill(k); if (res?.ok) { say1(L(['Friend added!', 'Vän tillagd!'])); if (G.screen !== 'battle') G.go('friends'); } });
  } catch { /* ok */ }
  G.onScreen(G.screen);
}
boot();

let last = performance.now(), slowT = 0;
const FART = (() => { try { const f = Number(new URLSearchParams(location.search).get('fart')); return f > 0 && f <= 10 ? f : 1; } catch { return 1; } })();
function frame(t) {
  const dt = Math.min(0.1, (t - last) / 1000) * (window.__fart || FART); last = t; G.t += dt; window.balans8?.tick(document.hidden ? 0 : dt);
  if (G.t - slowT > 5) { slowT = G.t; if (G.screen === 'camp' && campFull() && !S.seen.campFull) { S.seen.campFull = 1; persist(); } }
  ctx.imageSmoothingEnabled = false;
  G.rects = {};
  begin();
  drainNews();
  if (G.walk && G.t - G.walk.t0 >= 0.8) { const w = G.walk; G.walk = null; w.go(); }
  drawScreen(ctx, G.modal ? 0 : dt);
  if (G.modal) drawModal(ctx);
  drawTips(ctx);
  drawToast(ctx);
  end();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// för proven (tools/*.mjs)
window.__sh = { G, S, V, ST, persist, skip, now, tipStep, guideOn, GUIDE_DONE, _battle, get B() { return B; }, get ready() { return ready; } };
void owns; void dayNum; void treeSteps;
