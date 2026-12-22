// Bildremsa av anfallen: node tools/anfall.mjs → tools/out/anfall.png
import { chromium } from 'playwright'; import { startServer } from './serve.mjs'; import fs from 'node:fs';
const PORT = 9500 + Math.floor(Math.random() * 300), srv = await startServer(PORT), br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', (e) => console.log(e.message));
await pg.clock.install(); await pg.goto(`http://127.0.0.1:${PORT}/index.html?lang=sv&notch`); for (let i = 0; i < 20; i++) await pg.clock.runFor(100);
await pg.evaluate(async () => { const { S, ST, G, GUIDE_DONE } = window.__sh; S.guide = GUIDE_DONE; S.lit = 4; S.seen.auto = false; const B = await import('./js/battle.js'); window.B = B; B.startBattle({ kind: 'road', k: 3, n: 1, total: 4, region: 0, title: 'Prov', foes: ['varg', 'golem'].map((k, i) => B._battle.makeFoe(k, 9, i)), onWin() {}, onLose() {} }); });
await pg.clock.runFor(800); const P = async (n) => { const r = await pg.evaluate((n) => { const r = window.__sh.G.rects[n], c = document.getElementById('game'); return [(r.x + r.w / 2) * innerWidth / (c.width / (c.width / innerWidth > 0 ? 1 : 1)), 0, r.x + r.w / 2, r.y + r.h / 2, c.width, c.height]; }, n); return r; };
const bilder = []; const ta = async (n) => { for (let i = 0; i < n; i++) { bilder.push(await pg.screenshot({ clip: { x: 0, y: 330, width: 390, height: 190 } })); await pg.clock.runFor(80); } };
const slag = async (ab, tar) => { await pg.evaluate(({ ab, tar }) => { const B = window.B._battle.B; B.phase = 'pick'; void ab; void tar; }, { ab, tar }); };
void P; void slag;
await pg.evaluate(() => { window.B._battle.B.auto = true; }); await pg.clock.runFor(300); await ta(28);
fs.mkdirSync('tools/out/an', { recursive: true }); bilder.forEach((b, i) => fs.writeFileSync(`tools/out/an/${String(i).padStart(2, '0')}.png`, b)); await br.close(); srv.close();
