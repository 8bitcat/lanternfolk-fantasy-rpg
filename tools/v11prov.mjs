// Provbilder för 1.1 (förslagen från apprapporten). node tools/v11prov.mjs [bredd höjd] scen1 scen2 …
// → prov-v11/<scen>.jpg (git ignorerar mappen). Scener: se SCEN nedan.
import fs from 'node:fs';
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const args = process.argv.slice(2);
const W = /^\d+$/.test(args[0]) ? +args.shift() : 390, H = /^\d+$/.test(args[0]) ? +args.shift() : 844;
const OUT = 'prov-v11/'; fs.mkdirSync(OUT, { recursive: true });
const PORT = 9600 + Math.floor(Math.random() * 300);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const errs = [];
const VANNER = '{"ok":true,"kod":"482915","vanner":[{"kod":"222333","namn":"Mossy Owl","rang":6,"streak":4,"inne":true}]}';
async function ctx() {
  const c = await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  await c.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await c.route('**/lanternfolk.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: VANNER }));
  await c.addInitScript(() => { window.__prov = 1; window.__tl = {}; });
  const pg = await c.newPage();
  pg.on('pageerror', (e) => errs.push(e.message));
  await pg.goto(`http://127.0.0.1:${PORT}/index.html?lang=${process.env.LANG8 || 'sv'}&dag=${process.env.DAG8 || '2026-12-19'}&notch&testkop`);
  await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });
  await pg.waitForTimeout(500);
  return { c, pg };
}
async function shot(pg, name, o = {}) { await pg.waitForTimeout(o.wait ?? 350); await pg.screenshot({ path: `${OUT}${name}.jpg`, type: 'jpeg', quality: 80, scale: 'css' }); console.log('bild', name); }
const ev = (pg, f, a) => pg.evaluate(f, a);
// tryck mitt i en namngiven yta (G.rects) med ett riktigt tryck
async function tapRect(pg, name, tries = 30) {
  for (let i = 0; i < tries; i++) {
    const p = await ev(pg, (nm) => { const { G, V } = window.__sh; const r = G.rects[nm]; if (!r) return null; const b = document.getElementById('game').getBoundingClientRect(); return [b.left + (r.x + r.w / 2) * b.width / V.W, b.top + (r.y + r.h / 2) * b.height / V.H]; }, name);
    if (p) { await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(250); return true; }
    await pg.waitForTimeout(150);
  }
  errs.push('saknar yta ' + name); return false;
}
async function tapL(pg, lx, ly) {
  const p = await ev(pg, ([x, y]) => { const v = window.__sh.V, r = document.getElementById('game').getBoundingClientRect(); return [r.left + x * r.width / v.W, r.top + y * r.height / v.H]; }, [lx, ly]);
  await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(200);
}
const show = (pg, m, d) => ev(pg, ([m, d]) => { const { G } = window.__sh; G.modal = null; G.queue = []; G.show(m, d || null); }, [m, d]);
const close = (pg) => ev(pg, () => { const { G } = window.__sh; G.modal = null; G.mdata = null; G.queue = []; });
const go = (pg, s) => ev(pg, (s) => window.__sh.G.go(s), s);
const waitFor = (pg, f, ms = 30000) => pg.waitForFunction(f, null, { timeout: ms }).catch(() => errs.push('tidsgräns: ' + f.toString().slice(0, 80)));
const drag = async (pg, dy) => { const b = await ev(pg, () => { const r = document.getElementById('game').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.62]; }); await pg.mouse.move(b[0], b[1]); await pg.mouse.down(); for (let i = 1; i <= 10; i++) await pg.mouse.move(b[0], b[1] - dy * i / 10); await pg.mouse.up(); await pg.waitForTimeout(900); };
// en spelare som har kommit en bit
const PROFIL = {
  mitt: () => {
    const { S, ST, G, GUIDE_DONE } = window.__sh;
    S.guide = GUIDE_DONE; S.lit = 4; S.oil = 940; S.potions = 3; S.road = null;
    S.heroes.igel.lvl = 7; S.heroes.groda.lvl = 7; S.heroes.skramma.lvl = 6;
    ST.addHero('ekorre'); ST.addHero('rav'); S.heroes.ekorre.lvl = 5; S.heroes.rav.lvl = 4;
    S.heroes.igel.w = 'w1'; S.heroes.igel.c = 'c1'; S.heroes.groda.w = 'w1'; S.heroes.skramma.c = 'c0';
    S.inv = ['w2', 'c1', 'w0'];
    S.stats = { ...S.stats, wins: 19, losses: 2, row: 6, bestRow: 9, combos: 11 };
    S.days = ['2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19']; S.sessions = 6;
    S.gift = { i: 3, last: '2026-12-18' }; S.stats.giftRow = 3;
    S.ach = ['first_win', 'combo', 'village3', 'recruit', 'wins25'].slice(0, 4);
    S.camp.t = ST.now() - 2.2 * 3600e3; S.seen.campFull = 1; S.offers.startkaravan = ST.now() - 20 * 3600e3; S.offers.lyktsmed = ST.now() - 90 * 3600e3;
    ST.fillParty(); window.__sh.persist(); G.modal = null; G.queue = [];
    return { lit: S.lit, party: S.party, heroes: Object.keys(S.heroes) };
  },
  frost: () => {
    const { S, ST, G, GUIDE_DONE } = window.__sh;
    S.guide = GUIDE_DONE; S.lit = 8; S.oil = 3210; S.potions = 5; S.road = null;
    for (const id of ['ekorre', 'rav', 'gravling']) ST.addHero(id);
    for (const [id, l] of [['igel', 15], ['groda', 15], ['skramma', 13], ['ekorre', 14], ['rav', 12], ['gravling', 11]]) S.heroes[id].lvl = l;
    window.__sh.ST.kop.own.startkaravan = true; ST.addHero('uggla'); S.heroes.uggla.lvl = 14;
    for (const id of Object.keys(S.heroes)) { S.heroes[id].w = 'w3'; S.heroes[id].c = 'c3'; }
    S.inv = ['w4', 'c4', 'w3'];
    S.party = ['igel', 'groda', 'skramma', 'uggla'];
    S.stats = { ...S.stats, wins: 64, losses: 6, row: 11, bestRow: 14, combos: 40, giants: 1 };
    S.days = Array.from({ length: 8 }, (_, i) => `2026-12-${String(12 + i).padStart(2, '0')}`); S.sessions = 19;
    S.gift = { i: 7, last: '2026-12-18' };
    S.camp.t = ST.now() - 0.5 * 3600e3; S.seen.campFull = 1; S.offers.startkaravan = ST.now() - 9 * 86400e3; S.offers.lyktsmed = ST.now() - 4 * 86400e3;
    G.mapPage = 1;
    window.__sh.persist(); G.modal = null; G.queue = [];
    return { lit: S.lit, party: S.party };
  },
  // s4: Vinterborgen är tänd, vägen till Glödkusten öppen
  kust: () => {
    const { S, ST, G, GUIDE_DONE } = window.__sh;
    S.guide = GUIDE_DONE; S.lit = 10; S.oil = 6400; S.potions = 5; S.road = null;
    for (const id of ['ekorre', 'rav', 'gravling', 'uggla', 'isbjorn']) ST.addHero(id);
    for (const id of Object.keys(S.heroes)) { S.heroes[id].lvl = 22; S.heroes[id].w = 'w4'; S.heroes[id].c = 'c4'; }
    S.party = ['igel', 'groda', 'skramma', 'isbjorn'];
    S.stats = { ...S.stats, wins: 140, losses: 9, combos: 90 };
    S.days = Array.from({ length: 8 }, (_, i) => `2026-12-${String(12 + i).padStart(2, '0')}`); S.sessions = 30;
    S.gift = { i: 7, last: '2026-12-18' }; S.seen.campFull = 1;
    for (const k of ['startkaravan', 'lyktsmed', 'frostpaket']) S.offers[k] = ST.now() - 9 * 86400e3;
    G.mapPage = 2;
    window.__sh.persist(); G.modal = null; G.queue = [];
    return { lit: S.lit, party: S.party };
  },
};


const mitt = async () => { const x = await ctx(); await ev(x.pg, PROFIL.mitt); return x; };
const frost = async () => { const x = await ctx(); await ev(x.pg, PROFIL.frost); return x; };
const kust = async () => { const x = await ctx(); await ev(x.pg, PROFIL.kust); return x; };
const SCEN = {
  async strid() { const { pg } = await mitt(); await ev(pg, () => window.__sh.G.goRoad()); await waitFor(pg, () => window.__sh.B?.phase === 'pick'); await ev(pg, () => { window.__sh.B.auto = false; }); await shot(pg, 'strid', { wait: 500 }); await tapRect(pg, 'ab_0'); await shot(pg, 'strid-mal'); },
  async slem() { const { pg } = await mitt(); await ev(pg, () => window.__sh.G.goRoad()); await waitFor(pg, () => window.__sh.B?.phase === 'pick'); await ev(pg, () => { window.__sh.B.auto = false; }); await tapRect(pg, 'hero_groda'); await tapRect(pg, 'ab_slime'); await tapRect(pg, 'foe_0', 5); await shot(pg, 'slem-kast', { wait: 0 }); await waitFor(pg, () => window.__sh.B?.foes.some((f) => f.st.slime) && !window.__sh.B.anim); await shot(pg, 'slem-droppar'); await tapRect(pg, 'foe_0'); await shot(pg, 'slem-info', { wait: 100 }); },
  async anfall() { const { pg } = await mitt(); await ev(pg, () => window.__sh.G.goRoad()); await waitFor(pg, () => window.__sh.B?.phase === 'pick'); await ev(pg, () => { window.__sh.B.auto = false; }); await tapRect(pg, 'hero_igel'); await tapRect(pg, 'ab_0'); const r = await ev(pg, () => { const { G, V } = window.__sh, q = G.rects.foe_0, b = document.getElementById('game').getBoundingClientRect(); return [b.left + (q.x + q.w / 2) * b.width / V.W, b.top + (q.y + q.h / 2) * b.height / V.H]; }); await pg.mouse.click(r[0], r[1]); for (let k = 0; k < 8; k++) await shot(pg, 'anfall-' + k, { wait: 70 }); await ev(pg, () => { window.__sh.B.auto = true; }); await waitFor(pg, () => window.__sh.B?.phase === 'enemy', 8000); for (let k = 0; k < 8; k++) await shot(pg, 'fiende-' + k, { wait: 70 }); },
  async vandra() { const { pg } = await mitt(); await ev(pg, () => { window.__sh.S.road = { k: 5, fight: 2, hp: {}, replay: false, oil: 0, drops: [] }; window.__sh.G.goRoad(); }); await shot(pg, 'vandra-0', { wait: 100 }); await shot(pg, 'vandra-1', { wait: 400 }); await waitFor(pg, () => window.__sh.B?.phase === 'pick'); await shot(pg, 'vandra-2', { wait: 30 }); },
  async samla() { const { pg } = await mitt(); await go(pg, 'camp'); await close(pg); await tapRect(pg, 'lantern'); await shot(pg, 'samla-0', { wait: 100 }); await shot(pg, 'samla-1', { wait: 200 }); await tapRect(pg, 'up_igel'); await shot(pg, 'niva', { wait: 150 }); },
  async tand() { const { pg } = await mitt(); await ev(pg, () => { const { G } = window.__sh; G.mapPage = 0; G.mapLight = { k: 4, t0: G.t }; }); await shot(pg, 'tand-0', { wait: 200 }); await shot(pg, 'tand-1', { wait: 500 }); },
  async retratt() { const { pg } = await mitt(); await show(pg, 'lost', { fled: false }); await shot(pg, 'retratt-olja'); await ev(pg, () => { window.__sh.S.oil = 100; }); await shot(pg, 'retratt-fattig'); await close(pg); await show(pg, 'needOil', { need: 562 }); await shot(pg, 'mer-olja'); },
  async fullykta() { const { pg } = await mitt(); await ev(pg, () => { const { S, ST } = window.__sh; S.camp.t = ST.now() - 20 * 3600e3; }); await go(pg, 'camp'); await close(pg); await shot(pg, 'full-lykta'); await tapRect(pg, 'smedHint'); await shot(pg, 'full-lykta-smed'); },
  async fest() { const { pg } = await mitt(); await shot(pg, 'fest-karta'); await tapRect(pg, 'fest'); await shot(pg, 'fest-ruta'); await tapRect(pg, 'festRoad'); await waitFor(pg, () => window.__sh.B?.phase === 'pick'); await shot(pg, 'fest-strid', { wait: 400 }); await ev(pg, () => { window.__sh.B.auto = true; window.__fart = 4; }); await waitFor(pg, () => window.__sh.G.modal === 'reward', 60000); await ev(pg, () => { window.__fart = 1; }); await shot(pg, 'fest-klar'); await close(pg); await tapRect(pg, 'fest'); await tapRect(pg, 'hang_1'); await tapRect(pg, 'hang_2'); await shot(pg, 'fest-hangd'); await close(pg); await shot(pg, 'fest-karta2'); },
  async exped() { const { pg } = await mitt(); await go(pg, 'camp'); await close(pg); await shot(pg, 'exped-lager'); await tapRect(pg, 'exped'); await shot(pg, 'exped-ruta'); const id = await ev(pg, () => window.__sh.ST.ownedHeroes().find((i) => !window.__sh.S.party.includes(i))); await tapRect(pg, `expGo_${id}_4`); await shot(pg, 'exped-ute'); await close(pg); await shot(pg, 'exped-lager2'); await ev(pg, () => window.__sh.ST.skip(4.1 * 3600e3)); await tapRect(pg, 'exped'); await shot(pg, 'exped-hemma'); await tapRect(pg, `expTake_${id}`); await shot(pg, 'exped-hamtad'); },
  async kombo() { const { pg } = await mitt(); await ev(pg, () => { window.__sh.S.cbook = { c1: 7 }; }); await show(pg, 'more'); await shot(pg, 'kombo-mer'); await close(pg); await show(pg, 'cbook'); await shot(pg, 'kombo-bok'); await close(pg); await ev(pg, () => { window.__sh.S.party = ['ekorre', 'rav', 'skramma']; window.__sh.G.goRoad(); }); await waitFor(pg, () => window.__sh.B?.phase === 'pick', 15000); await ev(pg, () => { const B = window.__sh.B; B.foes.forEach((f) => { f.st.sleep = 3; }); }); await shot(pg, 'kombo-strid', { wait: 300 }); await ev(pg, () => { window.__sh.B.auto = true; }); await waitFor(pg, () => window.__sh.S.cbook?.c2, 20000); await shot(pg, 'kombo-ny', { wait: 500 }); },
  async bygg() { const { pg } = await mitt(); await ev(pg, () => { window.__sh.S.oil = 3000; }); await go(pg, 'camp'); await close(pg); await shot(pg, 'bygg-lager0'); await tapRect(pg, 'build'); await shot(pg, 'bygg-ruta'); await tapRect(pg, 'build_smedja'); await tapRect(pg, 'build_kok'); await tapRect(pg, 'build_smedja'); await shot(pg, 'bygg-byggt'); await close(pg); await ev(pg, () => { window.__sh.S.build = { smedja: 3, kok: 2, torn: 3 }; }); await shot(pg, 'bygg-lager3', { wait: 400 }); },
  async torn() { const { pg } = await mitt(); await shot(pg, 'torn-karta'); await tapRect(pg, 'tower'); await shot(pg, 'torn-ruta'); await tapRect(pg, 'towerGo'); await waitFor(pg, () => window.__sh.B?.phase === 'pick', 15000); await shot(pg, 'torn-strid', { wait: 400 }); await ev(pg, () => { window.__sh.B.auto = true; window.__sh.B.speed = 2; }); await waitFor(pg, () => window.__sh.G.modal === 'reward' || window.__sh.G.modal === 'lost', 90000); await shot(pg, 'torn-klar'); await close(pg); await ev(pg, () => { window.__sh.S.tower = { floor: 14, day: '' }; }); await tapRect(pg, 'tower'); await shot(pg, 'torn-15'); },
  async boss() { const { pg } = await mitt(); await ev(pg, () => { const { S, G } = window.__sh; S.road = { k: 5, fight: 4, hp: {}, replay: false, oil: 0, drops: [] }; G.goRoad(); }); await waitFor(pg, () => window.__sh.B?.phase === 'pick'); await ev(pg, () => { window.__sh.B.auto = false; }); await shot(pg, 'boss', { wait: 600 }); },
  async stridfrost() { const { pg } = await frost(); await ev(pg, () => window.__sh.G.goRoad()); await waitFor(pg, () => window.__sh.B?.phase === 'pick'); await ev(pg, () => { window.__sh.B.auto = false; }); await shot(pg, 'stridfrost', { wait: 500 }); },
  async kust() {
    const { pg } = await kust(); await shot(pg, 'kust-karta');
    await show(pg, 'lit', { k: 10, light: 900 }); await shot(pg, 'kust-tand10', { wait: 1200 }); await close(pg);
    await ev(pg, () => window.__sh.G.goRoad()); await waitFor(pg, () => window.__sh.B?.phase === 'pick'); await ev(pg, () => { window.__sh.B.auto = false; }); await shot(pg, 'kust-strid', { wait: 500 });
    await ev(pg, () => { const { S, G } = window.__sh; G.endBattle?.(); S.lit = 14; S.road = { k: 15, fight: S.bal ? 5 : 4, hp: {}, replay: false, oil: 0, drops: [] }; G.go('map'); G.goRoad(); });
    await waitFor(pg, () => window.__sh.B?.phase === 'pick' && window.__sh.B.foes.some((f) => f.boss)); await ev(pg, () => { window.__sh.B.auto = false; }); await shot(pg, 'kust-boss', { wait: 600 });
    await ev(pg, () => { const { S, G } = window.__sh; S.lit = 15; S.road = null; G.go('map'); G.mapPage = 2; }); await close(pg); await show(pg, 'lit', { k: 15, light: 1500 }); await shot(pg, 'kust-tand15', { wait: 1200 }); await close(pg); await shot(pg, 'kust-karta-klar');
    await ev(pg, () => { const { G } = window.__sh; G.mapPage = 0; G.go('map'); }); await shot(pg, 'kust-flikar');
  },
  async vagn() {
    const { pg } = await mitt(); await go(pg, 'camp'); await close(pg); await shot(pg, 'vagn-lager-lapp');
    await tapRect(pg, 'wagonTip'); await shot(pg, 'vagn-ruta');
    await tapRect(pg, 'look_vagn_guld'); await shot(pg, 'vagn-kopt', { wait: 500 }); await close(pg); await shot(pg, 'vagn-lager-guld');
    await go(pg, 'map'); await shot(pg, 'vagn-karta');
    await ev(pg, () => { window.__sh.S.road = { k: 5, fight: 1, hp: {}, replay: false, oil: 0, drops: [] }; }); await shot(pg, 'vagn-karta-vag');
    await ev(pg, () => { window.__sh.S.road = null; }); await go(pg, 'shop'); await drag(pg, -260); await shot(pg, 'vagn-butik');
    await tapRect(pg, 'buy_tunna'); await shot(pg, 'vagn-tunna', { wait: 500 });
    console.log(await ev(pg, () => JSON.stringify({ oil: window.__sh.S.oil, look: window.__sh.S.look })));
  },
  async guide() { const { pg } = await ctx(); await tapRect(pg, 'go'); await tapRect(pg, 'hero_groda'); await tapRect(pg, 'ab_slime'); await shot(pg, 'guide-slem'); await tapRect(pg, 'foe_0'); await waitFor(pg, () => window.__sh.B?.phase === 'pick' && window.__sh.G.rects.hero_igel); await tapRect(pg, 'hero_igel'); await tapRect(pg, 'ab_roll'); await tapRect(pg, 'foe_0'); await shot(pg, 'guide-kombo', { wait: 300 }); await shot(pg, 'guide-kombo2', { wait: 500 }); await waitFor(pg, () => !!window.__sh.G.rects.tipNext || !!window.__sh.G.modal, 15000); await shot(pg, 'guide-forklaring', { wait: 300 }); },
  async karta() { const { pg } = await mitt(); await shot(pg, 'karta'); await tapRect(pg, 'note_gift'); await shot(pg, 'karta-2'); await tapRect(pg, 'note_daily'); await shot(pg, 'karta-3'); },
  async kartalast() { const { pg } = await mitt(); await shot(pg, 'karta-last'); },
  async lagret() { const { pg } = await mitt(); await go(pg, 'camp'); await close(pg); await shot(pg, 'lagret'); },
  async swap() { const { pg } = await mitt(); await go(pg, 'camp'); await close(pg); await drag(pg, 60); await shot(pg, 'lagret-rullad'); await tapRect(pg, 'swap_ekorre'); await shot(pg, 'byt-in'); await tapRect(pg, 'swapout_skramma'); await shot(pg, 'efter-byte'); console.log(await ev(pg, () => window.__sh.S.party.join(','))); },
  async rekryt() { const { pg } = await mitt(); await show(pg, 'recruit', { id: 'gravling' }); await ev(pg, () => window.__sh.ST.addHero('gravling')); await shot(pg, 'rekryt'); await tapRect(pg, 'recruitTake'); await shot(pg, 'rekryt-byt'); await tapRect(pg, 'swapout_skramma'); await shot(pg, 'rekryt-klar'); console.log(await ev(pg, () => window.__sh.S.party.join(',') + ' modal=' + window.__sh.G.modal)); },
  async hjalte() { const { pg } = await mitt(); await go(pg, 'camp'); await close(pg); await show(pg, 'hero', { id: 'igel' }); await shot(pg, 'hjalte'); },
  async butikny() { const { pg } = await ctx(); await ev(pg, () => { const { S, GUIDE_DONE } = window.__sh; S.guide = GUIDE_DONE; }); await go(pg, 'shop'); await shot(pg, 'butik-ny'); },
  async smed() { const { pg } = await mitt(); await show(pg, 'offer', { k: 'lyktsmed' }); await shot(pg, 'erbj-smed'); await close(pg); await show(pg, 'offer', { k: 'startkaravan' }); await shot(pg, 'erbj-start'); },
  async mer() { const { pg } = await mitt(); await show(pg, 'more'); await shot(pg, 'mer'); },
  async seger() { const { pg } = await mitt(); await ev(pg, () => { const { G, S } = window.__sh; G.go('map'); S.inv.push('w4'); G.show('win', { oil: 63, drop: 'w4', combos: 2, left: 2, next: () => {}, hp: { igel: 60, groda: 12, skramma: 88 } }); }); await shot(pg, 'seger'); await tapRect(pg, 'giveDrop'); await shot(pg, 'seger-given'); await ev(pg, () => { const { G } = window.__sh; G.modal = null; G.show('lost', { fled: false }); }); await shot(pg, 'retratt'); },
};
for (const s of args) { try { await SCEN[s](); } catch (e) { errs.push(s + ': ' + e.message); } }
console.log(errs.length ? 'FEL: ' + [...new Set(errs)].join(' | ') : 'inga fel');
await br.close(); srv.close(); process.exit(0);
