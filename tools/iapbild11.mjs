// Granskningsbilder för köpen i 1.1 (iPhone 1242×2208, JPEG): node tools/iapbild11.mjs
//   app/store/iap/olja11.jpg – butiken med Säck och Tunna lyktolja (p5)
//   app/store/iap/vagn.jpg   – rutan Karavanens utseende i Lägret (p6)
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import { execFileSync } from 'child_process';
const PORT = 9800 + Math.floor(Math.random() * 100), srv = await startServer(PORT);
const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 414, height: 736 }, deviceScaleFactor: 3 });
await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
await pg.goto(`http://127.0.0.1:${PORT}/index.html?lang=en`);
await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 30000 });
await pg.evaluate(() => { const { S, ST, GUIDE_DONE } = window.__sh; S.guide = GUIDE_DONE; S.lit = 3; S.oil = 640; S.seen.wagonTip = 1; ST.fillParty(); window.__sh.persist(); });
const jpg = (n) => execFileSync('python', ['-c', `from PIL import Image\nImage.open('app/store/iap/${n}.png').convert('RGB').save('app/store/iap/${n}.jpg',quality=92)\nimport os; os.remove('app/store/iap/${n}.png')`]);
await pg.waitForTimeout(5000); await pg.evaluate(() => { window.__sh.G.toasts = []; window.__sh.G.go('shop'); }); await pg.waitForTimeout(600);
const b = await pg.evaluate(() => { const r = document.getElementById('game').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.7]; });
await pg.mouse.move(b[0], b[1]); await pg.mouse.down(); for (let i = 1; i <= 12; i++) await pg.mouse.move(b[0], b[1] - 210 * i / 12); await pg.mouse.up(); await pg.waitForTimeout(1200);
await pg.screenshot({ path: 'app/store/iap/olja11.png' }); jpg('olja11');
await pg.evaluate(() => { const { G } = window.__sh; G.go('camp'); G.modal = null; G.queue = []; G.show('look'); }); await pg.waitForTimeout(800);
await pg.screenshot({ path: 'app/store/iap/vagn.png' }); jpg('vagn');
console.log('✓ app/store/iap/olja11.jpg, vagn.jpg');
await br.close(); srv.close();
