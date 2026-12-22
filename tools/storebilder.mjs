// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv|de,fr,…] [iphone69|iphone65|ipad]   (utan språk: alla 15)
//   → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
// Bilderna (1.0): 1 striden med en kombination, 2 nattkartan med tända byar, 3 lägret med lyktan, 4 Frostdalen,
// 5 Skuggälgen (boss), 6 en följeslagare med färdighetsträdet.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 9100 + Math.floor(Math.random() * 300);
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const SPRAK = process.argv[2] ? process.argv[2].split(',') : ALLA;
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 } };
const ENHETER = process.argv[3] ? [process.argv[3]] : ['iphone69', 'iphone65', 'ipad'];
const DAG = '2026-12-18';
const fel = [];
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const lang of SPRAK) for (const enh of ENHETER) {
  const E = ENHET[enh];
  const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr });
  pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/lanternfolk.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[]}' }));
  // en spelare en bit in: fyra byar tända, sex följeslagare med utrustning, gåvan tagen, guiden klar
  await pg.addInitScript((DAG) => {
    const h = (lvl, w, c) => ({ lvl, w, c, got: 1 });
    localStorage.setItem('lanternfolk.save', JSON.stringify({
      v: 1, oil: 1840, potions: 3, lit: 4, guide: 99, news: '1.0', sessions: 6, days: [DAG],
      heroes: { igel: h(9, 'w2', 'c1'), groda: h(9, 'w1', 'c2'), skramma: h(8, 'w2', 'c1'), ekorre: h(7, 'w1', ''), rav: h(6, '', 'c1') },
      party: ['igel', 'groda', 'skramma'], inv: ['w1', 'c0'], gift: { i: 3, last: DAG }, camp: { t: Date.now() - 3.2 * 3600e3 },
      seen: { auto: false, speed: 1, campFull: 1, tipGift: 1, tipDaily: 1, vilTip: 1, wagonTip: 1, tip_auto: 1, tip_speed: 1, tip_potion: 1 }, offers: { startkaravan: 1, lyktsmed: 1, frostpaket: 1 },
      ach: ['first_win', 'combo', 'village3', 'stag', 'warden', 'recruit', 'lv10', 'tree', 'wins25', 'wins100', 'streak10', 'daily7', 'giant', 'gear'], stats: { wins: 31, losses: 2, row: 9, bestRow: 12, combos: 14, giants: 0, giftRow: 3 },
    }));
  }, DAG);
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&dag=${DAG}${enh.startsWith('iphone') ? '&notch' : ''}`);
  await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });
  const ev = (f, a) => pg.evaluate(f, a);
  const dir = path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(dir, { recursive: true });
  let n = 0;
  const shot = async () => { await pg.waitForTimeout(450); await pg.screenshot({ path: path.join(dir, `${enh}-${++n}.png`) }); };
  const stilla = () => ev(() => { window.__fart = 0.0001; });
  // karavanen vandrar först en bit på kartan (1.0.1), sedan börjar striden
  const strid = async () => { await pg.waitForFunction(() => window.__sh.B?.phase === 'pick' && window.__sh.G.screen === 'battle', null, { timeout: 15000 }); await pg.waitForTimeout(400); };
  const gang = () => ev(() => { window.__fart = 1; });

  // 1 striden: vägen till Svampkullen… (by 5 är bossen, här by 4) med slem på vargen och en kombination
  await ev(() => { const { G } = window.__sh; G.goRoad(); });
  await strid();
  await ev(() => {
    const { B } = window.__sh; const [x, y] = [0, 0]; void x; void y;
    B.foes[0].st.slime = 2; B.foes[0].hp = Math.round(B.foes[0].max * 0.35);
    if (B.foes[1]) B.foes[1].hp = Math.round(B.foes[1].max * 0.7);
    B.heroes[2].hp = Math.round(B.heroes[2].max * 0.62); B.heroes[0].acted = true; B.heroes[1].acted = true;
    B.sel = 2; B.phase = 'pick'; B.tip = null; B.combos = 1;
  });
  try { await pg.waitForFunction(() => window.__sh.G.rects.foe_0, null, { timeout: 6000 }); }
  catch { await pg.screenshot({ path: path.join(ROOT, 'shots', `fel-${lang}-${enh}.png`) }); console.log('DBG', JSON.stringify(await ev(() => ({ s: window.__sh.G.screen, m: window.__sh.G.modal && (window.__sh.G.modal.id || window.__sh.G.modal.kind || Object.keys(window.__sh.G.modal)), r: Object.keys(window.__sh.G.rects) })))); throw new Error('ingen foe_0'); }
  await ev(() => {
    const { B, G } = window.__sh; const r = G.rects.foe_0;
    B.fx.push({ txt: 'COMBO ×2', x: r.x + r.w / 2, y: r.y - 16, t: B.t, col: '#f5c860', big: true });
    B.fx.push({ txt: '38', x: r.x + r.w / 2 + 4, y: r.y - 2, t: B.t, col: '#fff6d8', big: true });
  });
  await pg.waitForTimeout(120); await stilla(); await shot(); await gang();
  await ev(() => { window.__sh.G.go('map'); window.__sh.S.road = null; });

  // 2 nattkartan
  await shot();
  // 3 lägret
  await ev(() => window.__sh.G.go('camp')); await shot();
  // 4 Frostdalen: fyra följeslagare mot frostens varelser (nivåerna och gruppen gäller bara den här bilden)
  await ev(async () => {
    const { S, ST, G } = window.__sh, BT = await import('/js/battle.js'), { L } = await import('/js/i18n.js');
    window.__spar = JSON.stringify([S.heroes, S.party]);
    ST.addHero('uggla'); S.party = ['igel', 'groda', 'skramma', 'uggla'];
    for (const h of Object.values(S.heroes)) h.lvl = 15;
    G.modal = null; G.queue = [];
    BT.startBattle({ kind: 'daily', k: 1, n: 1, total: 4, region: 1, boss: false, title: L(['Frostvale', 'Frostdalen']), foes: ['frostvarg', 'isfjaril', 'snogolem'].map((k, i) => BT._battle.makeFoe(k, 15, i)), hp: null, onWin() {}, onLose() {} });
    BT.B.auto = false; BT.B.tip = null;
  });
  await strid(); await stilla(); await shot(); await gang();
  await ev(() => { const { S, G } = window.__sh; [S.heroes, S.party] = JSON.parse(window.__spar); S.road = null; G.modal = null; G.queue = []; G.go('map'); });
  // 5 Skuggälgen: sista mötet på vägen till Älgfallet
  await ev(() => { const { S, ST, G } = window.__sh; ST.startRoad(5, false); S.road.fight = 4; G.goRoad(); });
  await strid();
  await ev(() => { const { B } = window.__sh; B.foes[0].hp = Math.round(B.foes[0].max * 0.55); B.tip = null; B.foes[0].st.burn = 2; B.heroes[1].hp = Math.round(B.heroes[1].max * 0.5); });
  await pg.waitForTimeout(300); await stilla(); await shot(); await gang();
  await ev(() => { const { S, G } = window.__sh; S.road = null; G.go('camp'); });
  // 6 en följeslagare: Sir Bristle med träd och utrustning
  await ev(() => window.__sh.G.show('hero', { id: 'igel' })); await shot();
  await pg.close();
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
}
await br.close(); srv.close();
console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel');
process.exit(fel.length ? 1 : 0);
