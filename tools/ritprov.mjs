// Rittid per bild, offline-start och en film av anfallet: node tools/ritprov.mjs
import { chromium } from 'playwright'; import { startServer } from './serve.mjs'; import fs from 'node:fs';
const PORT = 9500 + Math.floor(Math.random() * 300), srv = await startServer(PORT), br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu'] });
const c = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await c.newPage(), errs = [], ute = [];
pg.on('pageerror', (e) => errs.push(e.message)); 
await c.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith(`http://127.0.0.1:${PORT}`)) return r.continue(); ute.push(u); return r.abort(); });
await pg.goto(`http://127.0.0.1:${PORT}/index.html?lang=sv&notch`); await pg.waitForFunction(() => window.__sh?.ready);
console.log(await pg.evaluate(async () => {
  const A = await import('./js/art.js'), H = await import('./js/data.js'), ut = {}, t = (n, f) => { const a = performance.now(); f(); ut[n] = Math.round(performance.now() - a); };
  for (const r of [0, 1, 2]) { t('strid' + r, () => A.sceneBg(201, 91, r, true)); t('karta' + r, () => A.mapBg(203, r)); }
  t('läger', () => A.campBg(203)); t('byar', () => { for (let k = 0; k < 16; k++) A.villageSpr(true, false, 0, k); });
  t('hjältar', () => { for (const id of Object.keys(H.HEROES)) for (let f = 0; f < 7; f++) A.heroSpr(id, f); }); t('varelser', () => { for (const k of ['wolf', 'moth', 'golem', 'wisp', 'bat', 'stag', 'warden', 'giant', 'serpent', 'crab', 'jelly', 'kelp']) for (let f = 0; f < 3; f++) A.foeSpr(k, f); });
  return JSON.stringify(ut);
}));
console.log('utan nät:', ute.length, 'anrop stoppade; fel:', errs.join(' | ') || 'inga');
await br.close(); srv.close();
