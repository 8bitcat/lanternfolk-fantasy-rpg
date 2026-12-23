// Balansprovet: en ny spelare i 390×844 spelar vägarna med autostriden (guiden hoppas över, den provas i spelprov.mjs), höjer nivåer
// mellan mötena och tar bilder av träningen, reträtten med vana, butiken och erbjudandet. Sedan samma rutor för en gammal sparfil.
//   node tools/balansprov.mjs [språk] [minuter speltid] [gammal sparfil.json]     → shots/balans/<språk>-*.png
import fs from 'node:fs'; import { chromium } from 'playwright'; import { startServer } from './serve.mjs';
const [LANG = 'sv', MIN = '10', GAMMAL] = process.argv.slice(2), PORT = 9950 + Math.floor(Math.random() * 40); fs.mkdirSync('shots/balans', { recursive: true });
const srv = await startServer(PORT), br = await chromium.launch(), fel = [];
async function sida(spar) {
  const c = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true }), pg = await c.newPage();
  if (process.env.VISA) pg.on('console', (m) => m.type() === 'log' && console.log(m.text()));
  pg.on('pageerror', (e) => fel.push(e.message)); pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::/.test(m.text())) fel.push(m.text()); });
  await c.route('**/lanternfolk.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' })); await c.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  if (spar) await c.addInitScript((s) => { if (!localStorage.getItem('lanternfolk.save')) localStorage.setItem('lanternfolk.save', s); }, spar);
  await pg.goto(`http://127.0.0.1:${PORT}/index.html?lang=${LANG}&notch&testkop`); await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 60000 }); await pg.waitForTimeout(500); return { c, pg };
}
const bild = async (pg, n) => { await pg.waitForTimeout(400); await pg.screenshot({ path: `shots/balans/${LANG}-${n}.png` }); };
const visa = (pg, m, d) => pg.evaluate(([a, b]) => { const { G } = window.__sh; G.modal = null; G.queue = []; if (a === 'camp' || a === 'shop' || a === 'map') G.go(a); else G.show(a, b); }, [m, d]);
const { c, pg } = await sida();
const r = await pg.evaluate(async (min) => {
  const sh = window.__sh, { S, ST, G } = sh; S.guide = 99; window.__fart = 8; const t0 = G.t, tid = () => Math.round((G.t - t0) / 6) / 10, logg = [], slut = min * 60; let sist = 0, lit = 0, upp = 0, forl = 0, f0 = 0;
  const vila = (ms) => new Promise((k) => setTimeout(k, ms));
  while (G.t - t0 < slut) {
    if (sh.B && G.screen === 'battle' && !G.modal) { sh.B.auto = true; }
    else if (!G.walk) { const m = G.modal, d = G.mdata; if (m === 'win') { G.close(); G.modal = null; d.next(); } else { if (m === 'lost') { forl++; logg.push(`${tid()} min: förlust`); } if (m) { G.modal = null; G.queue = []; G.go('map'); } for (let g = 0; g < 20; g++) { const id = S.party.slice().sort((a, b) => S.heroes[a].lvl - S.heroes[b].lvl)[0]; if (S.oil < ST.stepCost(id)) break; G.upgrade(id); upp++; if (!f0) { f0 = 1; logg.push(`${tid()} min: första uppgraderingen`); } } S.party.forEach(ST.autoEquip); if (S.lit !== lit) { lit = S.lit; logg.push(`${tid()} min: by ${lit}`); } G.goRoad(); } }
    if (G.modal && sh.B) { const d = G.mdata; if (G.modal === 'win') { G.modal = null; G.queue = []; d.next(); } }
    if (G.t - t0 - sist > 30) { sist = G.t - t0; console.log(tid(), G.screen, G.modal, G.walk ? 'går' : '', S.road ? S.road.k + ':' + S.road.fight : '', sh.B ? sh.B.phase + ' r' + sh.B.round + ' ' + sh.B.foes.map((f) => f.hp) : ''); }
    await vila(30);
  }
  window.__fart = 1; const lage = { screen: G.screen, modal: G.modal, walk: !!G.walk, B: sh.B && { ph: sh.B.phase, t: sh.B.t, end: sh.B.endT, ended: sh.B.ended, round: sh.B.round, foes: sh.B.foes.map((f) => f.key + f.hp), auto: sh.B.auto }, road: S.road }; return { lage, logg, upp, forl, niva: S.party.map((i) => S.heroes[i].lvl + '.' + (S.heroes[i].p || 0)), lit: S.lit, balans8: JSON.parse(localStorage.getItem('balans8') || 'null') };
}, +MIN);
console.log(JSON.stringify(r, null, 1));
// rutorna
const stall = () => { const { S, ST, G } = window.__sh; G.modal = null; G.queue = []; S.road = null; S.lit = 8; S.oil = 700; for (const id of ['ekorre', 'rav', 'gravling']) ST.addHero(id); S.heroes.igel.lvl = 16; S.heroes.igel.p = 1; S.heroes.groda.lvl = 15; S.heroes.groda.p = 2; S.heroes.skramma.lvl = 15; S.heroes.skramma.p = 0; S.offers.startkaravan = Date.now(); S.van = { k: 9, n: 4 }; };
await pg.evaluate(stall); await visa(pg, 'camp'); await bild(pg, '1-lagret');
await pg.evaluate(() => window.__sh.G.upgrade('skramma')); await bild(pg, '2-tranat'); await visa(pg, 'hero', { id: 'igel' }); await bild(pg, '3-hjalte');
await visa(pg, 'lost', { rounds: 5, vana: 0.12 }); await bild(pg, '4-retratt'); await pg.evaluate(() => { window.__sh.S.oil = 20; }); await visa(pg, 'lost', { rounds: 5, vana: 0.12 }); await bild(pg, '5-retratt-olja');
await visa(pg, 'shop'); await bild(pg, '6-butik'); await visa(pg, 'offer', { k: 'startkaravan' }); await bild(pg, '7-erbjudande'); await visa(pg, 'map'); await bild(pg, '8-karta');
await pg.evaluate(() => { const { S, G } = window.__sh; S.lit = 14; G.mapPage = 2; }); await bild(pg, '9-karta-by15'); await c.close();
if (GAMMAL) { const s = JSON.stringify(JSON.parse(fs.readFileSync(GAMMAL, 'utf8')).save), g = await sida(s); await g.pg.evaluate(() => { window.__sh.G.modal = null; window.__sh.G.queue = []; }); await bild(g.pg, 'gammal'); console.log('gammal sparfil:', JSON.stringify(await g.pg.evaluate(() => { const { S } = window.__sh; return { bal: S.bal, lit: S.lit, oil: S.oil, road: S.road?.k }; }))); await g.c.close(); }
console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel'); await br.close(); srv.close(); process.exit(fel.length ? 1 : 0);
