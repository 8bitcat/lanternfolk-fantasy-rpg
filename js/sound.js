// ==================================================================================================
//  Lanternfolks ljudmotor
// --------------------------------------------------------------------------------------------------
//  Effekter: audio/sfx/<namn>.m4a (CC0-ljud ur ljudbiblioteket och Lanternfolks egna AI-ljud ur gpu-kön).
//  Musik: audio/music/<namn>.m4a (lokala AI:n, ACE-Step). Miljöslingor: audio/amb/ eller appens egna filer.
//  Upplägg: en mixer med fem bussar (fx, musik, amb, glid, miljö), ett buffertlager som minns vad som
//  saknas, tre slingspelare (musik, bakgrund, glid) och miljölagren som tonas mot varandra.
//  Saknas en effektfil (404) hörs en kort syntton i stället, så att ett tryck aldrig blir tyst.
//  Laddas filen fortfarande vid första trycket spelas den när den kommit (inte synttonen).
// ==================================================================================================

// ---------- inställningarna (sparas i webbläsaren) ----------
const KEY = 'lanternfolk.ljud';
const val = { music: true, sfx: true, amb: true };
try { Object.assign(val, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* trasigt sparat värde: standard */ }
function sparaVal() {
  try { localStorage.setItem(KEY, JSON.stringify(val)); } catch { /* privat läge: strunta i det */ }
}
export const soundOn = () => val.sfx;
export const musicOn = () => val.music;
export const ambOn = () => val.amb;

// ---------- spelets ljudlistor ----------
// CC0-ljuden finns från start. Lanternfolks egna AI-ljud (ai-ljud/lf_kedja.sh) har egna namn; saknas ett
// sådant tar vi närmaste CC0-ljud (ALIAS) och sist en syntton.
const SFX = (
  'tap oppna stang fel hit zap arrow door coins chest depart return levelup equip fail success unlock buy gift heal ' +
  'slime lantern_lit sword thorn hop howl moth golem poof victory defeat village_lit oil recruit crit shield hoot ' +
  'frost roar lantern_beam heal_glow'
).split(' ');
const MUSIC = 'map camp battle boss village frost'.split(' ');
const ALIAS = Object.fromEntries(`
  slime:equip   lantern_lit:unlock  sword:hit     thorn:hit     hop:tap        howl:door     moth:zap
  golem:door    poof:success        victory:success  defeat:fail  village_lit:unlock  oil:coins
  recruit:levelup  crit:hit  shield:equip  hoot:heal  frost:zap  roar:door  lantern_beam:zap  heal_glow:heal
`.trim().split(/\s+/).map((par) => par.split(':')));
// låtar som inte finns än lånar en närliggande
const MUSIC_ALT = { frost: 'map', boss: 'battle', village: 'camp' };

const sfxFil = (n) => `audio/sfx/${n}.m4a`;
const TAP_FIL = sfxFil('tap'), BLIP_FIL = sfxFil('blip');

// ---------- mixern ----------
// Allt skapas vid första anropet efter ett tryck (iOS kräver det). Bussarna går var för sig till högtalaren.
const mix = {
  ctx: null,
  bus: { fx: null, musik: null, amb: null, glid: null, miljo: null },
  get nu() { return this.ctx.currentTime; },
  redo() {
    if (!this.ctx) {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        this.ctx = new Ctor();
        const startniva = { fx: 0.9, musik: 0, amb: 0, glid: 0, miljo: val.sfx && val.amb ? 1 : 0 };
        for (const namn of Object.keys(this.bus)) {
          const nod = this.ctx.createGain();
          nod.gain.value = startniva[namn];
          nod.connect(this.ctx.destination);
          this.bus[namn] = nod;
        }
      } catch { this.ctx = null; return false; }
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return true;
  },
  // mjuk förflyttning av en buss mot ett mål (tidskonstant tau sekunder)
  mot(nod, mal, tau) { nod.gain.setTargetAtTime(mal, this.nu, tau); },
  // en buffert en gång genom fx-bussen
  skott(buf, styrka, hastighet) {
    const kalla = this.ctx.createBufferSource(), amp = this.ctx.createGain();
    kalla.buffer = buf;
    kalla.playbackRate.value = hastighet;
    amp.gain.value = styrka;
    kalla.connect(amp);
    amp.connect(this.bus.fx);
    kalla.start();
  },
  // en oscillatorton genom fx-bussen; kurva(gainParam, start) formar volymen
  ton(form, hz, start, stopp, kurva) {
    const osc = this.ctx.createOscillator(), amp = this.ctx.createGain();
    osc.type = form;
    osc.frequency.value = hz;
    kurva(amp.gain, start);
    osc.connect(amp);
    amp.connect(this.bus.fx);
    osc.start(start);
    osc.stop(stopp);
  },
};

// ---------- buffertlagret ----------
// lagrade: sökväg → AudioBuffer. saknas: sökvägar som inte gick att få (404, tom fil, trasig avkodning).
// pagar: hämtningar som redan är på väg, så att två anrop delar samma hämtning.
const lagrade = new Map(), saknas = new Set(), pagar = new Map();
function hamta(url) {
  if (lagrade.has(url)) return Promise.resolve(lagrade.get(url));
  if (saknas.has(url)) return Promise.resolve(null);
  let p = pagar.get(url);
  if (!p) {
    p = laddaNer(url).finally(() => pagar.delete(url));
    pagar.set(url, p);
  }
  return p;
}
async function laddaNer(url) {
  try {
    const svar = await fetch(url);
    // iPhone: Capacitors filserver lämnar ljudfiler med status 0 (ok = false) fast innehållet kom fram
    // (APPLE-FEL.md, Beacon Beat 5c97e93). Därför räcker status 0, men filen får inte vara tom.
    const godkand = svar.ok || svar.status === 0;
    if (!godkand) throw new Error(`ljud ${svar.status}`);
    const data = await svar.arrayBuffer();
    if (!(data.byteLength > 0)) throw new Error('tom ljudfil');
    const buf = await mix.ctx.decodeAudioData(data);
    lagrade.set(url, buf);
    if (url === TAP_FIL && lager.size) miljo(miljoVill);   // AI-effekterna kom: miljön till sin vanliga nivå
    return buf;
  } catch {
    saknas.add(url);
    return null;
  }
}
export function preload() {
  if (!mix.redo()) return;
  SFX.forEach((n) => { hamta(sfxFil(n)); });
}

// ---------- reservtonerna ----------
// En rad per ljud: namn, vågform, sekunder per ton, styrka, frekvenser i följd (0 = kort paus).
const VAGFORM = { sq: 'square', tr: 'triangle', si: 'sine', sa: 'sawtooth' };
const TONTABELL = `
  tap          sq  .025  .035   900
  oppna        tr  .05   .06    392 523
  stang        tr  .05   .06    523 392
  fel          sq  .08   .05    150 120
  note_tear    sa  .03   .03    1800 0 1200
  door         sq  .08   .05    110 90 130
  coins        sq  .04   .05    1568 2093 1760
  chest        tr  .07   .09    392 523 784 1047
  depart       tr  .07   .08    330 440 554 659
  return       tr  .08   .09    523 659 784 1047
  levelup      si  .08   .1     784 988 1175 1568
  equip        sq  .04   .05    660 440
  fail         tr  .12   .07    392 349 311 262
  success      tr  .09   .1     523 659 784 1047 1319
  unlock       si  .1    .1     523 784 1047 1568 2093
  buy          tr  .08   .09    1047 1319 1568
  gift         tr  .08   .1     523 784 1047 1568
  board_new    sq  .03   .05    220 0 220
  quill        sa  .015  .012   3000 0 2600
  heal         si  .07   .07    440 660 880
  bark_knight  sq  .08   .05    180 150
  bark_witch   si  .1    .05    500 400 300
  bark_thief   sq  .05   .04    600 700 600
  bark_archer  si  .07   .05    1200 1600
  bark_priest  si  .15   .05    330 392
  bark_smith   sq  .06   .06    140 0 140
  hit          sq  .04   .03    220 140
  zap          tr  .03   .035   880 1320 1760
  arrow        sa  .02   .03    1400 700
`;
const SYN = {};
for (const rad of TONTABELL.trim().split('\n')) {
  const [namn, form, steg, niva, ...hz] = rad.trim().split(/\s+/);
  SYN[namn] = [VAGFORM[form], hz.map(Number), Number(steg), Number(niva)];
}
SYN.klick = SYN.tap;   // klick är bara ett annat namn på tap

function syntEffekt(namn, styrka) {
  const spec = SYN[namn];
  if (!spec) return;
  const [form, toner, steg, niva] = spec;
  const bas = mix.nu;
  toner.forEach((hz, i) => {
    if (!hz) return;
    const start = bas + i * steg;
    mix.ton(form, hz, start, start + steg * 2, (g, t) => {
      g.setValueAtTime(0, t);
      g.linearRampToValueAtTime(niva * styrka, t + 0.005);
      g.exponentialRampToValueAtTime(0.0008, t + steg * 1.8);
    });
  });
}

// ---------- effekterna ----------
// Minsta tid (ms) mellan två likadana effekter; quill kommer varje bildruta medan sagan skrivs fram.
const SPARR = { quill: 110, tap: 40, hit: 60, zap: 60, arrow: 60 };
const SPARR_STD = 25;
// Slumpad tonhöjd (±andel) så att täta effekter inte låter som samma inspelning gång på gång.
const SVAJ = { tap: 0.06, quill: 0.12, hit: 0.08, zap: 0.06, arrow: 0.08, coins: 0.05, equip: 0.05, bark_smith: 0.04 };
const VANTA_MAX = 350;   // ms: kom filen senare än så efter trycket hoppar vi över den
const sistSpelad = new Map();

// Reserven: närmaste CC0-ljud (ALIAS), annars synttonen.
function reserv(namn, styrka, hastighet) {
  const ers = ALIAS[namn];
  if (!ers) { syntEffekt(namn, styrka); return; }
  const fil = sfxFil(ers), buf = lagrade.get(fil);
  if (buf) mix.skott(buf, styrka, hastighet);
  else if (saknas.has(fil)) syntEffekt(ers, styrka);
  else hamta(fil).then((b) => { if (b) mix.skott(b, styrka, hastighet); else syntEffekt(ers, styrka); });
}

export function play(name, vol = 1, rate = 1) {   // effekt efter namn (se SFX)
  if (!val.sfx || !mix.redo()) return;
  const namn = name === 'klick' ? 'tap' : name;
  const tryck = performance.now();
  const forra = sistSpelad.has(namn) ? sistSpelad.get(namn) : -Infinity;
  if (tryck - forra < (SPARR[namn] || SPARR_STD)) return;
  sistSpelad.set(namn, tryck);
  let hastighet = rate;
  if (SVAJ[namn]) hastighet *= 1 + SVAJ[namn] * (2 * Math.random() - 1);
  const fil = sfxFil(namn), buf = lagrade.get(fil);
  if (buf) return void mix.skott(buf, vol, hastighet);
  if (saknas.has(fil)) return void reserv(namn, vol, hastighet);
  // första trycket: filen är på väg. Spela den om den hinner fram, annars reserven om den saknas.
  hamta(fil).then((b) => {
    if (!b) reserv(namn, vol, hastighet);
    else if (performance.now() - tryck < VANTA_MAX) mix.skott(b, vol, hastighet);
  });
}

// ---------- figurernas röst ----------
// Medan texten skrivs fram: en kort stavelse (audio/sfx/blip.m4a) i figurens tonläge med slumpad tonhöjd,
// så att det blir ett mjukt mummel. Syntton bara om filen saknas.
const ROST = { lag: { fart: 0.75, hz: 150 }, mellan: { fart: 1, hz: 250 }, hog: { fart: 1.3, hz: 380 } };
let blipSenast = 0;
export function blip(pitch = 'mellan') {   // pitch: lag | mellan | hog
  if (!val.sfx || !mix.redo()) return;
  const t = performance.now();
  if (t - blipSenast < 70) return;
  blipSenast = t;
  const rost = ROST[pitch] || ROST.mellan;
  const buf = lagrade.get(BLIP_FIL);
  if (buf) return void mix.skott(buf, 0.8, rost.fart * (0.88 + 0.24 * Math.random()));
  if (!saknas.has(BLIP_FIL)) return void hamta(BLIP_FIL);   // tyst tills filen har kommit
  const start = mix.nu;
  mix.ton('triangle', rost.hz * (0.9 + 0.25 * Math.random()), start, start + 0.06, (g, s) => {
    g.setValueAtTime(0.028, s);
    g.exponentialRampToValueAtTime(0.001, s + 0.05);
  });
}

// ---------- slingspelarna (musik, bakgrund, glid) ----------
// En slinga i taget per spelare. Byte: den gamla tonas ut och stoppas, den nya tonas in när den laddats.
function slingspelare({ buss, vol, fordrojning, intoning, pa }) {
  return {
    namn: null, kalla: null, vol,
    get buss() { return mix.bus[buss]; },
    async byt(namn, fil, reservFil) {
      if (this.namn === namn) return;
      this.namn = namn;
      if (!mix.redo()) return;
      const nod = this.buss;
      nod.gain.cancelScheduledValues(mix.nu);
      mix.mot(nod, 0, 0.25);
      const gammal = this.kalla;
      this.kalla = null;
      if (gammal) setTimeout(() => { try { gammal.stop(); } catch { /* redan stoppad */ } }, 900);
      if (!namn) return;
      let buf = await hamta(fil);
      if (!buf && reservFil) buf = await hamta(reservFil);
      if (!buf || this.namn !== namn) return;
      const kalla = mix.ctx.createBufferSource();
      kalla.buffer = buf;
      kalla.loop = true;
      kalla.connect(nod);
      kalla.start(mix.nu + fordrojning);
      this.kalla = kalla;
      nod.gain.setTargetAtTime(pa() ? this.vol : 0, mix.nu + intoning.efter, intoning.tau);
    },
    // efter av/på-knappen
    folj(on, tau) { if (mix.ctx) mix.mot(this.buss, on && this.kalla ? this.vol : 0, tau); },
  };
}
const spelare = {
  musik: slingspelare({ buss: 'musik', vol: 0.34, fordrojning: 0.6, intoning: { efter: 0.6, tau: 0.5 }, pa: () => val.music }),
  amb: slingspelare({ buss: 'amb', vol: 0.3, fordrojning: 0.6, intoning: { efter: 0.6, tau: 0.5 }, pa: () => val.sfx }),
  glid: slingspelare({ buss: 'glid', vol: 0.5, fordrojning: 0, intoning: { efter: 0.02, tau: 0.08 }, pa: () => val.sfx }),
};
export const music = (name) => {
  const ers = MUSIC_ALT[name];
  return spelare.musik.byt(name, `audio/music/${name}.m4a`, ers && `audio/music/${ers}.m4a`);
};
export const ambience = (name) => spelare.amb.byt(name, sfxFil(name));
// glidslingan: går så länge stenen rör sig, loopOff() tonar ut den
export function loopOn(name, vol = 0.5) {
  spelare.glid.vol = vol;
  spelare.glid.byt(name, sfxFil(name));
}
export function loopOff() { spelare.glid.byt(null, null); }
export function setMusic(on) {
  val.music = !!on;
  sparaVal();
  spelare.musik.folj(on, 0.2);
}
export function setSfx(on) {
  val.sfx = !!on;
  sparaVal();
  miljoBussFolj();
  spelare.amb.folj(on, 0.2);
  spelare.glid.folj(on, 0.1);
}

// ---------- miljön: lager på lager (godkänt 16 dec, se BESLUT.md 2026-12-17) ----------
// Flera lager samtidigt (brasan + värdshuset i salen, landsbygden + branden i uppdragsvyn).
// miljo({namn: andel}) tonar in de nämnda lagren (2 s), tonar ut övriga (1,5 s) och flyttar nivån mjukt
// på de som redan spelar. Filerna ligger på -23 LUFS (tools/miljoljud.mjs). Nivå = andel × MILJO när
// AI-effekterna finns, annars × MILJO_SYNT (syntljuden är 10–20 dB svagare). Uppmätt med tools/miljo-niva.mjs:
// miljön ska ligga 10–14 dB under effekterna. Saknas en fil blir lagret tyst (ingen syntton).
// Egen av-knapp (Mer → Miljöljud), och tyst även när Ljud är av.
export const MILJO = {          // 17 dec, med effektfilerna
  brasa: 0.3,
  tavern: 0.15,
  landsbygd: 0.17,
  brand: 0.17,
  lager: 0.26,
};
export const MILJO_SYNT = {     // 17 dec: salen −12 dB, striden −10 dB
  brasa: 0.08,
  tavern: 0.04,
  landsbygd: 0.034,
  brand: 0.028,
  lager: 0.07,
};
export const miljoNiva = (n, ai = lagrade.has(TAP_FIL)) => (ai ? MILJO : MILJO_SYNT)[n] || 0;

// Filkandidater per lager i tur och ordning. En kandidat med s: 1 (Sonniss) får inte ligga på webben eller i
// självuppdateringen: den läses först ur appens egna filer (tillägget Miljo, res/miljo i app-skalet), sedan
// ur audio/amb/. Annars tar nästa (CC0-)kandidat över, så att en självuppdatering ger ljud och inte tystnad.
const MILJO_FIL = {   // lager → kandidater
  brasa: [{ f: 'brasa_oppen_spis' }],
  tavern: [{ f: 'tavern_medeltid' }],
  landsbygd: [{ f: 'bondgard_djur' }],
  brand: [{ f: 'lagereld' }],
  lager: [{ f: 'lagereld' }],
};
let appMapp;   // undefined = inte frågat än, null = tillägget finns inte
async function appensFil(f) {
  if (appMapp === undefined) {
    appMapp = null;
    try {
      const tillagg = window.Capacitor?.Plugins?.Miljo;
      const svar = tillagg?.sokvag ? await tillagg.sokvag() : null;
      if (svar?.sokvag) appMapp = String(svar.sokvag).replace(/\/?$/, '/');
    } catch { /* inget tillägg: webben */ }
  }
  if (!appMapp) return null;
  return window.Capacitor.convertFileSrc(`file://${appMapp}${f}.m4a`);
}
async function miljoBuffert(n) {
  for (const kand of MILJO_FIL[n] || []) {
    const ur = [kand.s ? await appensFil(kand.f) : null, `audio/amb/${kand.f}.m4a`];
    for (const url of ur) {
      if (!url) continue;
      const buf = await hamta(url);
      if (buf) return { buf, url };
    }
  }
  return { buf: null, url: null };
}

const lager = new Map();   // namn → { src, g, vol, fil }
let miljoVill = {};   // senast önskade andelar
function miljoBussFolj() {
  if (mix.bus.miljo) mix.mot(mix.bus.miljo, val.sfx && val.amb ? 1 : 0, 0.25);
}
// linjär toning av ett lagers gain från nuvarande värde
function tona(param, mal, t, sek) {
  param.cancelScheduledValues(t);
  param.setValueAtTime(param.value, t);
  param.linearRampToValueAtTime(mal, t + sek);
}
export function miljo(andel = {}) {   // { lagernamn: andel 0–1 }
  miljoVill = andel;   // minns önskan till unlock()
  if (!mix.ctx) return;   // före första trycket: unlock() tar det som önskats
  const t = mix.nu;
  const mal = {};
  for (const [n, k] of Object.entries(andel)) mal[n] = Number((miljoNiva(n) * k).toFixed(4));
  // ut: lager som inte längre önskas
  for (const [n, L] of [...lager]) {
    if (mal[n] > 0) continue;
    lager.delete(n);   // borta ur listan direkt, ljudet tonar ut
    tona(L.g.gain, 0, t, 1.5);
    setTimeout(() => { try { if (L.src) L.src.stop(); L.g.disconnect(); } catch { /* redan borta */ } }, 1700);
  }
  // in eller ny nivå
  for (const [n, vol] of Object.entries(mal)) {
    if (!MILJO_FIL[n] || !(vol > 0)) continue;
    const fanns = lager.get(n);
    if (fanns) {
      if (Math.abs(fanns.vol - vol) > 0.001) {
        fanns.vol = vol;
        if (fanns.src) tona(fanns.g.gain, vol, t, 1.5);
      }
      continue;
    }
    const L = { src: null, g: mix.ctx.createGain(), vol, fil: undefined };
    L.g.gain.value = 0;
    L.g.connect(mix.bus.miljo);
    lager.set(n, L);
    miljoBuffert(n).then(({ buf, url }) => {
      if (lager.get(n) !== L) return;            // bytt eller borttaget medan filen laddades
      if (!buf) { lager.delete(n); return; }     // ingen fil: tyst
      const kalla = mix.ctx.createBufferSource();
      kalla.buffer = buf;
      kalla.loop = true;
      kalla.connect(L.g);
      const t0 = mix.nu + 0.05;
      kalla.start(t0, Math.random() * buf.duration * 0.8);   // olika startläge varje gång
      L.src = kalla;
      L.fil = url;
      L.g.gain.setValueAtTime(0, t0);
      L.g.gain.linearRampToValueAtTime(L.vol, t0 + 2);
    });
  }
}
export function setAmb(on) {
  val.amb = !!on;
  sparaVal();
  miljoBussFolj();
}
export const _miljo = () => ({
  bus: mix.bus.miljo ? mix.bus.miljo.gain.value : null,
  lager: Array.from(lager, ([n, L]) => ({ n, vol: L.vol, gain: L.g.gain.value, spelar: Boolean(L.src), fil: L.fil })),
});

// ---------- start och bakgrund ----------
// iPhone släpper inte fram ljud förrän spelaren har tryckt en gång
export function unlock() {
  if (!mix.redo()) return;
  preload();
  miljo(miljoVill);
}
document.addEventListener('visibilitychange', () => {
  const c = mix.ctx;
  if (!c) return;
  (document.hidden ? c.suspend() : c.resume()).catch(() => {});
});
export const _sound = { SFX, MUSIC, SYN, bufs: lagrade, missing: saknas };
