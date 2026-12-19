// Prestationerna (grundregel E5): samma id som i Game Center (lanternfolk.ach.<id>), samma lista i spelet (Mer →
// Prestationer). En ny prestation ger lyktolja (poängen × 10) en gång och syns som ett meddelande. Topplistorna
// (lanternfolk.lb.<id>) får tända byar, längsta segersviten och antal segrar.
import { ACHS, STARTERS } from './data.js';
import { S, persist, treeSteps } from './state.js';

const DONE = {
  first_win: () => S.stats.wins >= 1,
  combo: () => S.stats.combos >= 1,
  village3: () => S.lit >= 3,
  stag: () => S.lit >= 5,
  warden: () => S.lit >= 10,
  recruit: () => Object.keys(S.heroes).some((id) => !STARTERS.includes(id)),
  lv10: () => Object.values(S.heroes).some((h) => h.lvl >= 10),
  tree: () => Object.keys(S.heroes).some((id) => treeSteps(id) >= 5),
  wins25: () => S.stats.wins >= 25,
  wins100: () => S.stats.wins >= 100,
  streak10: () => S.stats.bestRow >= 10,
  daily7: () => (S.stats.giftRow | 0) >= 7,
  giant: () => S.stats.giants >= 1,
  gear: () => S.party.length > 0 && S.party.every((id) => S.heroes[id]?.w && S.heroes[id]?.c),
};
export const achDone = (id) => S.ach.includes(id) || !!DONE[id]?.();
export const achCount = () => ACHS.filter((a) => achDone(a.id)).length;
// nya prestationer sedan förra kollen → [{ id, oil }] (oljan är redan given)
export function checkAch() {
  const out = [];
  for (const a of ACHS) {
    if (S.ach.includes(a.id) || !DONE[a.id]?.()) continue;
    S.ach.push(a.id);
    const oil = a.p * 10;
    S.oil += oil;
    out.push({ id: a.id, oil });
  }
  if (out.length) persist();
  return out;
}

// Game Center (js/gamecenter.js)
export const gcAchievements = () => ACHS.filter((a) => achDone(a.id)).map((a) => 'lanternfolk.ach.' + a.id);
export const gcScores = () => ({
  'lanternfolk.lb.villages': S.lit | 0,
  'lanternfolk.lb.bestrow': S.stats.bestRow | 0,
  'lanternfolk.lb.wins': S.stats.wins | 0,
  'lanternfolk.lb.tower': S.tower?.floor | 0,   // s1: Lykttornets högsta våning
});
