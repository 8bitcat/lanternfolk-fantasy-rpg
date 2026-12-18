// Granskningsbilden för köpen: butiken i spelet, iPhone 1242×2208 (414×736 × 3), JPEG. node tools/iapbild.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import { execFileSync } from 'child_process';
const PORT = 9800 + Math.floor(Math.random() * 100), srv = await startServer(PORT);
const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 414, height: 736 }, deviceScaleFactor: 3 });
await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
await pg.addInitScript(() => { localStorage.setItem('lanternfolk.save', JSON.stringify({ guide: 99, lit: 3, oil: 640, heroes: { igel: { lvl: 5, w: 'w1', c: '' }, groda: { lvl: 5, w: '', c: '' }, skramma: { lvl: 4, w: '', c: '' }, ekorre: { lvl: 4, w: '', c: '' } }, party: ['igel', 'groda', 'skramma'], gift: { i: 1, last: '2099-01-01' } })); });
await pg.goto(`http://127.0.0.1:${PORT}/index.html?lang=en`);
await pg.waitForFunction(() => window.__sh?.ready);
await pg.evaluate(() => window.__sh.G.go('shop'));
await pg.waitForTimeout(800);
await pg.screenshot({ path: 'app/store/iap/granskning.png' });
execFileSync('python', ['-c', "from PIL import Image\nImage.open('app/store/iap/granskning.png').convert('RGB').save('app/store/iap/granskning.jpg',quality=92)\nimport os; os.remove('app/store/iap/granskning.png')"]);
console.log('✓ app/store/iap/granskning.jpg');
await br.close(); srv.close();
