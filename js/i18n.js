// Lanternfolks språk. Texterna i spelet skrivs som par [engelska, svenska] och L() väljer rätt.
// Övriga språk har en ordlista i js/i18n/<id>.js (export default { "English text": "översättning" }) där den
// engelska texten är nyckeln; saknas en översättning visas engelskan. {0}, {1} … ersätts med argumenten.
// Språket bestäms innan något annat laddas (top-level await), och ett byte laddar om sidan.
//   ?lang=fr   tvingar fram ett språk (prov och skärmbilder)
// Bara språk med latinska bokstäver, eftersom pixeltypsnittet (js/font.js) ritar dem (BESLUT.md 2026-12-14).

// id och namn på språket självt, i menyns ordning
const SPRAKLISTA = `
  en English | sv Svenska | de Deutsch | fr Français | es Español | it Italiano | pt Português | nl Nederlands |
  da Dansk | nb Norsk | fi Suomi | pl Polski | tr Türkçe | id Bahasa Indonesia | ms Bahasa Melayu`;
export const LANGS = SPRAKLISTA.split('|').map((post) => {
  const rent = post.trim();
  const glipa = rent.indexOf(' ');
  return [rent.slice(0, glipa), rent.slice(glipa + 1)];
});

const SPARAT = 'lanternfolk.sprak';
const finns = (id) => LANGS.some(([kod]) => kod === id);
// webbläsarens kod → vår: norska varianter blir bokmål, gamla "in" är indonesiska
const ALIAS = { __proto__: null, no: 'nb', nn: 'nb', in: 'id' };

function valjSprak() {
  try {
    const fraga = new URLSearchParams(location.search).get('lang');
    if (fraga && finns(fraga)) return fraga;
  } catch { /* ingen adress */ }
  try {
    const sparat = localStorage.getItem(SPARAT);
    if (sparat && finns(sparat)) return sparat;
  } catch { /* lagring avstängd */ }
  const onskade = typeof navigator === 'undefined' ? [] : navigator.languages || [navigator.language];
  for (const tagg of onskade || []) {
    const bas = String(tagg || '').toLowerCase().split('-')[0];
    const kod = ALIAS[bas] || bas;
    if (finns(kod)) return kod;
  }
  return 'en';
}

export const LANG = typeof window === 'undefined' ? 'en' : valjSprak();

// ordlistan för språk utöver engelska och svenska
let ordlista = {};
if (LANG !== 'en' && LANG !== 'sv') {
  try {
    const modul = await import(`./i18n/${LANG}.js`);
    ordlista = modul.default || {};
  } catch (e) {
    console.warn('språket saknas:', LANG, e?.message);
  }
}

export function langName(id = LANG) {
  const post = LANGS.find(([kod]) => kod === id) || LANGS[0];
  return post[1];
}

// spara valet och ladda om utan ?lang, så att det sparade valet gäller
export function setLang(l) {
  if (l === LANG || !finns(l)) return;
  try { localStorage.setItem(SPARAT, l); } catch { /* lagring avstängd */ }
  try {
    const adress = new URL(location.href);
    adress.searchParams.delete('lang');
    location.replace(adress.toString());
  } catch {
    location.reload();
  }
}

function oversatt(par) {
  if (LANG === 'sv') return par[1];
  if (LANG === 'en') return par[0];
  return ordlista[par[0]] ?? par[0];
}

export function L(p, ...a) {
  let s = Array.isArray(p) ? oversatt(p) : String(p ?? '');
  for (let i = 0; i < a.length; i += 1) s = s.split(`{${i}}`).join(String(a[i]));
  return s;
}
