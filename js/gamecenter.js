// Game Center i Lanternfolk: prestationer och topplistor via vårt eget Capacitor-plugin (jsName GameCenter,
// ios-linux/mall/GameCenterPlugin.swift). Id:na skapas i App Store Connect (asc/asc-gamecenter.mjs) och måste
// stämma med js/mal.js. Spelet väntar aldrig på Game Center: inloggningen sker tyst i bakgrunden, och den som
// inte är inloggad märker ingenting. Varje prestation skickas en gång, ett resultat bara när det slagit rekordet.
import { gcAchievements, gcScores } from './mal.js';

const MINNE = 'lanternfolk.gc';      // vad Game Center redan har fått (överlever omstart)
const FORSTA_FORSOK = 1500;          // ms efter start
const EFTER_PANEL = 4000;            // ms efter att Game Center-panelen öppnats (spelaren kan ha loggat in där)

// pluginet finns bara i appen; proven kan låna ut en attrapp via window.__gcTest
function plugin() {
  let iAppen = false;
  try { iAppen = !!window.Capacitor?.isNativePlatform?.(); } catch { iAppen = false; }
  const riktig = iAppen ? window.Capacitor?.Plugins?.GameCenter : null;
  return riktig || window.__gcTest || null;
}

function lasMinne() {
  let m = null;
  try { m = JSON.parse(localStorage.getItem(MINNE) || '{}'); } catch { m = null; }
  if (!m || typeof m !== 'object') m = {};
  if (!Array.isArray(m.done)) m.done = [];
  if (!m.best || typeof m.best !== 'object') m.best = {};
  return m;
}
const minne = lasMinne();
function sparaMinne() {
  try { localStorage.setItem(MINNE, JSON.stringify(minne)); } catch { /* lagringen full eller avstängd */ }
}

let inloggad = false;
let skickar = false;   // en omgång åt gången

export const gcAvailable = () => plugin() !== null;

// skicka det som är nytt sedan sist: upplåsta prestationer och förbättrade resultat
export async function gcCheck() {
  const gc = plugin();
  if (gc === null || !inloggad || skickar) return;
  skickar = true;
  try {
    let klara, poang;
    try {
      klara = gcAchievements() || [];
      poang = gcScores() || {};
    } catch { return; }
    for (const id of klara) {
      if (minne.done.includes(id)) continue;
      const svar = await gc.reportAchievement({ id, percent: 100 }).catch(() => null);
      if (svar && svar.ok) { minne.done.push(id); sparaMinne(); }
    }
    for (const [lista, varde] of Object.entries(poang)) {
      const ny = Math.floor(Number(varde) || 0);
      if (!(ny > (minne.best[lista] | 0))) continue;
      const svar = await gc.submitScore({ leaderboardId: lista, score: ny }).catch(() => null);
      if (svar && svar.ok) { minne.best[lista] = ny; sparaMinne(); }
    }
  } finally {
    skickar = false;
  }
}

async function loggaIn() {
  const gc = plugin();
  if (!gc) return;
  try {
    const svar = await gc.signIn();
    inloggad = !!(svar && svar.inloggad);
  } catch {
    inloggad = false;
  }
}
const loggaInOchSkicka = () => loggaIn().then(() => gcCheck());

// öppnar Game Center-panelen. → 'ok', 'login' (spelaren behöver logga in i Inställningar) eller 'none'
export async function gcShow() {
  const gc = plugin();
  if (!gc) return 'none';
  let svar;
  try { svar = await gc.show(); } catch { svar = null; }
  setTimeout(loggaInOchSkicka, EFTER_PANEL);
  const utloggad = svar != null && svar.ok === false && svar.inloggad === false;
  return utloggad ? 'login' : 'ok';
}

export function gcStart() {
  if (!plugin()) return;
  setTimeout(loggaInOchSkicka, FORSTA_FORSOK);
  // tillbaka i appen och fortfarande utloggad: försök igen
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || inloggad) return;
    loggaInOchSkicka();
  });
}
