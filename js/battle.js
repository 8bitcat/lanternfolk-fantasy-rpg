// Striden: turordnad, från sidan. Gruppen står till vänster med sina lyktor, nattvarelserna till höger.
// Varje runda: spelaren trycker på en hjälte (den som står på tur är redan vald), en förmåga och ett mål. När alla
// hjältar har gjort sitt slår nattvarelserna. Kombinationer: Grodhäxans slem + Igelkottens taggrulle = dubbel skada.
// Statusar: slem, glöd (brinner), skrämd/fryst (hoppar över), sover, taggsköld, marschvisa (+35 %), härdad (−30 %),
// spräckt (+50 %). Autostrid och 2× fart för den som vill (konceptets risk: turordning kan kännas långsam).
import { V, PAL, rect, text, textW, meter, panel, band, shadow, blit, blitF } from './gfx.js';
import { hit, button, iconButton } from './ui.js';
import { wrap, LINE } from './font.js';
import * as A from './art.js';
import { G, say1 } from './app.js';
import { L } from './i18n.js';
import { play } from './sound.js';
import { HEROES, ENEMIES, VILLAGES, villageLv, DAILY_FOES, COMBOS, COMBO_OIL } from './data.js';
import { S, persist, stat, has, rng, usePotion, roadVana } from './state.js';

export let B = null;
const SCN = A.BATTLE_H;
// tre steg i trädet påverkar förmågorna
const STEP2 = { igel: 0, groda: 1, skramma: 0, uggla: 1, ekorre: 0, rav: 0, gravling: 0, flimmer: 0, isbjorn: 0, snohare: 0 };
const STEP4 = { igel: [2, 1], groda: [2, 1], skramma: [2, 2], uggla: [2, 1], ekorre: [2, 1], rav: [2, 1], gravling: [2, 1], flimmer: [2, 1], isbjorn: [2, 1], snohare: [2, 1] };
const HP_GROW = 0.14, ATK_GROW = 0.11;

// ---------------------------------------------------------------- uppställning
function makeFoe(key, lv, i) {
  const E = ENEMIES[key], g = lv - 1;
  // växer lite snabbare än linjärt, så att Frostdalen kräver att gruppen byggs upp (balans.mjs)
  const hp = Math.round(E.hp * (1 + HP_GROW * g + 0.004 * g * g));
  return { key, kind: E.kind, name: E.n, tag: E.tag, ai: E.ai, boss: !!E.boss, lv, hp, max: hp, atk: Math.round(E.atk * (1 + ATK_GROW * g + 0.003 * g * g)), def: E.def + Math.floor(g / 4), spd: E.spd, st: {}, i, turn: 0, flash: -9, dx: 0 };
}
// fiendegrupp för ett möte. k = byn vägen leder till, n = mötets nummer, last = sista mötet (boss på bossvägar)
export function foesFor(k, n, last, seed) {
  const v = VILLAGES[k], r = rng(seed), lv = villageLv(k) + (last ? 1 : 0);
  if (last && v.boss) return [makeFoe(v.boss, lv, 0), makeFoe(v.foes[0], lv - 1, 1)];
  // guidens första möte: en skuggvarg som slemmet och taggrullen fäller tillsammans (m1)
  if (k === 1 && n === 0) { const f = makeFoe('varg', lv, 0); f.hp = f.max = 18; return [f]; }
  const count = k === 1 && n === 0 ? 1 : k <= 2 ? 2 : Math.min(3, 2 + (r() < 0.45 + n * 0.1 ? 1 : 0));
  return Array.from({ length: count }, (_, i) => makeFoe(v.foes[Math.floor(r() * v.foes.length)], lv, i));
}
function makeHero(id, hpLeft, vana = 0) {
  const s = stat(id); if (vana) { s.hp = Math.round(s.hp * (1 + vana)); s.atk = Math.round(s.atk * (1 + vana)); }
  const hp = hpLeft == null ? s.hp : Math.max(0, Math.min(s.hp, hpLeft));
  return { id, hp, max: s.hp, atk: s.atk, def: s.def, spd: s.spd, cd: [0, 0, 0], st: {}, acted: false, flash: -9, dx: 0, down: hp <= 0 };
}
// opts: { kind: 'road'|'daily'|'giant', k, n, total, foes, region, title, hp, onWin, onLose }
export function startBattle(opts) {
  B = {
    ...opts, heroes: S.party.map((id) => makeHero(id, opts.hp?.[id], opts.vana)), foes: opts.foes, round: 1,
    phase: 'pick', sel: -1, ab: -1, anim: null, fx: [], t: 0, combos: 0, msg: null, auto: !!S.seen.auto, speed: S.seen.speed || 1, endT: 0, slept: [],
  };
  if (B.heroes.every((h) => h.down)) B.heroes.forEach((h) => { h.hp = Math.ceil(h.max * 0.3); h.down = false; });
  // m3: efter guiden förklaras Auto, 2× och drycken, en lapp per strid
  if (!G.guideOn?.()) { const k = ['auto', 'speed', 'potion'].find((q) => !S.seen['tip_' + q]); if (k) { B.tip = k; S.seen['tip_' + k] = 1; persist(); } }
  nextHero();
  G.go('battle');
}

// ---------------------------------------------------------------- regler
const alive = (list) => list.filter((u) => !u.down);
const canAct = (h) => !h.down && !h.acted && !(h.st.stun > 0) && !(h.st.sleep > 0);
function nextHero() {
  if (B.phase === 'won' || B.phase === 'lost') return;
  const i = B.heroes.findIndex(canAct);
  if (i < 0) { B.sel = -1; B.ab = -1; startEnemyTurn(); return; }
  B.sel = i; B.ab = -1; B.phase = 'pick';
}
export const abOf = (h, i) => HEROES[h.id].ab[i];
function cdOf(id, i) { const a = HEROES[id].ab[i]; let c = a.cd || 0; if (has(id, 4) && STEP4[id][0] === i) c = Math.max(0, c - STEP4[id][1]); return c; }
function power(h, i) { let m = 1; if (has(h.id, 2) && STEP2[h.id] === i) m *= 1.25; if (has(h.id, 3) && ((h.id === 'ekorre' && i === 1) || (h.id === 'flimmer' && i === 1) || (h.id === 'snohare' && i === 1))) m *= 1.3; if (has(h.id, 3) && h.id === 'uggla' && i === 0) m *= 1.8; return m; }
const dur = (id, base) => base + (has(id, 3) && ['groda', 'skramma', 'rav', 'gravling', 'isbjorn'].includes(id) ? 1 : 0);
function damage(att, tgt, mult, o = {}) {
  let base = att.atk * mult * (att.st.cheer > 0 ? 1.35 : 1) * (att.st.howl > 0 ? 1.3 : 1);
  let d = o.pierce ? base : Math.max(base * 0.25, base - tgt.def * 0.6);
  if (tgt.st.brk > 0) d *= 1.5;
  if (tgt.st.ward > 0) d *= 0.7;
  if (tgt.st.guard > 0) d *= 0.5;
  let combo = false, crit = false;
  if (o.combo && tgt.st[o.combo] > 0) { d *= 2; combo = true; }
  if (o.shadowX && tgt.tag === 'shadow') d *= o.shadowX;
  const critP = att.id === 'ekorre' && has('ekorre', 5) ? 0.2 : 0.08;
  if (o.canCrit !== false && Math.random() < critP) { d *= 1.5; crit = true; }
  d *= 0.9 + Math.random() * 0.2;
  return { d: Math.max(1, Math.round(d)), combo, crit };
}
// a3: tal på samma figur staplas uppåt i stället för ovanpå varandra
function pushNum(f) { const near = B.fx.filter((q) => q.txt && Math.abs(q.x - f.x) < 12 && B.t - q.t < 0.7).length; f.y -= near * 10; B.fx.push(f); }
function hurt(u, d, side, o = {}) {
  u.hp = Math.max(0, u.hp - d); u.flash = B.t;
  // a2: den som träffas studsar bakåt och blinkar vitt; kombinationer och tunga slag skakar scenen och fryser bilden ett ögonblick
  u.kb = B.t; u.kbDir = side === 'h' ? -1 : 1;
  if (o.combo) { B.stop = 0.15; B.shake = B.t; } else if (o.heavy) B.shake = B.t;
  if (u.st.sleep > 0) { u.st.sleep = 0; }
  const [x, y] = side === 'h' ? heroPos(B.heroes.indexOf(u)) : foePos(B.foes.indexOf(u)), up = side === 'h' ? 40 : Math.min(58, A.foeSize(u.kind)[1] * 0.8);
  B.fx.push({ x, y: y - Math.round(up * 0.5), slag: 1, t: B.t });
  pushNum({ x, y: y - up, txt: String(d), col: o.combo ? PAL.mossa : o.crit ? PAL.lykt2 : side === 'h' ? PAL.rod0 : PAL.vit, t: B.t, big: o.combo || o.crit });
  if (o.combo) B.fx.push({ x, y: y - up - 22, txt: L(['COMBO ×2!', 'KOMBO ×2!']), col: PAL.mossa, t: B.t, big: true, keep: true });
  if (u.hp <= 0 && !u.down) { u.down = true; if (side === 'f') { play('poof', 0.8); for (let k = 0; k < 6; k++) B.fx.push({ x: x + (k - 3) * 3, y: y - 10, star: k % 3, t: B.t, vx: (k - 3) * 9, vy: -20 - k * 4 }); } else play('defeat', 0.4); }
}
function heal(u, n) {
  if (u.down) return 0;
  const before = u.hp; u.hp = Math.min(u.max, u.hp + Math.round(n));
  const [x, y] = heroPos(B.heroes.indexOf(u));
  if (u.hp > before) { for (let k = 0; k < 5; k++) B.fx.push({ x: x + (k - 2) * 7, y: y - 8 - (k % 2) * 8, star: 2, t: B.t, vx: 0, vy: -26 - k * 3 }); }
  if (u.hp > before) pushNum({ x, y: y - 40, txt: '+' + (u.hp - before), col: PAL.gras0, t: B.t });
  return u.hp - before;
}
function addSt(u, k, n) { u.st[k] = Math.max(u.st[k] || 0, n); }

// hjältens förmåga mot ett mål (index i foes eller heroes, -1 = alla/själv)
function heroAct(hi, ai, ti) {
  const h = B.heroes[hi], a = abOf(h, ai), m = power(h, ai);
  h.acted = true; h.cd[ai] = cdOf(h.id, ai) + 1;
  if (a.snd) play(a.snd, 0.8);
  const ranged = a.t !== 'enemy' || ['beam', 'feather', 'arrow', 'aim', 'spark', 'snowball', 'slime'].includes(a.id);
  B.anim = { who: 'h', i: hi, abId: a.id, t: B.t, d: 0.62, hitAt: 0.32, ranged, beam: a.id === 'beam' || a.id === 'spark', ti, tside: a.t === 'ally' ? 'h' : 'f', done: false,
    apply: () => {
      if (a.t === 'enemy') {
        const f = B.foes[ti]; if (!f || f.down) return;
        if (a.m) { const r = damage(h, f, a.m * m, { combo: a.combo, shadowX: a.shadowX, pierce: a.pierce }); hurt(f, r.d, 'f', r); if (r.combo) comboHit(h, a, f); }
        if (a.fx === 'slime') { addSt(f, 'slime', dur(h.id, 2) + 1); }
        if (a.fx === 'stun' && !f.down) { addSt(f, 'stun', 1); if (f.boss) f.st.stun = 0; }
        if (a.fx === 'break') addSt(f, 'brk', 3);
        if (h.id === 'igel' && f.st.guard) { /* ingen */ }
      } else if (a.t === 'all') {
        for (const f of alive(B.foes)) {
          if (a.m) { const r = damage(h, f, a.m * m, { canCrit: false, combo: a.combo }); hurt(f, r.d, 'f', r); if (r.combo) comboHit(h, a, f); }
          if (a.fx === 'burn' && !f.down) addSt(f, 'burn', dur(h.id, 2) + 1);
          if (a.fx === 'sleep' && !f.down && !f.boss) addSt(f, 'sleep', 2);
          if (a.fx === 'stun' && !f.down && !f.boss) addSt(f, 'stun', 1);
        }
      } else if (a.t === 'ally') {
        const t = B.heroes[ti]; if (!t) return;
        if (a.revive && t.down) { t.down = false; t.hp = 0; heal(t, Math.max(t.max * 0.5, h.atk * a.heal * m * 0.5)); }
        else heal(t, h.atk * a.heal * m);
      } else if (a.t === 'party') {
        for (const t of alive(B.heroes)) {
          if (a.heal) heal(t, h.atk * a.heal * m);
          if (a.fx === 'cheer') { addSt(t, 'cheer', dur(h.id, 2) + 1); if (has('rav', 5)) heal(t, t.max * 0.15); }
          if (a.fx === 'ward') addSt(t, 'ward', dur(h.id, 2) + 1);
        }
      } else if (a.t === 'self') {
        if (a.fx === 'guard') addSt(h, 'guard', 3);
      }
    } };
}
// AI för autostriden: läk den som behöver, slem före taggrulle, alla-förmågor mot flera, annars starkaste
function autoPick(h) {
  const ab = HEROES[h.id].ab, foes = alive(B.foes), party = alive(B.heroes);
  const ready = (i) => h.cd[i] <= 0;
  const weakest = party.slice().sort((p, q) => p.hp / p.max - q.hp / q.max)[0];
  const downed = B.heroes.find((x) => x.down);
  for (let i = 0; i < 3; i++) {
    const a = ab[i]; if (!ready(i)) continue;
    if (a.revive && downed) return [i, B.heroes.indexOf(downed)];
    if (a.t === 'party' && a.heal && party.filter((p) => p.hp < p.max * 0.6).length >= 2) return [i, -1];
    if (a.t === 'ally' && weakest && weakest.hp < weakest.max * 0.5) return [i, B.heroes.indexOf(weakest)];
  }
  // s3: en redo kombination mot en fiende som har rätt märke går först
  const cbI = ab.findIndex((a) => a.combo);
  if (cbI >= 0 && ready(cbI)) { const ab0 = ab[cbI], hitF = foes.find((f) => f.st[ab0.combo] > 0); if (hitF) return [cbI, ab0.t === 'all' ? -1 : B.foes.indexOf(hitF)]; }
  const slimeI = ab.findIndex((a) => a.fx === 'slime');
  const hasRoller = B.heroes.some((x) => !x.down && HEROES[x.id].ab.some((a) => a.combo === 'slime'));
  const target = foes.slice().sort((p, q) => (p.boss ? 1 : 0) - (q.boss ? 1 : 0) || p.hp - q.hp)[0];   // hjälparna först, sedan bossen
  if (slimeI >= 0 && hasRoller && !target.st.slime) return [slimeI, B.foes.indexOf(target)];
  for (let i = 2; i >= 0; i--) { const a = ab[i]; if (!ready(i)) continue; if (a.fx === 'sleep' && !foes.some((f) => !f.boss && !f.st.sleep)) continue; /* en boss kan inte sova */ if (a.t === 'all' && (foes.length >= 2 || a.fx)) return [i, -1]; if (a.fx === 'cheer' || a.fx === 'ward') { if (!party.some((p) => p.st[a.fx] > 0) && foes.length) return [i, -1]; continue; } if (a.t === 'self' && (foes.length >= 2 || foes[0]?.boss) && !h.st.guard) return [i, -1]; }
  const dmgI = [2, 0].find((i) => ready(i) && ab[i].t === 'enemy' && ab[i].m >= 1) ?? 0;
  return [ab[dmgI].t === 'enemy' ? dmgI : 0, B.foes.indexOf(target)];
}

// ---------------------------------------------------------------- nattvarelsernas tur
function startEnemyTurn() { B.phase = 'enemy'; B.ei = 0; B.wait = B.t + 0.25; }
function foeTarget() {
  const party = alive(B.heroes), guard = party.find((h) => h.st.guard > 0);
  if (guard) return guard;
  // föredra de svagare lite oftare
  return party.slice().sort((p, q) => p.hp - q.hp)[Math.random() < 0.55 ? 0 : Math.floor(Math.random() * party.length)];
}
function foeAct(fi) {
  const f = B.foes[fi]; f.turn++;
  const party = alive(B.heroes); if (!party.length) return;
  let mode = 'hit';
  if (f.ai === 'howl' && !f.st.howl && Math.random() < 0.3) mode = 'howl';
  if (f.ai === 'dust' && Math.random() < 0.3) mode = 'dust';
  if (f.ai === 'slam' && f.turn % 2 === 0) mode = 'slam';
  if (f.ai === 'drain') mode = 'drain';
  if (f.ai === 'freeze' && Math.random() < 0.3) mode = 'freeze';
  if (f.boss) mode = f.turn % 3 === 0 ? 'slam' : f.turn % 4 === 2 && alive(B.foes).length < 3 && f.kind !== 'warden' ? 'summon' : f.kind === 'warden' && f.turn % 4 === 2 ? 'freeze' : 'hit';
  const t = foeTarget();
  play(ENEMIES[f.key].snd || 'hit', 0.6);
  B.anim = { who: 'f', i: fi, t: B.t, d: 0.62, hitAt: 0.32, ranged: mode === 'howl' || mode === 'summon' || mode === 'dust' || mode === 'freeze', ti: B.heroes.indexOf(t), tside: 'h', mode, done: false,
    apply: () => {
      if (mode === 'howl') { addSt(f, 'howl', 3); B.msg = { txt: L(['{0} howls and grows stronger!', '{0} ylar och blir starkare!'], L(f.name)), t: B.t }; return; }
      if (mode === 'summon') { const minion = f.kind === 'stag' ? 'varg' : f.kind === 'serpent' ? 'krabba' : 'fladder';   /* s4: Tidvattenormen kallar krabbor */ const nf = makeFoe(minion, Math.max(1, f.lv - 2), B.foes.length); nf.enter = B.t; B.foes.push(nf); B.msg = { txt: L(['{0} calls for help!', '{0} kallar på hjälp!'], L(f.name)), t: B.t }; return; }
      if (mode === 'slam') { for (const h of alive(B.heroes)) { const r = damage(f, h, f.boss ? 0.7 : 0.6, { canCrit: false }); hurt(h, r.d, 'h', { heavy: true }); thorns(h, f); } play('golem', 0.6); return; }
      if (mode === 'dust') { addSt(t, 'sleep', 2); const r = damage(f, t, 0.5, { canCrit: false }); hurt(t, r.d, 'h'); t.st.sleep = 2; B.msg = { txt: L(['{0} fell asleep!', '{0} somnade!'], L(HEROES[t.id].name)), t: B.t }; return; }
      if (mode === 'freeze') { const r = damage(f, t, 0.6, { canCrit: false }); hurt(t, r.d, 'h'); if (!t.down) { addSt(t, 'stun', 2); B.msg = { txt: L(['{0} is frozen!', '{0} är frusen!'], L(HEROES[t.id].name)), t: B.t }; } return; }
      const r = damage(f, t, f.boss ? 1.2 : 1, { canCrit: !f.boss }); hurt(t, r.d, 'h', { ...r, heavy: f.boss }); thorns(t, f);
      if (mode === 'drain' && !f.down) { f.hp = Math.min(f.max, f.hp + Math.round(r.d * 0.5)); }
    } };
}
function thorns(h, f) { if (h.id === 'igel' && h.st.guard > 0 && has('igel', 3) && !f.down) { hurt(f, Math.max(1, Math.round(h.atk * 0.4)), 'f'); } }
function endRound() {
  for (const f of alive(B.foes)) { if (f.st.burn > 0) hurt(f, Math.max(1, Math.round(f.max * 0.07)), 'f'); }
  for (const u of [...B.heroes, ...B.foes]) { for (const k of Object.keys(u.st)) { u.st[k]--; if (u.st[k] <= 0) delete u.st[k]; } }
  for (const h of B.heroes) { h.acted = false; h.cd = h.cd.map((c) => Math.max(0, c - 1)); }
  B.round++;
  if (!check()) nextHero();
}
function check() {
  if (!alive(B.foes).length) { B.phase = 'won'; B.endT = B.t; play('victory'); return true; }
  if (!alive(B.heroes).length) { B.phase = 'lost'; B.endT = B.t; play('defeat'); return true; }
  return false;
}

// ---------------------------------------------------------------- tid
function tick(dt) {
  if (B.stop > 0) { B.stop -= dt; return; }   // a2: kombinationen fryser bilden 0,15 s
  B.t += dt;
  B.fx = B.fx.filter((f) => B.t - f.t < 1.1);
  if (B.anim) {
    const a = B.anim, p = (B.t - a.t) / a.d;
    if (!a.done && p >= a.hitAt / a.d * a.d && B.t - a.t >= a.hitAt) { a.done = true; a.apply(); }
    if (B.t - a.t >= a.d) { B.anim = null; if (check()) return; if (B.phase === 'enemy') { B.ei++; B.wait = B.t + 0.12; } else nextHero(); }
    return;
  }
  if (B.phase === 'won' || B.phase === 'lost') { if (B.t - B.endT > 1.1 && !B.ended && !G.holdEnd?.()) { B.ended = true; finish(); } return; }
  if (B.phase === 'enemy') {
    if (B.t < B.wait) return;
    while (B.ei < B.foes.length && (B.foes[B.ei].down || B.foes[B.ei].st.stun > 0 || B.foes[B.ei].st.sleep > 0)) {
      const f = B.foes[B.ei];
      if (!f.down && (f.st.stun > 0 || f.st.sleep > 0)) { const [x, y] = foePos(B.ei); B.fx.push({ x, y: y - 44, txt: f.st.sleep ? 'Zzz' : '!?', col: PAL.natt0, t: B.t }); }
      B.ei++;
    }
    if (B.ei >= B.foes.length) { endRound(); return; }
    foeAct(B.ei);
    return;
  }
  if (B.auto && B.phase === 'pick' && B.sel >= 0 && B.t - (B.autoT || 0) > 0.28) {
    B.autoT = B.t; const h = B.heroes[B.sel]; const [ai, ti] = autoPick(h); heroAct(B.sel, ai, ti);
  }
}
function finish() {
  const hp = Object.fromEntries(B.heroes.map((h) => [h.id, h.down ? 0 : h.hp]));
  if (B.phase === 'won') B.onWin?.({ hp, combos: B.combos, rounds: B.round });
  else B.onLose?.({ rounds: B.round });
}

// ---------------------------------------------------------------- spelarens tryck
function chooseAb(i) {
  if (B.phase !== 'pick' && B.phase !== 'target') return;
  const h = B.heroes[B.sel]; if (!h) return;
  if (h.cd[i] > 0) { play('fel'); say1(L(['{0} must wait {1} more round(s).', '{0} måste vänta {1} runda till.'], L(abOf(h, i).n), h.cd[i]), 'bad'); return; }
  const a = abOf(h, i);
  G.onBattleTip?.('ab', a.id);
  if (a.t === 'enemy' || a.t === 'ally') { B.ab = i; B.phase = 'target'; if (a.t === 'enemy' && alive(B.foes).length === 1 && !G.guideOn?.()) { heroAct(B.sel, i, B.foes.indexOf(alive(B.foes)[0])); } return; }
  heroAct(B.sel, i, -1);
}
function chooseTarget(side, i) {
  if (B.phase !== 'target') return;
  const a = abOf(B.heroes[B.sel], B.ab);
  if (side === 'f' && a.t === 'enemy' && !B.foes[i].down) { G.onBattleTip?.('target', i); heroAct(B.sel, B.ab, i); }
  if (side === 'h' && a.t === 'ally' && (!B.heroes[i].down || a.revive)) { G.onBattleTip?.('target', i); heroAct(B.sel, B.ab, i); }
}
function chooseHero(i) {
  if (B.phase !== 'pick' && B.phase !== 'target') return;
  if (B.phase === 'target' && abOf(B.heroes[B.sel], B.ab).t === 'ally') { chooseTarget('h', i); return; }
  if (canAct(B.heroes[i])) { B.sel = i; B.ab = -1; B.phase = 'pick'; G.onBattleTip?.('hero', B.heroes[i].id); }
}
function drinkPotion() {
  if (B.phase !== 'pick' && B.phase !== 'target') return;
  const h = B.heroes[B.sel]; if (!h) return;
  if (S.potions <= 0) { say1(L(['No potions left. The daily gift gives more.', 'Inga drycker kvar. Dagens gåva ger fler.']), 'bad'); return; }
  if (h.hp >= h.max) { say1(L(['{0} is already at full health.', '{0} har redan fullt liv.'], L(HEROES[h.id].name)), 'bad'); return; }
  if (B.tip === 'potion') B.tipGone = true;
  usePotion(); play('heal_glow'); h.acted = true; heal(h, h.max * 0.5); B.anim = { who: 'h', i: B.sel, t: B.t, d: 0.4, hitAt: 0.1, ranged: true, done: true, apply() {} };
}

// ---------------------------------------------------------------- uppställningen på skärmen
let LAY = { y0: 0, w: 216, x0: 0 };
// gruppen står i två led till vänster (upp till fyra), så att ingen skymmer en annans ansikte
const HP3 = [[0.38, 126], [0.13, 139], [0.29, 163]], HP4 = [[0.4, 126], [0.17, 131], [0.33, 163], [0.1, 167]];
export function heroPos(i) { const p = (B.heroes.length <= 3 ? HP3 : HP4)[i] || HP4[i % 4]; return [Math.round(LAY.x0 + LAY.w * p[0]), LAY.y0 + p[1]]; }
// a4: med en boss står hjälparna framför och bredvid den, så att varken bossen eller de skyms
const FP = { 1: [[0.74, 146]], 2: [[0.68, 130], [0.85, 160]], 3: [[0.64, 126], [0.87, 142], [0.7, 164]], 4: [[0.62, 124], [0.86, 128], [0.65, 163], [0.88, 165]] }, FB = [[0.6, 166], [0.9, 167], [0.55, 128], [0.76, 168]];
export function foePos(i) {
  if (B.foes[i]?.boss) return [Math.round(LAY.x0 + LAY.w * 0.76), LAY.y0 + 151];
  const boss = B.foes.some((f) => f.boss), k = boss ? B.foes.slice(0, i).filter((f) => !f.boss).length : i, s = boss ? FB[k % 4] : FP[Math.min(4, B.foes.length)][k % 4];
  return [Math.round(LAY.x0 + LAY.w * s[0]), LAY.y0 + s[1]];
}
// a1: närstrid springer fram till målet, slår och går tillbaka
function lunge(a, x, y, tx, ty, stop) {
  const p = (B.t - a.t) / a.d, h = a.hitAt / a.d;
  const q = p < h ? Math.min(1, p / h) : p < h + 0.12 ? 1 : Math.max(0, 1 - (p - h - 0.12) / (1 - h - 0.12));
  const e = q * q * (3 - 2 * q);
  return [Math.round((tx + stop - x) * e), Math.round((ty - y) * e)];
}
const white = (im) => A.tinted(im, PAL.vit);
const kbOf = (u) => (B.t - (u.kb ?? -9) < 0.22 ? Math.round(Math.sin(((B.t - u.kb) / 0.22) * Math.PI) * 3) * u.kbDir : 0);

// m2: ett tryck på en fiende (utanför målvalet) visar namnet, vad den gör och vad märkena betyder
const ST_NAME = { slime: ['slimy', 'slemmig'], burn: ['burning', 'brinner'], stun: ['stunned', 'yr'], sleep: ['asleep', 'sover'], guard: ['guarding', 'skyddar'], cheer: ['cheered', 'peppad'], ward: ['warded', 'skyddad'], brk: ['cracked', 'spräckt'], howl: ['howling', 'ylar'] };
function foeInfo(f) {
  const st = Object.keys(f.st).filter((k) => ST_NAME[k]).map((k) => `${L(ST_NAME[k])} (${f.st[k]})`);
  say1(`${L(f.name)} ${L(['Lv {0}', 'Nv {0}'], f.lv)}: ${foeTip(f)}${st.length ? '. ' + L(['Now: {0}', 'Nu: {0}'], st.join(', ')) : ''}`, 'info');
}
// pilen över den som är vald
function pil(c, x, y) { rect(c, x - 5, y - 1, 11, 3, PAL.kontur); rect(c, x - 4, y + 2, 9, 1, PAL.kontur); rect(c, x - 3, y + 3, 7, 1, PAL.kontur); rect(c, x - 2, y + 4, 5, 1, PAL.kontur); rect(c, x - 1, y + 5, 3, 1, PAL.kontur); rect(c, x - 4, y, 9, 1, PAL.lykt0); rect(c, x - 3, y + 1, 7, 1, PAL.lykt2); rect(c, x - 2, y + 2, 5, 1, PAL.lykt2); rect(c, x - 1, y + 3, 3, 1, PAL.lykt3); rect(c, x, y + 4, 1, 1, PAL.lykt3); }
function statusIcons(c, u, x, y) {
  let dx = 0;
  const put = (col, ch) => { rect(c, x + dx, y, 7, 7, PAL.kontur); rect(c, x + dx + 1, y + 1, 5, 5, col); text(c, ch, x + dx + 2, y - 1, { color: PAL.natt5 }); dx += 8; };
  if (u.st.slime) put(PAL.mossa, 's'); if (u.st.burn) put(PAL.glod1, '*'); if (u.st.stun) put(PAL.vat1, '!'); if (u.st.sleep) put(PAL.natt0, 'z');
  if (u.st.guard) put(PAL.sten1, '#'); if (u.st.cheer) put(PAL.lykt2, '+'); if (u.st.ward) put(PAL.vat0, 'o'); if (u.st.brk) put(PAL.rod1, 'x'); if (u.st.howl) put(PAL.rod0, '!');
}

// u1: vad nattvarelserna gör, kort, så att himlen över scenen berättar något
const FOE_TIP = {
  howl: ['howls, grows stronger', 'ylar sig starkare'], dust: ['puts one to sleep', 'söver en'], slam: ['hits everyone', 'slår alla'],
  drain: ['drains life', 'suger liv'], freeze: ['freezes one', 'fryser en'], hit: ['quick', 'snabb'],
  stag: ['hits all, calls wolves', 'slår alla, kallar vargar'], warden: ['hits all, freezes', 'slår alla, fryser'], giant: ['hits all, calls bats', 'slår alla, kallar fladdermöss'],
  serpent: ['hits all, calls crabs', 'slår alla, kallar krabbor'],
};
export function foeTip(f) { const t = f.boss ? FOE_TIP[f.kind] || FOE_TIP.giant : FOE_TIP[f.ai] || FOE_TIP.hit; return L(t) + (f.tag === 'shadow' ? L([', weak to light', ', svag mot ljus']) : ''); }
// turordningen: den som står på tur först, sedan resten av gruppen, sedan nattvarelserna
function turnOrder() {
  const q = [], act = B.phase === 'pick' || B.phase === 'target';
  if (act && B.sel >= 0) q.push(['h', B.sel]);
  if (act) B.heroes.forEach((u, i) => { if (i !== B.sel && canAct(u)) q.push(['h', i]); });
  B.foes.forEach((f, i) => { if (!f.down && (B.phase !== 'enemy' || i >= B.ei)) q.push(['f', i]); });
  if (B.phase === 'enemy') B.heroes.forEach((u, i) => { if (!u.down) q.push(['h', i]); });
  return q;
}
function skyInfo(c, x0, y0, w, h) {
  if (h < 26) return;
  const y = y0 + 3;
  panel(c, x0 + 3, y, w - 6, 21, 'night');
  const lab = L(['Turn', 'Tur']);
  text(c, lab, x0 + 8, y + 6, { color: PAL.natt0 });
  let x = x0 + 13 + textW(lab);
  turnOrder().forEach(([side, i], k) => {
    if (x + 20 > x0 + w - 6) return;
    rect(c, x, y + 2, 20, 17, k === 0 ? PAL.lykt2 : side === 'f' ? PAL.rod2 : PAL.natt1);
    rect(c, x + 1, y + 3, 18, 15, PAL.natt4);
    if (side === 'h') A.heroFace(c, B.heroes[i].id, x, y + 3);
    else A.foeFace(c, B.foes[i].kind, x + 1, y + 3);
    x += 22;
  });
  G.rects.turnOrder = { x: x0 + 3, y, w: w - 6, h: 21 };
  if (h < 62) return;
  const seen = new Set();
  let ly = y + 26;
  for (const f of B.foes) {
    if (f.down || seen.has(f.key) || ly > y0 + h - 11) continue;
    seen.add(f.key);
    const nm = `${L(f.name)} ${L(['Lv {0}', 'Nv {0}'], f.lv)}`;
    text(c, nm, x0 + 8, ly, { color: f.boss ? PAL.lykt2 : PAL.lykt1, outline: PAL.natt5 });
    // får inte hela förklaringen plats efter namnet står den på egna rader
    const tip = foeTip(f), en = textW(nm) + textW(tip) + 20 <= w;
    if (en) text(c, tip, x0 + 12 + textW(nm), ly, { color: PAL.natt0, outline: PAL.natt5 });
    else for (const l of wrap(tip, w - 24)) { ly += 11; if (ly < y0 + h - 8) text(c, l, x0 + 14, ly, { color: PAL.natt0, outline: PAL.natt5 }); }
    ly += 12;
  }
  if (ly < y0 + h - 4) G.rects.foeText = { x: x0, y: ly, w, h: 1 };   // meddelanden visas under texten
}

// ---------------------------------------------------------------- ritning
export function drawBattle(c, dt) {
  if (!B) { G.go('map'); return; }
  tick(dt * B.speed);
  if (!B || G.screen !== 'battle') return;
  const top = V.top, W = V.W, cw = V.cw, cx = V.cx;
  // höga skärmar: scenen flyttas ned och himlen fyller ovanför, så att panelen inte får ett tomt hål
  // u1: panelen får 178 punkter (större knappar), himlen ovanför scenen visar turordningen och nattvarelserna
  const extra = Math.max(0, Math.min(150, V.H - V.bot - top - 22 - SCN - 178));
  LAY = { y0: top + 22 + extra, w: cw, x0: cx };
  rect(c, 0, 0, W, V.H, PAL.natt5);
  // överraden: vägen och mötet
  band(c, 0, top, W, 22);
  text(c, B.title, cx + 6, top + 6, { color: PAL.lykt1 });
  if (B.total) for (let i = 0; i < B.total; i++) { const dx = cx + cw - 10 - (B.total - i) * 9; rect(c, dx, top + 7, 7, 7, PAL.kontur); rect(c, dx + 1, top + 8, 5, 5, i < B.n ? PAL.lykt3 : i === B.n ? PAL.lykt1 : PAL.natt2); }
  // scenen (a2: skakar 2 punkter i 0,2 s vid tunga slag och kombinationer)
  const shake = B.t - (B.shake ?? -9) < 0.2 ? (Math.floor(B.t * 40) % 2 ? 2 : -2) : 0;
  c.save(); if (shake) c.translate(shake, 0);
  c.drawImage(A.sceneBg(cw, extra, B.region || 0, B.foes.some((f) => f.boss)), cx, top + 22);
  if (cx > 0) { rect(c, 0, top + 22, cx, SCN + extra, PAL.natt5); rect(c, cx + cw, top + 22, W - cx - cw, SCN + extra, PAL.natt5); }
  if (extra) skyInfo(c, cx, top + 22, cw, extra);
  const fr = Math.floor(B.t * 2.2) % 2;
  // nattvarelser
  // a4: de som står längre bak ritas först
  for (const i of B.foes.map((_, j) => j).sort((a, b) => foePos(a)[1] - foePos(b)[1])) {
    const f = B.foes[i];
    let [x, y] = foePos(i);
    const [fw, fh] = A.foeSize(f.kind);
    let dx = 0;
    if (B.anim?.who === 'f' && B.anim.i === i && !B.anim.ranged && B.anim.ti >= 0) { const [tx, ty] = heroPos(B.anim.ti), [lx, ly] = lunge(B.anim, x, y, tx, ty, Math.round(fw / 2) + 8); dx = lx; y += ly; }
    if (f.enter != null && B.t - f.enter < 0.45) { const q = 1 - (B.t - f.enter) / 0.45; dx += Math.round(q * 60); if (!f.puff) { f.puff = 1; for (let k = 0; k < 5; k++) B.fx.push({ x: x + 30, y: y - 8, star: 1, t: B.t, vx: -20 - k * 6, vy: -14 - k * 5 }); } }
    dx += kbOf(f);
    if (f.down) { if (B.t - f.flash < 0.5) { c.save(); c.globalAlpha = 1 - (B.t - f.flash) * 2; blit(c, A.foeSpr(f.kind, 0), x - fw / 2, y - fh); c.restore(); } continue; }
    const fly = ['moth', 'moth2', 'bat', 'wisp', 'ghost'].includes(f.kind) ? Math.round(Math.sin(B.t * 3 + i) * 2) - 10 : 0;
    shadow(c, x + dx, y + 1, Math.round(fw / 2.6), 2);
    const flash = B.t - f.flash < 0.12;
    const im = A.foeSpr(f.kind, B.anim?.who === 'f' && B.anim.i === i ? 2 : fr);
    blit(c, flash ? white(im) : im, x - fw / 2 + dx, y - fh + fly);
    if (f.st.slime) {
      blit(c, A.slimeSpr(), x - 12 + dx, y - fh + fly + 1);
      // m2: slemmet droppar så länge fienden är slemmig
      for (let k = 0; k < 3; k++) { const ph = (B.t * 0.9 + k * 0.37) % 1, ddx = x - fw / 2 + 4 + Math.round(((k * 7) % fw) * 0.8) + dx; rect(c, ddx, y - fh + fly + 4 + Math.round(ph * (fh - 4)), 2, 2 + (ph < 0.3 ? 1 : 0), k % 2 ? PAL.mossa : PAL.gras0); }
    }
    if (f.st.sleep) blit(c, A.zzzSpr(), x + fw / 2 - 4, y - fh - 6 + Math.round(Math.sin(B.t * 2) * 2));
    if (f.st.burn) for (let k = 0; k < 3; k++) { const ph = (B.t * 1.4 + k / 3) % 1, bx = x + dx + Math.round((k - 1) * fw * 0.24), by2 = y + fly - 6 - Math.round(ph * fh * 0.6), q = ph < 0.5 ? 4 : 2; rect(c, bx - q / 2, by2 - q, q, q + 1, PAL.glod1); rect(c, bx - 1, by2 - q + 1, Math.max(1, q - 2), q - 1, PAL.lykt1); }
    // livmätare och namn
    const bw = f.boss ? 64 : 34, by = y - fh + fly - 8;
    meter(c, x - bw / 2, by, bw, 5, f.hp / f.max, 'rod');
    statusIcons(c, f, x - bw / 2, by - 9);
    const tgt = B.phase === 'target' && abOf(B.heroes[B.sel], B.ab)?.t === 'enemy';
    if (tgt) { const ay = by - 11 + Math.round(Math.sin(B.t * 6) * 2); pil(c, x, ay); }
    const hw2 = Math.max(fw + 8, 30);
    hit(x - hw2 / 2, y - fh - 12 + fly, hw2, fh + 16, () => (B.phase === 'target' ? chooseTarget('f', i) : foeInfo(f)), { quiet: !tgt });
    G.rects['foe_' + i] = { x: x - hw2 / 2, y: y - fh - 12 + fly, w: hw2, h: fh + 16 };
  }
  // hjältar (ritas uppifrån och ned så att de längre fram hamnar överst)
  const order = B.heroes.map((h, i) => i).sort((a, b) => heroPos(a)[1] - heroPos(b)[1]);
  for (const i of order) {
    const h = B.heroes[i];
    let [x, y] = heroPos(i);
    let dx = 0;
    const acting = B.anim?.who === 'h' && B.anim.i === i;
    if (acting && !B.anim.ranged && B.anim.tside === 'f' && B.anim.ti >= 0 && B.foes[B.anim.ti]) { const [tx, ty] = foePos(B.anim.ti), [lx, ly] = lunge(B.anim, x, y, tx, ty, -Math.round(A.foeSize(B.foes[B.anim.ti].kind)[0] / 2) - 8); dx = lx; y += ly; }
    dx += kbOf(h);
    shadow(c, x + dx, y + 1, 13, 3);
    if (h.down) { blit(c, A.heroDown(h.id), x - A.HX, y - A.HY); for (let k = 0; k < 3; k++) { const an = B.t * 2.4 + k * 2.1; blit(c, A.starSpr(1), x - 3 + Math.cos(an) * 11, y - 38 + Math.sin(an) * 3); } hit(x - 14, y - 34, 28, 36, () => chooseHero(i), { quiet: true }); continue; }
    const flash = B.t - h.flash < 0.12;
    // satsar före träffen, slår i träffen; den som springer fram byter ben
    const at = acting ? B.t - B.anim.t : 0, run = acting && !B.anim.ranged && B.anim.tside === 'f' && B.anim.ti >= 0;
    const pose = acting ? (at < B.anim.hitAt - 0.06 ? (run && at < B.anim.hitAt * 0.7 ? 4 + (Math.floor(B.t * 12) % 2) : 3) : at < B.anim.hitAt + 0.16 ? 2 : run ? 4 + (Math.floor(B.t * 12) % 2) : 0) : h.st.sleep ? 6 : B.phase === 'won' && !h.down ? (Math.floor(B.t * 4 + i) % 2 ? 2 : 0) : A.heroIdle(B.t, i);
    A.heroAt(c, h.id, pose, x + dx, y, { white: flash, glow: fr });
    if (h.st.sleep) blit(c, A.zzzSpr(), x + 8, y - 48 + Math.round(Math.sin(B.t * 2) * 2));
    if (i === B.sel && (B.phase === 'pick' || B.phase === 'target')) { const ay = y - 53 + Math.round(Math.sin(B.t * 5) * 2); pil(c, x, ay); }
    statusIcons(c, h, x - 12, y - 46);
    const ally = B.phase === 'target' && abOf(B.heroes[B.sel], B.ab)?.t === 'ally';
    hit(x - 14, y - 38, 28, 42, () => chooseHero(i), { quiet: !ally && !canAct(h) });
    G.rects['hfig_' + h.id] = { x: x - 14, y: y - 38, w: 28, h: 42 };
  }
  // stråle/projektil
  if (B.anim?.ranged && B.anim.ti >= 0 && B.t - B.anim.t < B.anim.hitAt + 0.05) {
    const a = B.anim, p = Math.min(1, (B.t - a.t) / a.hitAt);
    const [sx, sy] = a.who === 'h' ? heroPos(a.i) : foePos(a.i), [tx, ty] = a.tside === 'h' ? heroPos(a.ti) : foePos(a.ti);
    if (a.beam) { const n = Math.round(Math.abs(tx - sx) / 2), x1 = sx + 14, y1 = sy - 18, dy = ty - 18 - y1; for (const [th, col] of [[7, 'rgba(245,166,35,0.35)'], [5, PAL.lykt3], [3, PAL.lykt1], [1, PAL.vit]]) for (let k = 0; k <= n * p; k++) { const q = k / n; rect(c, x1 + (tx - x1) * q, y1 + dy * q - (th >> 1) + Math.round(Math.sin(k * 0.7 + B.t * 40) * 0.8), 2, th, col); } }
    else { const px2 = sx + (tx - sx) * p, py2 = sy - 18 + (ty - sy) * p - Math.sin(p * Math.PI) * 14; drawShot(c, a, px2, py2, tx - sx); }
  }
  // flytande tal och stjärnor
  for (const f of B.fx) {
    const age = B.t - f.t;
    if (f.slag) { const k = Math.floor(age / 0.06); if (k < 4 && age >= 0) blit(c, A.slagSpr(k), f.x - 12, f.y - 12); continue; }
    if (f.star != null) { blit(c, A.starSpr(f.star), f.x + f.vx * age, f.y + f.vy * age + 30 * age * age); continue; }
    // a3: texten hålls innanför skärmen (KOMBO ×2! klipptes vid högerkanten)
    const sc = f.big && age < 0.25 ? 2 : 1, hw = textW(f.txt, sc) / 2 + 2;
    text(c, f.txt, Math.max(V.cx + hw, Math.min(V.cx + V.cw - hw, f.x)), f.y - age * 18, { align: 'c', color: f.col, outline: PAL.natt5, scale: sc });
  }
  c.restore();
  if (B.msg && B.t - B.msg.t < 1.4) { const tw = textW(B.msg.txt) + 12; panel(c, W / 2 - tw / 2, LAY.y0 + 6, tw, 16, 'night'); text(c, B.msg.txt, W / 2, LAY.y0 + 10, { align: 'c', color: PAL.lykt1 }); }
  drawPanel(c);
  // a5: striden tonas in i tre steg efter vandringen
  if (B.kind === 'road' && B.t < 0.3) rect(c, 0, 0, V.W, V.H, `rgba(20,26,51,${B.t < 0.1 ? 0.75 : B.t < 0.2 ? 0.5 : 0.25})`);
}

const COMBO_SUB = { slime: ['×2 vs slime', '×2 mot slem'], sleep: ['×2 vs asleep', '×2 mot sovande'], burn: ['×2 vs burning', '×2 mot brinnande'], stun: ['×2 vs stunned', '×2 mot yr'] };
// s3: en kombination räknas, och första gången fylls boken i och ger olja
function comboHit(h, a, f) {
  B.combos++; play('crit');
  const cb = COMBOS.find((x) => x.hero === h.id && x.ab === a.id); if (!cb) return;
  if (!S.cbook) S.cbook = {};
  if (S.cbook[cb.id]) { S.cbook[cb.id]++; return; }
  S.cbook[cb.id] = 1; S.oil += COMBO_OIL; persist();
  const [x, y] = foePos(B.foes.indexOf(f));
  B.fx.push({ x, y: y - 76, txt: L(['NEW COMBO!', 'NY KOMBINATION!']), col: PAL.lykt2, t: B.t + 0.2, big: true, keep: true });
  say1(L(['New combo: {0}! +{1} oil · in the combo book', 'Ny kombination: {0}! +{1} olja · i kombinationsboken'], L(cb.n), COMBO_OIL), 'info');
  G.st8('kombo_ny'); G.st8('kombo_' + cb.id);
}
const AB_ICON = { slime: 'potion', burn: 'flame', sleep: 'moon', stun: 'star', break: 'hammer', cheer: 'music', ward: 'snow', guard: 'shield' };
const AB_KIND = { enemy: ['one enemy', 'en fiende'], all: ['all enemies', 'alla fiender'], ally: ['one friend', 'en vän'], party: ['the party', 'gruppen'], self: ['self', 'sig själv'] };
let BIG = false;
const fitTo = (s, w) => { if (textW(s) <= w) return s; while (s.length > 1 && textW(s + '…') > w) s = s.slice(0, -1); return s + '…'; };
// m2/a7: projektilerna har en egen form per förmåga, ritad i samma pixelstorlek
function drawShot(c, a, x, y, dir) {
  x = Math.round(x); y = Math.round(y);
  const k = a.who === 'h' ? a.abId : 'foe';
  const s = dir >= 0 ? 1 : -1;
  blit(c, s < 0 ? A.flipped(A.shotSpr(k)) : A.shotSpr(k), x - 8, y - 6);
}

function drawPanel(c) {
  const y0 = LAY.y0 + SCN, cx = V.cx, cw = V.cw, bot = V.H - V.bot;
  BIG = bot - y0 >= 176;
  rect(c, 0, y0, V.W, bot - y0 + V.bot, PAL.natt4); band(c, 0, y0, V.W, 5);
  // hjältekorten
  const n = B.heroes.length, gap = 3, cwid = Math.floor((cw - 8 - gap * (n - 1)) / n);
  B.heroes.forEach((h, i) => {
    const x = cx + 4 + i * (cwid + gap), y = y0 + 6, on = i === B.sel && (B.phase === 'pick' || B.phase === 'target');
    panel(c, x, y, cwid, 34, on ? 'gold' : h.down || !canAct(h) ? 'dark' : 'night');
    const ink = on ? PAL.natt5 : PAL.lykt1, bar = h.hp < h.max * 0.3 ? 'rod' : 'gras';
    if (cwid >= 58) {
      A.heroFace(c, h.id, x + 2, y + 5);
      text(c, fitTo(L(HEROES[h.id].name), cwid - 26), x + 23, y + 4, { color: ink });
      meter(c, x + 23, y + 15, cwid - 27, 5, h.hp / h.max, bar);
      text(c, textW(`${h.hp}/${h.max}`) <= cwid - 26 ? `${h.hp}/${h.max}` : `${h.hp}`, x + 23, y + 22, { color: on ? PAL.ink2 : PAL.natt0 });
    } else {
      // fyra i gruppen: smalare kort, så ansiktet och livet står bredvid varandra och namnet får hela bredden
      A.heroFace(c, h.id, x + 1, y + 3);
      text(c, `${h.hp}`, x + cwid - 4, y + 9, { align: 'r', color: ink });
      text(c, fitTo(L(HEROES[h.id].name).split(' ').pop(), cwid - 4), x + cwid / 2, y + 19, { align: 'c', color: ink });
      meter(c, x + 3, y + 28, cwid - 6, 4, h.hp / h.max, bar);
    }
    if (h.acted && !h.down) text(c, '✓', x + cwid - 8, y + (cwid >= 58 ? 22 : 1), { color: on ? PAL.gras4 : PAL.mossa });
    hit(x, y, cwid, 34, () => chooseHero(i), { quiet: !canAct(h) });
    G.rects['hero_' + h.id] = { x, y, w: cwid, h: 34 };
  });
  let y = y0 + 46;
  const h = B.heroes[B.sel];
  if (B.phase === 'won' || B.phase === 'lost') {
    text(c, B.phase === 'won' ? L(['Victory!', 'Seger!']) : L(['The party must retreat …', 'Gruppen måste dra sig tillbaka …']), V.W / 2, y + 16, { align: 'c', scale: 2, color: B.phase === 'won' ? PAL.lykt2 : PAL.rod0, outline: PAL.natt5 });
  } else if (h && (B.phase === 'pick' || B.phase === 'target')) {
    const ab = HEROES[h.id].ab;
    const prompt = B.phase === 'target' ? (abOf(h, B.ab).t === 'ally' ? L(['Tap a friend to help', 'Tryck på en vän att hjälpa']) : L(['Tap an enemy', 'Tryck på en fiende'])) : L(['{0}: choose an ability', '{0}: välj en förmåga'], L(HEROES[h.id].name));
    text(c, prompt, cx + 6, y, { color: PAL.lykt1 });
    y += 12;
    const bw = Math.floor((cw - 16) / 3), bh = BIG ? 34 : 26;
    ab.forEach((a, i) => {
      const x = cx + 4 + i * (bw + 4), cd = h.cd[i], sel = B.ab === i && B.phase === 'target';
      button(c, x, y, bw, bh, '', () => chooseAb(i), { kind: sel ? 'go' : cd > 0 ? 'dark' : i === 2 ? 'moss' : 'night' });
      const nm = L(a.n), col = sel ? PAL.natt5 : cd > 0 ? PAL.natt0 : i === 2 ? PAL.natt5 : PAL.lykt1;
      const lines = wrap(nm, bw - 6);
      if (BIG) {
        // u1: en rad om vad förmågan gör under namnet
        const sub = cd > 0 ? L(['wait {0}', 'väntar {0}'], cd) : a.combo ? L(COMBO_SUB[a.combo] || COMBO_SUB.slime) : L(AB_KIND[a.t] || AB_KIND.enemy);
        const nl = lines.slice(0, 2), y1 = y + (nl.length > 1 ? 3 : 6);
        nl.forEach((l, k) => text(c, l, x + bw / 2, y1 + k * 10, { align: 'c', color: col }));
        text(c, wrap(sub, bw - 6)[0] || '', x + bw / 2, y1 + nl.length * 10 + 1, { align: 'c', color: sel ? PAL.ink2 : cd > 0 ? PAL.natt1 : i === 2 ? PAL.gras4 : PAL.natt0 });
      } else lines.slice(0, 2).forEach((l, k) => text(c, l, x + bw / 2, y + (lines.length > 1 ? 3 : 8) + k * 10, { align: 'c', color: col }));
      if (cd > 0) { rect(c, x + bw - 11, y - 3, 11, 10, PAL.kontur); text(c, String(cd), x + bw - 6, y - 2, { align: 'c', color: PAL.lykt1 }); }
      G.rects['ab_' + i] = { x, y, w: bw, h: bh };
      G.rects['ab_' + a.id] = { x, y, w: bw, h: bh };
    });
    y += bh + 4;
    const a = B.ab >= 0 ? abOf(h, B.ab) : ab.find((q, i) => h.cd[i] <= 0) || ab[0];
    // förklaringen fyller ytan ner till knapparna, med förmågans egen bild till vänster
    const plats = bot - (BIG ? 26 : 22) - 8 - y, dl = wrap(L(a.d), cw - 40).slice(0, Math.max(1, Math.floor((plats - 8) / LINE)));
    if (plats >= 30) {
      const ph = Math.min(plats, Math.max(30, dl.length * LINE + 22)); panel(c, cx + 4, y, cw - 8, ph, 'dark');
      const im = AB_ICON[a.fx] || (a.heal ? 'heart' : a.t === 'all' ? 'flame' : 'sword'); A.icon(c, im, cx + 9, y + Math.round((ph - 16) / 2));
      if (ph >= dl.length * LINE + 20) { text(c, L(a.n), cx + 31, y + 5, { color: PAL.lykt1 }); dl.forEach((l, k) => text(c, l, cx + 31, y + 16 + k * LINE, { color: PAL.natt0 })); }
      else dl.forEach((l, k) => text(c, l, cx + 31, y + Math.round((ph - dl.length * LINE) / 2) + k * LINE, { color: PAL.natt0 }));
    } else wrap(L(a.d), cw - 12).slice(0, 2).forEach((l, k) => text(c, l, cx + 6, y + k * LINE, { color: PAL.natt0 }));
  } else {
    if (B.phase === 'enemy') {
      text(c, L(['The night creatures attack!', 'Nattvarelserna anfaller!']), V.W / 2, y + 4, { align: 'c', color: PAL.lykt1 });
      const f = B.foes[B.ei];
      if (f && !f.down) { const nm = `${L(f.name)} ${L(['Lv {0}', 'Nv {0}'], f.lv)}`, tl = wrap(foeTip(f), cw - 52), ph = Math.max(28, 16 + tl.length * LINE); panel(c, cx + 8, y + 18, cw - 16, ph, 'dark'); rect(c, cx + 12, y + 22, 20, 17, PAL.rod2); rect(c, cx + 13, y + 23, 18, 15, PAL.natt4); A.foeFace(c, f.kind, cx + 13, y + 23); text(c, nm, cx + 38, y + 21, { color: f.boss ? PAL.lykt2 : PAL.lykt1 }); tl.forEach((l, k) => text(c, l, cx + 38, y + 32 + k * LINE, { color: PAL.natt0 })); }
    }
  }
  // kontroller längst ner: dryck, auto, fart, fly
  const ch = BIG ? 26 : 22, by = bot - ch - 4, bw = Math.floor((cw - 20) / 4);
  // u1: «Dryck 3» när det får plats, annars bara siffran
  const potL = `${L(['Potion', 'Dryck'])} ${S.potions}`, potLab = textW(potL) + 25 <= bw ? potL : `${S.potions}`;
  button(c, cx + 4, by, bw, ch, potLab, drinkPotion, { kind: 'night', icon: 'potion', disabled: S.potions <= 0 || !h, quiet: S.potions <= 0 });
  G.rects.potion = { x: cx + 4, y: by, w: bw, h: ch };
  button(c, cx + 8 + bw, by, bw, ch, L(['Auto', 'Auto']), () => { B.auto = !B.auto; S.seen.auto = B.auto; persist(); G.st8(B.auto ? 'auto_pa' : 'auto_av'); G.onBattleTip?.('auto'); if (B.tip === 'auto') B.tipGone = true; }, { kind: B.auto ? 'go' : 'night' });
  G.rects.auto = { x: cx + 8 + bw, y: by, w: bw, h: ch };
  G.rects.speed = { x: cx + 12 + bw * 2, y: by, w: bw, h: ch };
  G.rects.flee = { x: cx + 16 + bw * 3, y: by, w: bw, h: ch };
  button(c, cx + 12 + bw * 2, by, bw, ch, `${B.speed}×`, () => { B.speed = B.speed === 1 ? 2 : 1; S.seen.speed = B.speed; persist(); if (B.tip === 'speed') B.tipGone = true; }, { kind: B.speed > 1 ? 'go' : 'night', icon: 'speed' });
  button(c, cx + 16 + bw * 3, by, bw, ch, L(['Flee', 'Fly']), () => { if (B.phase === 'won' || B.phase === 'lost') return; if (!B.sure) { B.sure = B.t; say1(L(['Tap again to flee. The road starts over.', 'Tryck igen för att fly. Vägen börjar om.'])); return; } if (B.t - B.sure > 3) { B.sure = B.t; return; } B.phase = 'lost'; B.fled = true; B.endT = B.t - 1; }, { kind: 'red' });
  drawTip(c);
}
const TIP = {
  auto: ['Auto lets the party fight on its own. Tap again to choose yourself.', 'Auto låter gruppen slåss själv. Tryck igen för att välja själv.'],
  speed: ['2× makes the battle twice as fast.', '2× gör striden dubbelt så snabb.'],
  potion: ['Potion heals the one whose turn it is by half.', 'Drycken läker den som står på tur med hälften.'],
};
// m3: lappen förklarar en knapp och försvinner efter 8 sekunder eller vid ett tryck på den. Den ligger på himlen under
// fiendernas rader, så att förmågornas text syns, och knappen den gäller har samma blinkande ram som i guiden.
function drawTip(c) {
  const k = B.tip; if (!k || B.tipGone || B.t > 8 || B.phase === 'won' || B.phase === 'lost') return;
  const r = G.rects[k]; if (!r) return;
  const w = Math.min(V.cw - 16, 170), lines = wrap(L(TIP[k]), w - 12), h = lines.length * LINE + 8;
  const x = Math.round(V.W / 2 - w / 2), y = G.rects.foeText ? G.rects.foeText.y + 4 : V.top + (G.rects.turnOrder ? 50 : 26);
  panel(c, x, y, w, h, 'pap');
  lines.forEach((l, i) => text(c, l, x + 6, y + 4 + i * LINE, { color: PAL.ink }));
  const p = Math.floor(G.t * 4) % 2, x0 = r.x - 2 - p, y0 = r.y - 2 - p, w0 = r.w + 4 + p * 2, h0 = r.h + 4 + p * 2;
  rect(c, x0, y0, w0, 1, PAL.lykt1); rect(c, x0, y0 + h0 - 1, w0, 1, PAL.lykt1); rect(c, x0, y0, 1, h0, PAL.lykt1); rect(c, x0 + w0 - 1, y0, 1, h0, PAL.lykt1);
  hit(x, y, w, h, () => { B.tipGone = true; }, { quiet: true });
  G.rects.battleTip = { x, y, w, h }; G.skydd.push(G.rects.battleTip, r);
}
export const battleOn = () => !!B && G.screen === 'battle';
export function endBattle() { B = null; }
export const _battle = { foesFor, makeFoe, autoPick, tick, get B() { return B; } };
export { DAILY_FOES };
void iconButton; void blitF;
