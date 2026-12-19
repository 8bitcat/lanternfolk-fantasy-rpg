// Spelprov: kör första flödet som en ny spelare i iPhone-storlek (guiden, första vägen, lägret) och tar bilder av
// varje steg i shots/spel/. Sedan varje skärm och ruta. node tools/spelprov.mjs [--lang sv] [--w 390 --h 844]
import { chromium } from 'playwright';
import { mkdirSync, rmSync } from 'node:fs';
import { startServer } from './serve.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const LANG = arg('lang', 'sv'), W = +arg('w', 390), H = +arg('h', 844);
const PORT = 9100 + Math.floor(Math.random() * 400);
const srv = await startServer(PORT);
rmSync('shots/spel', { recursive: true, force: true }); mkdirSync('shots/spel', { recursive: true });
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: false });
const errs = []; pg.on('pageerror', (e) => errs.push('PAGE ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n'))); pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::/.test(m.text())) errs.push(m.text()); });
await pg.route('**/lanternfolk.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[{"kod":"222333","namn":"Mossy Owl","rang":3,"streak":4,"inne":true}]}' }));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.goto(`http://127.0.0.1:${PORT}/index.html?lang=${LANG}&notch&testkop`);
await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 8000 });
await pg.waitForTimeout(600);
let n = 0;
const shot = async (name) => { await pg.waitForTimeout(300); await pg.screenshot({ path: `shots/spel/${String(++n).padStart(2, '0')}-${name}.png` }); };
const ev = (f, a) => pg.evaluate(f, a);
const tapRect = async (name) => {
  for (let i = 0; i < 30; i++) {
    const p = await ev((nm) => { const { G, V } = window.__sh; const r = G.rects[nm]; if (!r) return null; const cv = document.getElementById('game'), b = cv.getBoundingClientRect(); return { x: b.left + (r.x + r.w / 2) * b.width / V.W, y: b.top + (r.y + r.h / 2) * b.height / V.H }; }, name);
    if (p) { await pg.mouse.click(p.x, p.y); await pg.waitForTimeout(250); return true; }
    await pg.waitForTimeout(200);
  }
  errs.push('saknar yta ' + name); return false;
};
const guide = () => ev(() => window.__sh.S.guide);
const want = async (g, what) => { const x = await guide(); if (x !== g) errs.push(`guiden: väntade steg ${g} efter ${what}, fick ${x}`); };
const waitFor = (f, ms = 30000) => pg.waitForFunction(f, null, { timeout: ms }).catch(() => errs.push('tidsgräns: ' + f.toString().slice(0, 80)));

await shot('karta-guide');
await tapRect('go'); await want(1, 'Gå'); await shot('strid-start');
await tapRect('hero_groda'); await want(2, 'Mossa'); await shot('strid-mossa');
await tapRect('ab_slime'); await want(3, 'Slem');
await tapRect('foe_0'); await want(4, 'vargen');
await waitFor(() => window.__sh.B?.phase === 'pick' && window.__sh.G.rects.hero_igel);
await pg.waitForTimeout(400); await shot('strid-slem');
await tapRect('hero_igel'); await want(5, 'Sir Tagg');
await tapRect('ab_roll'); await want(6, 'Taggrulle');
await tapRect('foe_0'); await pg.waitForTimeout(500); await shot('strid-kombination');
if ((await guide()) === 7) { await tapRect('tipNext'); }
await want(8, 'förklaringen');
// resten av vägen med autostrid och 4× fart
await ev(() => { window.__fart = 4; });
for (let i = 0; i < 8; i++) {
  // karavanen vandrar 0,8 s på kartan innan mötet börjar (a5)
  await waitFor(() => !!window.__sh.B || !!window.__sh.G.modal, 8000);
  await ev(() => { const B = window.__sh.B; if (B) B.auto = true; });
  await waitFor(() => !!window.__sh.G.modal, 60000);
  const m = await ev(() => window.__sh.G.modal);
  if (m === 'win') { if (i === 0) await shot('seger'); await ev(() => { const { G } = window.__sh; const d = G.mdata; G.close(); while (G.modal === 'notis') G.close(); d.next(); }); continue; }
  break;
}
await ev(() => { window.__fart = 1; });
let m = await ev(() => window.__sh.G.modal);
if (m === 'lit') { await pg.waitForTimeout(1200); await shot('by-tand'); await ev(() => { const { G } = window.__sh; const d = G.mdata; G.close(); G.afterLit(d); }); }
else errs.push('ingen tänd by, ruta: ' + m + ' lit=' + (await ev(() => window.__sh.S.lit)));
while ((m = await ev(() => window.__sh.G.modal))) { await shot('ruta-' + m); await ev(() => window.__sh.G.close()); }
await shot('karta-tand');
await tapRect('tab_camp'); await want(9, 'Lägret'); await shot('lagret-guide');
await ev(() => window.__sh.skip(2 * 3600e3));
await tapRect('lantern'); await want(10, 'lyktan'); await shot('lagret-samlat');
await tapRect('up_igel'); await want(11, 'uppgradering');
await tapRect('tab_map'); await want(12, 'Karta'); await shot('karta-klar');
// varje skärm och ruta
for (const s of ['camp', 'shop', 'friends']) { await ev((x) => window.__sh.G.go(x), s); await shot('skarm-' + s); }
await ev(() => window.__sh.G.go('map'));
for (const [mm, d] of [['hero', { id: 'igel' }], ['items', { id: 'igel', slot: 'w' }], ['village', { k: 1 }], ['gift', null], ['daily', null], ['giant', null], ['offer', { k: 'startkaravan' }], ['more', null], ['how', null], ['ach', null], ['lang', null], ['notis', null], ['recruit', { id: 'ekorre' }], ['lost', {}], ['flerspel', null]]) {
  await ev(([a, b]) => { const { G } = window.__sh; G.modal = null; G.queue = []; G.show(a, b); }, [mm, d]);
  await shot('ruta-' + mm);
}
await ev(() => { const { G } = window.__sh; G.modal = null; G.queue = []; });
// köp i testläget
await ev(() => window.__sh.G.go('shop')); await tapRect('buy_startkaravan'); await pg.waitForTimeout(500); await shot('kop-startkaravan');
const st = await ev(() => { const S = window.__sh.S; return { oil: S.oil, lit: S.lit, party: S.party, heroes: Object.keys(S.heroes), wins: S.stats.wins, guide: S.guide }; });
console.log(JSON.stringify(st));
console.log(errs.length ? 'FEL:\n' + errs.join('\n') : 'inga fel');
await br.close(); srv.close();
process.exit(errs.length ? 1 : 0);
