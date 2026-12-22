// arkprov: node tools/hj.mjs ut.png "m=hjaltar&ids=igel,groda&c=2&z=4"
import { chromium } from 'playwright'; import { startServer } from './serve.mjs';
const PORT = 9100 + Math.floor(Math.random() * 700), srv = await startServer(PORT), br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1900, height: 1300 } });
pg.on('pageerror', (e) => console.log(e.message, (e.stack || '').split('\n')[1]));
await pg.goto(`http://127.0.0.1:${PORT}/tools/sc.html?v=${process.argv[3]}`); await pg.waitForFunction(() => window.klar, null, { timeout: 6000 }).catch(() => console.log('inte klar'));
await (await pg.$('#game')).screenshot({ path: process.argv[2] }); await br.close(); srv.close();
