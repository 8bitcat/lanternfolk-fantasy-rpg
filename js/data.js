// Lanternfolk – spelets innehåll: följeslagarna och deras förmågor, nattvarelserna, byarna och vägarna i de två
// regionerna, utrustningen, dagens gåvor, prestationerna och köpen. All text är par [engelska, svenska] (js/i18n.js).

// ======================================================================= FÖLJESLAGARE
// hp/atk/def/spd på nivå 1. Varje nivå ger +9 % hp och +8 % atk (state.js stat()). tree = fem steg (nivå 3, 6, 10, 15, 20).
// Förmågor: t = 'enemy' | 'ally' | 'all' (alla fiender) | 'party' (hela gruppen) | 'self'
//   m = skademultiplikator, heal = läkning × atk, cd = väntetid i rundor, fx = effekt
export const HEROES = {
  igel: {
    name: ['Sir Bristle', 'Sir Tagg'], role: ['Hedgehog Knight', 'Igelkottsriddare'], tag: 'tank', hp: 46, atk: 9, def: 5, spd: 4,
    ab: [
      { id: 'slash', n: ['Slash', 'Hugg'], t: 'enemy', m: 1.0, d: ['A steady sword blow.', 'Ett stadigt svärdshugg.'], snd: 'sword' },
      { id: 'guard', n: ['Thorn Guard', 'Taggsköld'], t: 'self', cd: 3, fx: 'guard', d: ['Enemies must hit him for 2 rounds, and he takes half damage.', 'Fienderna måste slå honom i 2 rundor, och han tar halv skada.'], snd: 'shield' },
      { id: 'roll', n: ['Spike Roll', 'Taggrulle'], t: 'enemy', m: 0.9, cd: 2, combo: 'slime', d: ['Double damage on a slimed enemy!', 'Dubbel skada mot en slemmig fiende!'], snd: 'thorn' },
    ],
    tree: [['+15% health', '+15 % liv'], ['Slash hits harder', 'Hugget slår hårdare'], ['Thorns hurt attackers', 'Taggarna skadar den som slår'], ['Spike Roll waits 1 round', 'Taggrullen väntar 1 runda'], ['Iron quills: +6 defence', 'Järntaggar: +6 försvar']],
    voice: 'sword',
  },
  groda: {
    name: ['Mossa', 'Mossa'], role: ['Frog Witch', 'Grodhäxa'], tag: 'magic', hp: 32, atk: 10, def: 2, spd: 6,
    ab: [
      { id: 'slime', n: ['Slime', 'Slem'], t: 'enemy', m: 0.6, fx: 'slime', d: ['Makes the enemy slimy for 2 rounds: Spike Roll does double damage.', 'Gör fienden slemmig i 2 rundor: Taggrullen gör dubbel skada.'], snd: 'slime' },
      { id: 'brew', n: ['Brew', 'Läk'], t: 'ally', heal: 1.6, d: ['Heals a friend with a bubbling brew.', 'Läker en vän med en bubblande brygd.'], snd: 'heal_glow' },
      { id: 'hop', n: ['Hop', 'Hopp'], t: 'all', m: 0.55, cd: 2, d: ['Leaps onto every enemy at once.', 'Hoppar på alla fiender på en gång.'], snd: 'hop' },
    ],
    tree: [['+15% health', '+15 % liv'], ['Brew heals more', 'Läket läker mer'], ['Slime lasts 3 rounds', 'Slemmet sitter i 3 rundor'], ['Hop waits 1 round', 'Hoppet väntar 1 runda'], ['Swamp magic: +25% damage', 'Träskmagi: +25 % skada']],
    voice: 'slime',
  },
  skramma: {
    name: ['Strawick', 'Halmar'], role: ['Scarecrow', 'Fågelskrämma'], tag: 'light', hp: 54, atk: 11, def: 3, spd: 3,
    ab: [
      { id: 'beam', n: ['Lantern Beam', 'Lyktstråle'], t: 'enemy', m: 1.15, shadowX: 1.5, d: ['A ray of warm light. Extra strong against shadows.', 'En stråle varmt ljus. Extra stark mot skuggor.'], snd: 'lantern_beam' },
      { id: 'glow', n: ['Glow Wave', 'Glödvåg'], t: 'all', m: 0.45, fx: 'burn', cd: 2, d: ['Sets every enemy glowing: they burn for 2 rounds.', 'Får alla fiender att glöda: de brinner i 2 rundor.'], snd: 'lantern_lit' },
      { id: 'scare', n: ['Scare', 'Skräm'], t: 'enemy', m: 0.3, fx: 'stun', cd: 3, d: ['The enemy is so scared it skips its next turn.', 'Fienden blir så rädd att den hoppar över sin nästa tur.'], snd: 'howl' },
    ],
    tree: [['+15% health', '+15 % liv'], ['Brighter beam', 'Starkare stråle'], ['Burning lasts longer', 'Glöden brinner längre'], ['Scare waits 2 rounds', 'Skrämmet väntar 2 rundor'], ['Sun-straw: +20% damage', 'Solhalm: +20 % skada']],
    voice: 'lantern_lit',
  },
  uggla: {
    name: ['Luna', 'Luna'], role: ['Moon Owl', 'Månuggla'], tag: 'heal', hp: 34, atk: 9, def: 3, spd: 7, shop: 'startkaravan',
    ab: [
      { id: 'feather', n: ['Feather Dart', 'Fjäderpil'], t: 'enemy', m: 1.0, d: ['A quick feather dart.', 'En snabb fjäderpil.'], snd: 'arrow' },
      { id: 'moon', n: ['Moonlight', 'Månljus'], t: 'party', heal: 0.9, cd: 2, d: ['Soft moonlight heals the whole party.', 'Mjukt månljus läker hela gruppen.'], snd: 'heal_glow' },
      { id: 'rise', n: ['Rise Again', 'Res dig'], t: 'ally', heal: 3, revive: true, cd: 4, d: ['Wakes a fallen friend, or heals a lot.', 'Väcker en fallen vän, eller läker mycket.'], snd: 'hoot' },
    ],
    tree: [['+15% health', '+15 % liv'], ['Moonlight heals more', 'Månljuset läker mer'], ['Feather Dart hits twice', 'Fjäderpilen träffar två gånger'], ['Rise Again waits 1 round', 'Res dig väntar 1 runda'], ['Full moon: +5 speed', 'Fullmåne: +5 snabbhet']],
    voice: 'hoot',
  },
  ekorre: {
    name: ['Nutkin', 'Nötte'], role: ['Squirrel Archer', 'Ekorrbågskytt'], tag: 'dps', hp: 30, atk: 12, def: 2, spd: 8, recruit: 2,
    ab: [
      { id: 'arrow', n: ['Arrow', 'Pil'], t: 'enemy', m: 1.1, d: ['A fast arrow.', 'En snabb pil.'], snd: 'arrow' },
      { id: 'nuts', n: ['Nut Rain', 'Nötregn'], t: 'all', m: 0.5, cd: 2, d: ['Acorns rain on every enemy.', 'Ekollon regnar över alla fiender.'], snd: 'hit' },
      { id: 'aim', n: ['Bullseye', 'Mitt i prick'], t: 'enemy', m: 2.0, cd: 3, combo: 'sleep', d: ['A careful shot that hits very hard.', 'Ett noga siktat skott som slår mycket hårt.'], snd: 'crit' },
    ],
    tree: [['+15% health', '+15 % liv'], ['Sharper arrows', 'Vassare pilar'], ['Nut Rain slimes nothing, but hits harder', 'Nötregnet slår hårdare'], ['Bullseye waits 1 round', 'Mitt i prick väntar 1 runda'], ['Eagle eye: crits more often', 'Örnöga: fler fullträffar']],
    voice: 'arrow',
  },
  rav: {
    name: ['Rufus', 'Rufus'], role: ['Fox Bard', 'Rävbarden'], tag: 'buff', hp: 36, atk: 9, def: 3, spd: 7, recruit: 4,
    ab: [
      { id: 'jab', n: ['Lute Bonk', 'Lutslag'], t: 'enemy', m: 0.95, combo: 'slime', d: ['A bonk with the lute. Still in tune.', 'Ett slag med lutan. Fortfarande stämd.'], snd: 'hit' },
      { id: 'song', n: ['Marching Song', 'Marschvisa'], t: 'party', fx: 'cheer', cd: 3, d: ['The party deals +35% damage for 2 rounds.', 'Gruppen gör +35 % skada i 2 rundor.'], snd: 'recruit' },
      { id: 'lull', n: ['Lullaby', 'Vaggvisa'], t: 'all', fx: 'sleep', cd: 4, d: ['Every enemy falls asleep until it is hit.', 'Alla fiender somnar tills de blir slagna.'], snd: 'recruit' },
    ],
    tree: [['+15% health', '+15 % liv'], ['Harder bonks', 'Hårdare lutslag'], ['Song lasts 3 rounds', 'Visan varar 3 rundor'], ['Lullaby waits 1 round', 'Vaggvisan väntar 1 runda'], ['Encore: song also heals', 'Extranummer: visan läker också']],
    voice: 'recruit',
  },
  gravling: {
    name: ['Bruno', 'Bruno'], role: ['Badger Smith', 'Grävlingssmed'], tag: 'tank', hp: 52, atk: 11, def: 5, spd: 3, recruit: 7,
    ab: [
      { id: 'hammer', n: ['Hammer', 'Hammare'], t: 'enemy', m: 1.2, combo: 'stun', d: ['A heavy hammer blow.', 'Ett tungt hammarslag.'], snd: 'golem' },
      { id: 'temper', n: ['Temper Armour', 'Härda rustning'], t: 'party', fx: 'ward', cd: 3, d: ['The whole party takes 30% less damage for 2 rounds.', 'Hela gruppen tar 30 % mindre skada i 2 rundor.'], snd: 'shield' },
      { id: 'crack', n: ['Crack', 'Krossa'], t: 'enemy', m: 0.8, fx: 'break', cd: 2, d: ['Cracks the armour: the enemy takes +50% damage for 2 rounds.', 'Spräcker rustningen: fienden tar +50 % skada i 2 rundor.'], snd: 'crit' },
    ],
    tree: [['+15% health', '+15 % liv'], ['Heavier hammer', 'Tyngre hammare'], ['Armour lasts 3 rounds', 'Rustningen varar 3 rundor'], ['Crack waits 1 round', 'Krossa väntar 1 runda'], ['Anvil heart: +6 defence', 'Städhjärta: +6 försvar']],
    voice: 'golem',
  },
  flimmer: {
    name: ['Flicker', 'Flimmer'], role: ['Firefly Mage', 'Eldflugemagiker'], tag: 'magic', hp: 30, atk: 13, def: 2, spd: 9, streak: true,
    ab: [
      { id: 'spark', n: ['Spark', 'Gnista'], t: 'enemy', m: 1.25, pierce: true, d: ['A spark that slips past any armour.', 'En gnista som tar sig förbi all rustning.'], snd: 'lantern_beam' },
      { id: 'swarm', n: ['Swarm', 'Svärm'], t: 'all', m: 0.7, cd: 2, combo: 'burn', d: ['A cloud of fireflies stings every enemy.', 'Ett moln av eldflugor sticker alla fiender.'], snd: 'moth' },
      { id: 'bath', n: ['Light Bath', 'Ljusbad'], t: 'party', heal: 0.7, cd: 3, d: ['Warm light heals the whole party.', 'Varmt ljus läker hela gruppen.'], snd: 'heal_glow' },
    ],
    tree: [['+15% health', '+15 % liv'], ['Hotter spark', 'Hetare gnista'], ['Bigger swarm', 'Större svärm'], ['Light Bath waits 1 round', 'Ljusbadet väntar 1 runda'], ['Glow heart: +20% damage', 'Glödhjärta: +20 % skada']],
    voice: 'lantern_beam',
  },
  isbjorn: {
    name: ['Tuva', 'Tuva'], role: ['Polar Bear Cub', 'Isbjörnsunge'], tag: 'tank', hp: 60, atk: 12, def: 6, spd: 4, shop: 'frostpaket',
    ab: [
      { id: 'hug', n: ['Bear Hug', 'Björnkram'], t: 'enemy', m: 1.35, d: ['A very firm hug.', 'En mycket bestämd kram.'], snd: 'golem' },
      { id: 'icewall', n: ['Ice Wall', 'Ismur'], t: 'party', fx: 'ward', cd: 3, d: ['The whole party takes 30% less damage for 2 rounds.', 'Hela gruppen tar 30 % mindre skada i 2 rundor.'], snd: 'frost' },
      { id: 'stomp', n: ['Snow Stomp', 'Snötramp'], t: 'all', m: 0.6, fx: 'stun', cd: 4, d: ['Shakes the ground: every enemy skips a turn.', 'Marken skakar: alla fiender hoppar över en tur.'], snd: 'golem' },
    ],
    tree: [['+15% health', '+15 % liv'], ['Firmer hug', 'Fastare kram'], ['Ice Wall lasts 3 rounds', 'Ismuren varar 3 rundor'], ['Stomp waits 1 round', 'Trampet väntar 1 runda'], ['Thick fur: +8 defence', 'Tjock päls: +8 försvar']],
    voice: 'frost',
  },
  snohare: {
    name: ['Vinja', 'Vinja'], role: ['Snow Hare Mage', 'Snöharemagiker'], tag: 'magic', hp: 32, atk: 13, def: 2, spd: 9, shop: 'frostpaket',
    ab: [
      { id: 'snowball', n: ['Snowball', 'Snöboll'], t: 'enemy', m: 1.2, combo: 'burn', d: ['A snowball packed with magic.', 'En snöboll packad med magi.'], snd: 'frost' },
      { id: 'blizzard', n: ['Blizzard', 'Snöstorm'], t: 'all', m: 0.7, cd: 2, d: ['A swirling storm hits every enemy.', 'En virvlande storm träffar alla fiender.'], snd: 'frost' },
      { id: 'tea', n: ['Warm Tea', 'Varmt te'], t: 'party', heal: 0.8, cd: 3, d: ['A cup of tea heals the whole party.', 'En kopp te läker hela gruppen.'], snd: 'heal_glow' },
    ],
    tree: [['+15% health', '+15 % liv'], ['Harder snowballs', 'Hårdare snöbollar'], ['Bigger blizzard', 'Större snöstorm'], ['Tea waits 1 round', 'Teet väntar 1 runda'], ['Frost magic: +20% damage', 'Frostmagi: +20 % skada']],
    voice: 'frost',
  },
};
export const HERO_ORDER = ['igel', 'groda', 'skramma', 'uggla', 'ekorre', 'rav', 'gravling', 'flimmer', 'isbjorn', 'snohare'];
export const STARTERS = ['igel', 'groda', 'skramma'];
export const TREE_LV = [3, 6, 10, 15, 20];
export const MAX_LV = 40;   // s4: höjt från 30 för Glödkusten

// ======================================================================= NATTVARELSER
// kind styr ritningen (art.js). tag 'shadow' tar extra skada av Lyktstrålen. ai: 'hit' | 'howl' (stärker sig) | 'dust' (söver) | 'slam' (alla) | 'drain' | 'freeze'
export const ENEMIES = {
  varg: { n: ['Shadow Wolf', 'Skuggvarg'], kind: 'wolf', tag: 'shadow', hp: 22, atk: 7, def: 1, spd: 6, ai: 'howl', snd: 'howl' },
  fjaril: { n: ['Night Moth', 'Nattfjäril'], kind: 'moth', tag: 'beast', hp: 14, atk: 5, def: 0, spd: 9, ai: 'dust', snd: 'moth' },
  golem: { n: ['Moss Golem', 'Mossgolem'], kind: 'golem', tag: 'moss', hp: 40, atk: 8, def: 4, spd: 2, ai: 'slam', snd: 'golem' },
  irrbloss: { n: ['Will-o-Wisp', 'Irrbloss'], kind: 'wisp', tag: 'shadow', hp: 16, atk: 7, def: 0, spd: 8, ai: 'drain', snd: 'moth' },
  fladder: { n: ['Gloom Bat', 'Skuggfladdermus'], kind: 'bat', tag: 'shadow', hp: 15, atk: 6, def: 0, spd: 10, ai: 'hit', snd: 'moth' },
  alg: { n: ['The Shadow Stag', 'Skuggälgen'], kind: 'stag', tag: 'shadow', hp: 210, atk: 13, def: 4, spd: 5, ai: 'boss', boss: true, snd: 'roar' },
  frostvarg: { n: ['Frost Wolf', 'Frostvarg'], kind: 'wolf2', tag: 'beast', hp: 34, atk: 11, def: 2, spd: 6, ai: 'howl', snd: 'howl' },
  isfjaril: { n: ['Ice Moth', 'Isfjäril'], kind: 'moth2', tag: 'beast', hp: 22, atk: 9, def: 1, spd: 9, ai: 'freeze', snd: 'frost' },
  snogolem: { n: ['Snow Golem', 'Snögolem'], kind: 'golem2', tag: 'moss', hp: 64, atk: 12, def: 6, spd: 2, ai: 'slam', snd: 'golem' },
  isspoke: { n: ['Frost Ghost', 'Isspöke'], kind: 'ghost', tag: 'shadow', hp: 28, atk: 11, def: 1, spd: 8, ai: 'drain', snd: 'frost' },
  vaktare: { n: ['The Winter Warden', 'Vinterväktaren'], kind: 'warden', tag: 'moss', hp: 520, atk: 20, def: 8, spd: 4, ai: 'boss', boss: true, snd: 'roar' },
  // s4: Glödkusten
  krabba: { n: ['Ember Crab', 'Glödkrabba'], kind: 'crab', tag: 'beast', hp: 50, atk: 15, def: 7, spd: 4, ai: 'slam', snd: 'golem' },
  manet: { n: ['Glow Jelly', 'Glödmanet'], kind: 'jelly', tag: 'shadow', hp: 34, atk: 15, def: 1, spd: 9, ai: 'drain', snd: 'moth' },
  tangtroll: { n: ['Kelp Troll', 'Tångtroll'], kind: 'kelp', tag: 'moss', hp: 84, atk: 16, def: 8, spd: 3, ai: 'howl', snd: 'golem' },
  orm: { n: ['The Tide Serpent', 'Tidvattenormen'], kind: 'serpent', tag: 'shadow', hp: 300, atk: 10, def: 10, spd: 5, ai: 'boss', boss: true, snd: 'roar' },
  natjatte: { n: ['The Night Giant', 'Nattjätten'], kind: 'giant', tag: 'shadow', hp: 300, atk: 14, def: 4, spd: 5, ai: 'boss', boss: true, snd: 'roar' },
};

// ======================================================================= KARTAN
// Byarna i ordning. Väg k går från by k-1 till by k. Region 0 = Mörkskogen (by 1–5), region 1 = Frostdalen (by 6–10).
// x/y är platsen på regionens kartsida (0–1). lv = fiendernas nivå på vägen dit. shop = byns affär (utrustning).
export const REGIONS = [
  { id: 'gloom', name: ['Gloomwood', 'Mörkskogen'], music: 'map' },
  { id: 'frost', name: ['Frostvale', 'Frostdalen'], music: 'frost' },
  { id: 'glod', name: ['Ember Coast', 'Glödkusten'], music: 'map' },
];
export const VILLAGES = [
  { n: ['Lanternhome', 'Lyktby'], r: 0, x: 0.5, y: 0.9, lv: 1 },
  { n: ['Moss Glade', 'Mossgläntan'], r: 0, x: 0.24, y: 0.74, lv: 1, foes: ['varg', 'fjaril'] },
  { n: ['Toadstool Hill', 'Svampkullen'], r: 0, x: 0.66, y: 0.6, lv: 2, foes: ['varg', 'fjaril', 'fladder'] },
  { n: ['Owlbridge', 'Ugglebro'], r: 0, x: 0.3, y: 0.44, lv: 4, foes: ['varg', 'golem', 'fladder'] },
  { n: ['Night Cove', 'Nattviken'], r: 0, x: 0.72, y: 0.28, lv: 6, foes: ['irrbloss', 'golem', 'fjaril', 'fladder'] },
  { n: ['Stagfall', 'Älgfallet'], r: 0, x: 0.42, y: 0.1, lv: 8, foes: ['varg', 'irrbloss', 'golem'], boss: 'alg' },
  { n: ['Frostgate', 'Frostporten'], r: 1, x: 0.5, y: 0.88, lv: 11, foes: ['frostvarg', 'isfjaril'] },
  { n: ['Pinehollow', 'Tallsänkan'], r: 1, x: 0.22, y: 0.72, lv: 14, foes: ['frostvarg', 'isfjaril', 'isspoke'] },
  { n: ['Icebell', 'Isklockan'], r: 1, x: 0.7, y: 0.56, lv: 16, foes: ['snogolem', 'isspoke', 'frostvarg'] },
  { n: ['Snowmere', 'Snösjön'], r: 1, x: 0.3, y: 0.38, lv: 18, foes: ['snogolem', 'isfjaril', 'isspoke', 'frostvarg'] },
  { n: ['Winterkeep', 'Vinterborgen'], r: 1, x: 0.56, y: 0.12, lv: 20, foes: ['frostvarg', 'isspoke', 'snogolem'], boss: 'vaktare' },
  { n: ['Ember Harbour', 'Glödhamnen'], r: 2, x: 0.5, y: 0.88, lv: 22, foes: ['krabba', 'manet'] },
  { n: ['Saltcliff', 'Saltklippan'], r: 2, x: 0.24, y: 0.7, lv: 24, foes: ['krabba', 'manet', 'tangtroll'] },
  { n: ['Shell Bay', 'Snäckviken'], r: 2, x: 0.7, y: 0.54, lv: 26, foes: ['tangtroll', 'manet', 'krabba'] },
  { n: ['Beacon Point', 'Fyrudden'], r: 2, x: 0.3, y: 0.36, lv: 28, foes: ['tangtroll', 'krabba', 'manet', 'manet'] },
  { n: ['Tidefall', 'Tidvattnet'], r: 2, x: 0.58, y: 0.12, lv: 30, foes: ['manet', 'krabba', 'tangtroll'], boss: 'orm' },
];
export const REGION_FIRST = VILLAGES.map((v, k) => (k > 0 && VILLAGES[k - 1].r !== v.r ? k : -1)).filter((k) => k > 0);   // [6, 11]: första byn i en ny region
export const LAST_VILLAGE = VILLAGES.length - 1;
// antal möten på vägen till by k
// b1 (balans): nya spelare får en jämnare kurva (villageLv, fightsOn). Sparfiler från 1.0.7 och äldre behåller sina vägar (state.js sätter BAL.ny).
export const BAL = { ny: false };
const NY_LV = [1, 1, 2, 4, 10, 16, 21, 24, 27, 30, 33, 37, 40, 43, 46, 47], NY_MOTEN = [3, 3, 3, 4, 4, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6];
export const villageLv = (k) => (BAL.ny ? NY_LV[k] : VILLAGES[k].lv);
export const fightsOn = (k) => (BAL.ny ? NY_MOTEN[k] : Math.min(5, 3 + Math.floor((k - 1) / 2)));
// lyktolja för att tända byns stora lykta (belöningen när man når den)
export const lightReward = (k) => 120 + k * 60;

// ======================================================================= UTRUSTNING
// s: 'w' vapen (atk) | 'c' amulett (hp). tier 0–4. Säljs i byarnas affärer och faller ibland efter strider.
export const ITEMS = [
  { id: 'w0', s: 'w', tier: 0, p: 3, n: ['Twig Blade', 'Kvistsvärd'] },
  { id: 'c0', s: 'c', tier: 0, p: 10, n: ['Acorn Charm', 'Ekollonsamulett'] },
  { id: 'w1', s: 'w', tier: 1, p: 6, n: ['Mossy Mace', 'Mossig klubba'] },
  { id: 'c1', s: 'c', tier: 1, p: 20, n: ['Glowstone', 'Glödsten'] },
  { id: 'w2', s: 'w', tier: 2, p: 10, n: ['Moonsilver Pin', 'Månsilvernål'] },
  { id: 'c2', s: 'c', tier: 2, p: 34, n: ['Owl Feather Cloak', 'Ugglefjäderkappa'] },
  { id: 'w3', s: 'w', tier: 3, p: 15, n: ['Lantern Lance', 'Lyktlans'] },
  { id: 'c3', s: 'c', tier: 3, p: 50, n: ['Ember Heart', 'Glödhjärta'] },
  { id: 'w4', s: 'w', tier: 4, p: 21, n: ['Frostfang Axe', 'Frosttandsyxa'] },
  { id: 'c4', s: 'c', tier: 4, p: 72, n: ['Aurora Locket', 'Norrskensmedaljong'] },
  { id: 'w5', s: 'w', tier: 5, p: 27, n: ['Ember Trident', 'Glödtreudd'] },
  { id: 'c5', s: 'c', tier: 5, p: 94, n: ['Coral Charm', 'Korallamulett'] },
  // Frostsetet (regionspaketet): bättre än allt man kan köpa i Frostdalen
  { id: 'fw', s: 'w', tier: 5, p: 26, n: ['Snowstar Sword', 'Snöstjärnesvärd'], set: true },
  { id: 'fc', s: 'c', tier: 5, p: 90, n: ['Snowstar Mantle', 'Snöstjärnemantel'], set: true },
  { id: 'fx', s: 'c', tier: 5, p: 90, n: ['Snowstar Mittens', 'Snöstjärnevantar'], set: true },
];
export const ITEM = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
export const itemCost = (it) => Math.round(60 * Math.pow(2.1, it.tier));
// vilka varor byns affär har (by k): de två närmaste nivåerna
export const shopItems = (k) => { const t = Math.min(5, Math.floor(k / 2)); return ITEMS.filter((i) => !i.set && (i.tier === t || i.tier === Math.max(0, t - 1))).map((i) => i.id); };

// ======================================================================= DAGENS GÅVA (sju kort, förlåtande svit)
// dag 7 = den sällsynta följeslagaren Flimmer första gången, sedan en stor kista
export const GIFTS = [
  { oil: 80 }, { oil: 120 }, { potion: 1, oil: 60 }, { oil: 180 }, { item: true, oil: 80 }, { oil: 240 }, { rare: 'flimmer', oil: 400 },
];

// ======================================================================= LÄGRET
export const CAMP = { rate: 40, perVillage: 12, cap: 500 };   // olja per timme (+ per tänd by), taket (×2 med Lyktsmedens förråd)

// ======================================================================= PRESTATIONER (Game Center lanternfolk.ach.<id>)
// s3: kombinationerna och boken. Förmågan (hero/ab) gör dubbel skada på en fiende som har märket st, som vännens förmåga (by) ger.
export const COMBOS = [
  { id: 'c1', hero: 'igel', ab: 'roll', st: 'slime', by: 'groda:slime', n: ['Slime and Spikes', 'Slem och taggar'] },
  { id: 'c2', hero: 'ekorre', ab: 'aim', st: 'sleep', by: 'rav:lull', n: ['Wake-up Call', 'Väckarklockan'] },
  { id: 'c3', hero: 'flimmer', ab: 'swarm', st: 'burn', by: 'skramma:glow', n: ['Firestorm', 'Eldstormen'] },
  { id: 'c4', hero: 'gravling', ab: 'hammer', st: 'stun', by: 'skramma:scare', n: ['Ringing Hammer', 'Ringande hammaren'] },
  { id: 'c5', hero: 'snohare', ab: 'snowball', st: 'burn', by: 'skramma:glow', n: ['Steam Cloud', 'Ångmolnet'] },
  { id: 'c6', hero: 'rav', ab: 'jab', st: 'slime', by: 'groda:slime', n: ['Sticky Note', 'Klibbig ton'] },
];
export const COMBO_OIL = 100;

// s5: lägrets byggnader – tre nivåer var, betalas med olja, små bonusar i striden
export const BUILD = {
  smedja: { n: ['Smithy', 'Smedja'], icon: 'anvil', per: 0.05, eff: ['+{0}% damage in battle', '+{0} % skada i striden'] },
  kok: { n: ['Kitchen', 'Kök'], icon: 'potion', per: 0.06, eff: ['+{0}% health in battle', '+{0} % liv i striden'] },
  torn: { n: ['Lookout tower', 'Utkikstorn'], icon: 'eye', per: 0.1, eff: ['+{0}% oil from battles', '+{0} % olja från striderna'] },
};
export const BUILD_ORDER = ['smedja', 'kok', 'torn'];
export const BUILD_COST = [600, 2000, 5000];
export const BUILD_LIT = 2;

export const ACHS = [
  { id: 'first_win', p: 10, n: ['First Light', 'Första ljuset'], d: ['Win your first battle.', 'Vinn din första strid.'] },
  { id: 'combo', p: 10, n: ['Slime and Spikes', 'Slem och taggar'], d: ['Land a double-damage combo.', 'Gör en kombination med dubbel skada.'] },
  { id: 'village3', p: 20, n: ['Lamplighter', 'Lykttändare'], d: ['Light 3 villages.', 'Tänd 3 byar.'] },
  { id: 'stag', p: 40, n: ['Stag Tamer', 'Älgtämjare'], d: ['Defeat the Shadow Stag.', 'Besegra Skuggälgen.'] },
  { id: 'warden', p: 60, n: ['Winter Is Over', 'Vintern är slut'], d: ['Defeat the Winter Warden.', 'Besegra Vinterväktaren.'] },
  { id: 'recruit', p: 15, n: ['Growing Caravan', 'Karavanen växer'], d: ['Recruit a new companion.', 'Värva en ny följeslagare.'] },
  { id: 'lv10', p: 20, n: ['Seasoned', 'Erfaren'], d: ['Raise a companion to level 10.', 'Höj en följeslagare till nivå 10.'] },
  { id: 'tree', p: 25, n: ['Full Bloom', 'Full blom'], d: ['Unlock all five tree steps on a companion.', 'Lås upp alla fem stegen i ett färdighetsträd.'] },
  { id: 'wins25', p: 20, n: ['Night Walker', 'Nattvandrare'], d: ['Win 25 battles.', 'Vinn 25 strider.'] },
  { id: 'wins100', p: 40, n: ['Keeper of the Light', 'Ljusets väktare'], d: ['Win 100 battles.', 'Vinn 100 strider.'] },
  { id: 'streak10', p: 25, n: ['Unbroken', 'Obruten'], d: ['Win 10 battles in a row.', 'Vinn 10 strider i rad.'] },
  { id: 'daily7', p: 25, n: ['A Week of Lanterns', 'En vecka av lyktor'], d: ['Open the daily gift 7 days in a row.', 'Öppna dagens gåva 7 dagar i rad.'] },
  { id: 'giant', p: 30, n: ['Giant Slayer', 'Jättedräpare'], d: ['Defeat the weekly Night Giant.', 'Besegra veckans Nattjätte.'] },
  { id: 'gear', p: 10, n: ['Well Equipped', 'Väl rustad'], d: ['Give every party member a weapon and a charm.', 'Ge alla i gruppen ett vapen och en amulett.'] },
];

// ======================================================================= DAGENS VÄG OCH VECKANS JÄTTE
export const DAILY_FOES = [['varg', 'fjaril'], ['fladder', 'irrbloss'], ['golem', 'varg'], ['frostvarg', 'isfjaril'], ['isspoke', 'snogolem']];

// ======================================================================= NAMN TILL VÄNNERNA
export const NICK_A = ['Brave', 'Cosy', 'Glowing', 'Quiet', 'Merry', 'Sleepy', 'Lucky', 'Starry', 'Mossy', 'Golden'];
export const NICK_B = ['Lantern', 'Hedgehog', 'Frog', 'Owl', 'Fox', 'Badger', 'Firefly', 'Moth', 'Scarecrow', 'Squirrel'];

// ======================================================================= KÖPEN
// usd = baspris i USA (Apple räknar om). Köpen är paket med fast innehåll – aldrig slumplådor.
export const PRODUCTS = {
  olja: { once: false, usd: '$0.99', icon: 'oil', n: ['Jar of Lantern Oil', 'Kruka lyktolja'], d: ['1,500 lantern oil for upgrades.', '1 500 lyktolja till uppgraderingar.'] },
  startkaravan: { once: true, usd: '$1.99', icon: 'owl', n: ['Starter Caravan', 'Startkaravan'], d: ['Luna the Moon Owl (healer), 2,000 oil and a 4th place in the party.', 'Månugglan Luna (helare), 2 000 olja och en fjärde plats i gruppen.'] },
  lyktsmed: { once: true, usd: '$3.99', icon: 'lantern', n: ["Lanternsmith's Store", 'Lyktsmedens förråd'], d: ['The camp lantern gathers double oil forever, and holds twice as much.', 'Lägrets lykta samlar dubbelt så mycket olja för alltid, och rymmer dubbelt så mycket.'] },
  frostpaket: { once: true, usd: '$5.99', icon: 'snow', n: ['Frostvale Pack', 'Regionspaket Frostdalen'], d: ['Two unique companions, Tuva the Polar Bear Cub and Vinja the Snow Hare, and the Snowstar gear set.', 'Två unika följeslagare, isbjörnsungen Tuva och snöharen Vinja, och utrustningssetet Snöstjärnan.'] },
  allt: { once: true, usd: '$19.99', icon: 'crown', n: ['The Grand Caravan', 'Stora karavanen'], d: ['Everything: the Starter Caravan, the Lanternsmith\u2019s Store, the Frostvale Pack, Flicker the Firefly Mage and 10,000 oil.', 'Allt: Startkaravanen, Lyktsmedens förråd, Frostdalspaketet, eldflugan Flimmer och 10 000 olja.'] },
  // 1.1 (p5): större oljeköp, förbrukas. Kruka ändras inte.
  sack: { once: false, nytt: true, usd: '$2.99', icon: 'sack', n: ['Sack of Lantern Oil', 'Säck lyktolja'], d: ['5,000 lantern oil for upgrades.', '5 000 lyktolja till uppgraderingar.'] },
  tunna: { once: false, nytt: true, usd: '$5.99', icon: 'barrel', n: ['Barrel of Lantern Oil', 'Tunna lyktolja'], d: ['12,000 lantern oil for upgrades.', '12 000 lyktolja till uppgraderingar.'] },
  // 1.1 (p6): karavanens utseenden, bara utseende (syns på kartan och i lägret)
  vagn_frost: { once: true, nytt: true, look: true, usd: '$0.99', icon: 'vagn_frost', n: ['Frost Wagon', 'Frostvagnen'], d: ['An ice-blue wagon with a blue lantern, on the map and in the Camp. Looks only.', 'En isblå vagn med blå lykta, på kartan och i Lägret. Bara utseende.'] },
  vagn_glod: { once: true, nytt: true, look: true, usd: '$0.99', icon: 'vagn_glod', n: ['Ember Wagon', 'Glödvagnen'], d: ['A sea-green wagon with an ember lantern, on the map and in the Camp. Looks only.', 'En havsgrön vagn med glödlykta, på kartan och i Lägret. Bara utseende.'] },
  vagn_guld: { once: true, nytt: true, look: true, usd: '$1.99', icon: 'vagn_guld', n: ['Golden Wagon', 'Guldvagnen'], d: ['A golden wagon with a violet lantern and a starry canopy, on the map and in the Camp. Looks only.', 'En gyllene vagn med violett lykta och stjärnhimmel på kapellet, på kartan och i Lägret. Bara utseende.'] },
};
// p6: vagnarna i ordning (bas är gratis)
export const WAGONS = ['bas', 'vagn_frost', 'vagn_glod', 'vagn_guld'];
export const WAGON_BAS = ['Lantern Wagon', 'Lyktvagnen'];
// u5: det billiga första köpet först, Stora karavanen sist som «Bäst värde»
export const SHOP_ORDER = ['startkaravan', 'lyktsmed', 'frostpaket', 'olja', 'sack', 'tunna', 'vagn_frost', 'vagn_glod', 'vagn_guld', 'allt'];
