// Notiserna (grundreglerna: lokala påminnelser + push från min egen server lanternfolk.8bitcat.io).
// - Lokalt, schemalagt när appen går i bakgrunden: «lägrets lykta är full» när den blir det, dagens väg och gåva nästa
//   dag vid den tid man brukar spela (texterna roterar) och en sista efter 3 och 7 dagar. Högst 2 per dag utöver
//   lyktan, aldrig 21–08, och ingenting efter 14 dagar utan appen.
// - Frågan ställs efter första segern: först spelets egen ruta (modals.js «notis»), sedan Apples.
// - Pushkoden går till servern via vanner.reg({ token }) – servern säger till när en vän skickat en gåva.
import { L, LANG } from './i18n.js';
import { S, nick, campFullAt, campOil, campCap } from './state.js';
import { VILLAGES, LAST_VILLAGE } from './data.js';
import { vanner } from './vanner.js';

const KEY = 'lanternfolk.notis';
const plugins = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins || {} : {}; } catch { return {}; } };
const TESTN = (() => { try { return new URLSearchParams(location.search).has('testnotis'); } catch { return false; } })();
const LN = () => plugins().LocalNotifications || (TESTN ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }) } : null);
const PN = () => plugins().PushNotifications || null;
const DAY = 864e5;
const IDS = { knock: 401, back3: 403, back7: 404, camp: 410 };
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
function read() { try { return { asked: false, token: '', hour: 18, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { asked: false, token: '', hour: 18 }; } }
const N = read();
const persistN = () => { try { localStorage.setItem(KEY, JSON.stringify(N)); } catch { /* ok */ } };

export const KNOCKS = [
  ['A new daily road has appeared in the dark. The caravan is ready!', 'En ny väg har dykt upp i mörkret. Karavanen är redo!'],
  ['Your daily gift is waiting by the camp fire.', 'Dagens gåva väntar vid lägerelden.'],
  ['Sir Bristle polished his spikes. Twice. He wants to walk on.', 'Sir Tagg har putsat taggarna. Två gånger. Han vill gå vidare.'],
  ['Mossa brewed something bubbly. She says it is for the road.', 'Mossa har kokat något bubblande. Hon säger att det är till vägen.'],
  ['The Night Giant was seen near the camp. Can your caravan beat it this week?', 'Nattjätten har setts nära lägret. Klarar karavanen den den här veckan?'],
  ['A dark village is waiting for its lantern. The villagers watch the road.', 'En mörk by väntar på sin lykta. Byborna spanar längs vägen.'],
];
function allowed(ms) { const d = new Date(ms); if (d.getHours() >= 21) { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } else if (d.getHours() < 8) d.setHours(9, 0, 0, 0); return d.getTime(); }
const at = (daysAhead, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + daysAhead); d.setHours(h, m, 0, 0); return d.getTime(); };

// alla notiser som borde ligga i kö just nu: [{ id, prio, t, body }]
export function plan(t = Date.now()) {
  const out = [], h = Math.min(20, Math.max(9, N.hour | 0));
  const dayNo = Math.floor(t / DAY);
  // lägrets lykta: när den är full (räknas inte mot taket på två per dag, men flyttas ut ur natten)
  if (campOil() < campCap()) out.push({ id: IDS.camp, prio: -1, t: campFullAt(), body: L(['The camp lantern is full: {0} oil waiting!', 'Lägrets lykta är full: {0} olja väntar!'], campCap()) });
  out.push({ id: IDS.knock, prio: 1, t: at(1, h, 5), body: L(KNOCKS[(dayNo + 1) % KNOCKS.length]) });
  const next = Math.min(LAST_VILLAGE, S.lit + 1);
  out.push({ id: IDS.back3, prio: 2, t: at(3, h, 5), body: S.lit < LAST_VILLAGE ? L(['{0} is still dark. Your companions are waiting by the fire.', '{0} är fortfarande mörk. Följeslagarna väntar vid elden.'], L(VILLAGES[next].n)) : L(['Every lantern burns, but the Night Giant is back. Come and meet it!', 'Alla lyktor brinner, men Nattjätten är tillbaka. Kom och möt den!']) });
  out.push({ id: IDS.back7, prio: 2, t: at(7, h, 5), body: L(['The camp lantern is burning low. Come back and light the way!', 'Lägrets lykta brinner lågt. Kom tillbaka och lys upp vägen!']) });
  for (const n of out) { n.t = allowed(n.t); n.title = 'Lanternfolk'; }
  const perDay = new Map(), keep = [];
  for (const n of out.sort((a, b) => a.prio - b.prio)) { if (n.prio < 0) { keep.push(n); continue; } const d = new Date(n.t).toDateString(), k = perDay.get(d) || 0; if (k < 2) { perDay.set(d, k + 1); keep.push(n); } }
  return keep.filter((n) => n.t > t && n.t < t + 14 * DAY).sort((a, b) => a.t - b.t);
}
async function granted() { const ln = LN(); if (!ln) return false; try { return (await ln.checkPermissions())?.display === 'granted'; } catch { return false; } }
async function clearLocal() { const ln = LN(); if (!ln?.cancel) return; try { await ln.cancel({ notifications: Object.values(IDS).map((id) => ({ id })) }); } catch { /* ok */ } }
async function schedule() {
  const ln = LN(); if (!ln?.schedule || N.on === false || !(await granted())) return;
  try {
    await clearLocal();
    const list = plan();
    if (list.length) await ln.schedule({ notifications: list.map((n) => ({ id: n.id, title: n.title, body: n.body, extra: { djup: n.id === IDS.camp ? 'lager' : 'karta' }, schedule: { at: new Date(n.t), allowWhileIdle: true } })) });
  } catch (e) { console.warn('notiser:', e?.message || e); }
}
// servern får veta att vi finns (och pushkoden om lov getts); anropas vid start och när appen kommer fram
export function tellServer() {
  try { vanner.reg({ namn: nick(), sprak: LANG, rang: S.lit | 0, streak: S.stats.giftRow | 0, ...(N.token ? { token: N.on === false ? null : N.token } : {}) }); } catch { /* inget nät */ }
}
async function registerPush() {
  const pn = PN(); if (!pn) return;
  try { const p = await pn.checkPermissions(); if (p?.receive === 'prompt') await pn.requestPermissions(); if ((await pn.checkPermissions())?.receive === 'granted') await pn.register(); } catch { /* ok */ }
}
// Apples ruta, en gång (efter spelets egen ruta)
export async function askOnce() {
  const ln = LN(); if (N.asked) return;
  N.asked = true; persistN();
  if (!ln) return;
  try { if ((await ln.checkPermissions())?.display === 'prompt') { const r = await ln.requestPermissions(); st8(r?.display === 'granted' ? 'notis_ja' : 'notis_nej'); } } catch { /* ok */ }
  registerPush();
}
export const canAsk = () => !N.asked && !!LN();
export function declineAsk() { N.asked = true; N.on = false; persistN(); st8('notis_nej'); }
export const notisOn = () => N.asked && N.on !== false;
export function setNotis(on) {
  N.on = !!on; persistN();
  if (on && !N.asked) askOnce(); else if (on) registerPush();
  if (!on) clearLocal();
  tellServer();
}
export function startNotify(onOpen) {
  const ln = LN(), pn = PN();
  N.hour = new Date().getHours(); persistN();
  if (ln?.addListener) ln.addListener('localNotificationActionPerformed', () => { st8('notis_oppnad'); onOpen?.('karta'); });
  if (pn?.addListener) {
    pn.addListener('registration', (tok) => { if (tok?.value) { N.token = tok.value; persistN(); tellServer(); } });
    pn.addListener('pushNotificationActionPerformed', (a) => { st8('notis_oppnad'); onOpen?.(a?.notification?.data?.djup || 'karta'); });
    if (N.asked && N.on !== false) registerPush();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) schedule(); else { clearLocal(); tellServer(); } });
  clearLocal(); tellServer();
}
export const _notis = { N, plan };
