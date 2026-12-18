// Balansprov: en gratisspelare med autostrid genom alla byar. Mellan försöken: samla lägret (3 h), höj nivåer jämnt,
// köp bästa utrustningen i senaste byn och ta på den. Skriver hur många försök och timmar varje by tog.
// node tools/balans.mjs [--timmar 3]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const TIM = +arg('timmar', 3);
const PORT = 9500 + Math.floor(Math.random() * 300);
const srv = await startServer(PORT);
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 390, height: 844 } });
const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
await pg.route('**/lanternfolk.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.goto(`http://127.0.0.1:${PORT}/index.html?lang=sv`);
await pg.waitForFunction(() => window.__sh?.ready);
await pg.evaluate(() => { const { S, persist } = window.__sh; S.guide = 99; persist(); window.__fart = 40; });
const ev = (f, a) => pg.evaluate(f, a);
const res = {}; let hours = 0;
const prep = () => ev(([tim]) => {
  const { S, ST, skip } = window.__sh;
  skip(tim * 3600e3); ST.collectCamp();
  // köp: bästa vapen/amulett i senaste byns affär om det är bättre än det de har (max 40 % av oljan)
  // höj alltid den lägsta i gruppen
  for (let g = 0; g < 200; g++) { const id = S.party.slice().sort((a, b) => S.heroes[a].lvl - S.heroes[b].lvl)[0]; if (!ST.upgrade(id)) break; }
  for (const id of S.party) ST.autoEquip(id);
}, [TIM]);
for (let tries = 0; tries < 400; tries++) {
  const st = await ev(() => ({ lit: window.__sh.S.lit, road: !!window.__sh.S.road }));
  if (st.lit >= 10) break;
  const k = st.lit + 1;
  res[k] ||= { forsok: 0, forlust: 0, timmar: 0 };
  res[k].forsok++;
  await ev(() => { const { G } = window.__sh; G.modal = null; G.queue = []; G.goRoad(); });
  let out = '';
  for (let f = 0; f < 8 && !out; f++) {
    await ev(() => { const B = window.__sh.B; if (B) { B.auto = true; B.speed = 2; } });
    await pg.waitForFunction(() => !!window.__sh.G.modal, null, { timeout: 120000 }).catch(() => { out = 'tid'; });
    const m = await ev(() => window.__sh.G.modal);
    if (m === 'win') { await ev(() => { const { G } = window.__sh; const d = G.mdata; G.modal = null; G.queue = []; d.next(); }); continue; }
    out = m;
  }
  if (out === 'lit') { res[k].tand = true; continue; }
  res[k].forlust++;
  await prep(); hours += TIM; res[k].timmar += TIM;
}
const fin = await ev(() => { const { S } = window.__sh; return { lit: S.lit, oil: S.oil, lv: Object.fromEntries(S.party.map((id) => [id, S.heroes[id].lvl])), wins: S.stats.wins, losses: S.stats.losses }; });
console.log(JSON.stringify(res, null, 0));
console.log(JSON.stringify(fin), 'timmar i lägret:', hours);
console.log(errs.length ? errs.join('\n') : 'inga fel');
await br.close(); srv.close();
