// Före- och efterbilder till omritningen (OMRITNING.md): node tools/omritning.mjs <fore|efter> [scen …]
// → tools/out/omritning/<scen>-<fore|efter>.png i 390×844. Samma scener, dag och slump båda gångerna.
import fs from 'node:fs';
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [lage = 'efter', ...bara] = process.argv.slice(2);
const OUT = process.env.UT || 'tools/out/omritning/'; fs.mkdirSync(OUT, { recursive: true });
const LANG = process.env.LANG8 || 'sv', W = +(process.env.W || 390), H = +(process.env.H || 844);
const PORT = 9200 + Math.floor(Math.random() * 600), srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const errs = [];
const VANNER = '{"ok":true,"kod":"482915","vanner":[{"kod":"222333","namn":"Mossy Owl","rang":6,"streak":4,"inne":true},{"kod":"555111","namn":"Frosty Toad","rang":2,"streak":1,"inne":false}]}';
const c = await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
await c.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await c.route('**/lanternfolk.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: VANNER }));
await c.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; window.__prov = 1; window.__tl = {}; });
const pg = await c.newPage();
pg.on('pageerror', (e) => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
const ev = (f, a) => pg.evaluate(f, a);
async function ny(p, dag = '2026-12-19') {
  await pg.goto(`http://127.0.0.1:${PORT}/index.html?lang=${LANG}&dag=${dag}&notch&testkop`);
  await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });
  if (!p) { await pg.waitForTimeout(500); return; }
  await ev((p) => {
    const { S, ST, G, GUIDE_DONE } = window.__sh;
    S.guide = GUIDE_DONE; S.road = null; S.lit = { mork: 4, frost: 8, kust: 13 }[p]; S.oil = { mork: 1940, frost: 5210, kust: 9400 }[p]; S.potions = 3;
    for (const id of ['ekorre', 'rav', 'gravling', 'uggla', 'flimmer', 'isbjorn', 'snohare'].slice(0, { mork: 2, frost: 5, kust: 7 }[p])) ST.addHero(id);
    Object.keys(S.heroes).forEach((id, i) => { S.heroes[id].lvl = { mork: 7, frost: 15, kust: 24 }[p] - i % 3; S.heroes[id].w = p === 'mork' ? 'w1' : 'w4'; S.heroes[id].c = p === 'mork' ? 'c1' : 'c4'; });
    S.inv = ['w2', 'c1', 'w0']; S.party = { mork: ['igel', 'groda', 'skramma'], frost: ['igel', 'groda', 'skramma', 'uggla'], kust: ['isbjorn', 'snohare', 'flimmer', 'gravling'] }[p];
    S.stats = { ...S.stats, wins: 19, losses: 2, row: 6, bestRow: 9, combos: 11, giftRow: 3 };
    S.days = ['2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19']; S.sessions = 6; S.gift = { i: 3, last: '2026-12-18' };
    S.ach = ['first_win', 'combo', 'village3', 'recruit']; S.camp.t = ST.now() - 2.2 * 3600e3;
    Object.assign(S.seen, { campFull: 1, tipGift: 1, tipDaily: 1, vilTip: 1, wagonTip: 1, auto: false });
    for (const k of ['startkaravan', 'lyktsmed', 'frostpaket']) S.offers[k] = ST.now() - 9 * 86400e3;
    G.mapPage = { mork: 0, frost: 1, kust: 2 }[p]; window.__sh.persist(); G.modal = null; G.queue = [];
  }, p);
  await pg.waitForTimeout(300);
}
const shot = async (n, w = 350) => { await pg.waitForTimeout(w); await pg.screenshot({ path: `${OUT}${n}-${lage}.png` }); };
const go = (s) => ev((s) => { const { G } = window.__sh; G.modal = null; G.queue = []; G.go(s); G.modal = null; G.queue = []; }, s);
const ruta = async (m, d, w) => { await ev(([m, d]) => { const { G } = window.__sh; G.modal = null; G.queue = []; G.show(m, d || {}); }, [m, d]); await shot('ruta-' + m + (d?.k && m === 'offer' ? '-' + d.k : ''), w); };
const strid = async (keys, region, lv = 6, boss = false) => {
  await ev(async ([keys, region, lv, boss]) => {
    const BT = await import('/js/battle.js'), { G } = window.__sh; G.modal = null; G.queue = [];
    BT.startBattle({ kind: 'daily', k: 1, n: 1, total: 4, region, boss, title: 'Lanternfolk', foes: keys.map((k, i) => BT._battle.makeFoe(k, lv, i)), hp: null, onWin() {}, onLose() {} });
    BT.B.auto = false; BT.B.tip = null;
  }, [keys, region, lv, boss]);
  await pg.waitForFunction(() => window.__sh.B?.phase === 'pick', null, { timeout: 9000 });
};
const SC = {
  async start() { await ny(null); await shot('karta-ny'); },
  async kartor() {
    await ny('mork'); await shot('karta-mork');
    await ev(() => { window.__sh.S.road = { k: 5, fight: 2, hp: {}, replay: false, oil: 0, drops: [] }; }); await shot('karta-vag');
    await ny('frost'); await shot('karta-frost'); await ny('kust'); await shot('karta-kust');
    await ny('mork', '2026-12-21'); await ev(() => { const { S, ST } = window.__sh; const f = ST.fest(); f.lyktor = 4; f.hung = [1, 2, 3]; }); await shot('karta-fest');
  },
  async lager() {
    await ny('mork'); await go('camp'); await shot('lager');
    await ev(() => { window.__sh.S.build = { smedja: 1, kok: 1, torn: 1 }; }); await shot('lager-byggt');
    await ny('kust'); await ev(() => { const { S, ST } = window.__sh; S.build = { smedja: 3, kok: 3, torn: 3 }; S.camp.t = ST.now() - 30 * 3600e3; S.look = 'vagn_guld'; ST.kop.own.vagn_guld = true; }); await go('camp'); await shot('lager-fullt');
  },
  async mork() {
    await ny('mork'); await strid(['varg', 'fjaril', 'fladder'], 0); await shot('strid-mork', 500);
    await strid(['golem', 'irrbloss', 'varg'], 0); await shot('strid-golem', 500);
    await ev(() => { const B = window.__sh.B; B.foes[0].st.slime = 2; B.foes[1].st.sleep = 2; B.foes[2].st.burn = 2; B.heroes[2].hp = 0; B.heroes[2].down = true; B.heroes[0].st.guard = 2; }); await shot('strid-markning', 300);
    await strid(['alg', 'varg', 'varg'], 0, 9, true); await shot('strid-alg', 500);
    await strid(['natjatte'], 0, 9, true); await shot('strid-jatte', 500);
  },
  async slag() {
    await ny('mork'); await strid(['varg', 'golem'], 0);
    const tryck = async (n) => { await pg.waitForFunction((n) => window.__sh.G.rects[n], n, { timeout: 5000 }); const p = await ev((n) => { const { G, V } = window.__sh, r = G.rects[n]; const b = document.getElementById('game').getBoundingClientRect(); return [b.left + (r.x + r.w / 2) * b.width / V.W, b.top + (r.y + r.h / 2) * b.height / V.H]; }, n); await pg.mouse.click(...p); await pg.waitForTimeout(120); };
    await ev(() => { window.__fart = 0.25; }); await tryck('hero_igel'); await tryck('ab_0'); await shot('strid-mal', 200); await tryck('foe_0'); await shot('strid-slag', 480);
    await ev(() => { window.__fart = 1; });
  },
  async frost() { await ny('frost'); await strid(['frostvarg', 'isfjaril', 'snogolem', 'isspoke'], 1, 15); await shot('strid-frost', 500); await strid(['vaktare', 'isspoke'], 1, 18, true); await shot('strid-vaktare', 500); },
  async kust() { await ny('kust'); await strid(['krabba', 'manet', 'tangtroll'], 2, 24); await shot('strid-kust', 500); await strid(['orm', 'krabba'], 2, 26, true); await shot('strid-orm', 500); },
  async menyer() {
    await ny('mork'); await go('shop'); await shot('butik'); await go('friends'); await shot('vanner', 700); await go('map');
    for (const [m, d, w] of [['hero', { id: 'igel' }], ['items', { id: 'igel', slot: 'w' }], ['swap', { id: 'ekorre' }], ['village', { k: 3 }], ['win', { oil: 63, drop: 'w2', combos: 2, left: 2, next: 0, hp: { igel: 60, groda: 12, skramma: 88 } }, 1200], ['lit', { k: 4, light: 360 }, 1500], ['recruit', { id: 'rav' }], ['lost', {}], ['needOil', { need: 2562 }], ['build'], ['exped'], ['gift'], ['daily'], ['tower'], ['giant'], ['offer', { k: 'startkaravan' }], ['offer', { k: 'lyktsmed' }], ['offer', { k: 'frostpaket' }], ['reward', { icon: 'chest', title: 'Lykttornet', body: '+800' }], ['notis'], ['more'], ['lang'], ['how'], ['ach'], ['cbook'], ['look'], ['flerspel', {}, 900]]) await ruta(m, d, w);
    await ny('mork', '2026-12-21'); await ev(() => { const f = window.__sh.ST.fest(); f.lyktor = 4; f.hung = [1, 2]; }); await ruta('fest');
  },
  // arken: varje figur, varelse, ikon och byggnad i ×3 på samma mark
  async ark() {
    await pg.goto(`http://127.0.0.1:${PORT}/tools/omritning-ark.html`); await pg.waitForFunction(() => window.klar, null, { timeout: 9000 });
    for (const id of ['hjaltar', 'varelser', 'bossar', 'ikoner', 'byggnader']) await (await pg.$('#' + id)).screenshot({ path: `${OUT}ark-${id}-${lage}.png` });
  },
};
for (const s of bara.length ? bara : Object.keys(SC)) { try { await SC[s](); console.log('✓', s); } catch (e) { errs.push(s + ': ' + e.message); } }
console.log(errs.length ? 'FEL: ' + [...new Set(errs)].join('\n') : 'inga fel');
await br.close(); srv.close(); process.exit(errs.length ? 1 : 0);
