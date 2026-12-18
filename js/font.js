// Lanternfolks eget pixeltypsnitt – «lyktsken och sagobok».
// Versalerna har små klackar och näbbar (B, D, E, L, P, R, T), skålarna är runda och a/g/y har egna sagoformer.
// Mått: versalhöjd 7 px (rad 0–6), gemenhöjd 5 px (rad 2–6), underhäng 2 px (rad 7–8). Varje tecken har egen bredd.
//
// Så läses ritningarna nedan: en rad per tecken, först tecknet och sedan dess pixelrader åtskilda av mellanslag.
//   x = bläck, - = tomt. Rader som är kortare än den längsta fylls ut med tomt till höger.
//   Färre än 7 rader ställs mot baslinjen (rad 6), så gemener och skiljetecken behöver inte tomma rader överst.
//   Efter | kommer underhänget (rad 7 och 8), t.ex. svansen på g, p och y.

const VERSALER = `
A -xx- x--x x--x x--x xxxx x--x x--x
B xxx- -x-x -x-x -xx- -x-x -x-x xxx-
C -xxx x--x x--- x--- x--- x--x -xx-
D xxx- -x-x -x-x -x-x -x-x -x-x xxx-
E xxxx -x-x -x-- -xx- -x-- -x-x xxxx
F xxxx -x-x -x-- -xx- -x-- -x-- xxx-
G -xxx x--x x--- x-xx x--x x--x -xxx
H x--x x--x x--x xxxx x--x x--x x--x
I xxx -x- -x- -x- -x- -x- xxx
J -xxx --x- --x- --x- --x- x-x- -x--
K x--x x-x- x-x- xx-- x-x- x--x x--x
L xxx- -x-- -x-- -x-- -x-- -x-x xxxx
M x---x xx-xx x-x-x x---x x---x x---x x---x
N x--x xx-x xx-x x-xx x--x x--x x--x
O -xx- x--x x--x x--x x--x x--x -xx-
P xxx- -x-x -x-x -xx- -x-- -x-- xxx-
Q -xx- x--x x--x x--x x--x x--x -xx-|--xx
R xxx- -x-x -x-x -xx- -x-x -x-x xx-x
S -xxx x--x x--- -xx- ---x x--x xxx-
T xxxxx x-x-x --x-- --x-- --x-- --x-- -xxx-
U x--x x--x x--x x--x x--x x--x -xxx
V x---x x---x x---x -x-x- -x-x- -x-x- --x--
W x---x x---x x---x x-x-x x-x-x x-x-x -x-x-
X x---x -x-x- -x-x- --x-- -x-x- -x-x- x---x
Y x---x -x-x- -x-x- --x-- --x-- --x-- -xxx-
Z xxxx x--x ---x --x- -x-- x--x xxxx
`;

// gemener: enkelvånings-a med svans, öppen g-ögla, y med sned svans, klackar på b, h, k och p
const GEMENER = `
a -xxx x--x x--x x-xx -x-x
b xx-- -x-- -xx- -x-x -x-x -x-x -xx-
c -xx x-x x-- x-- -xx
d --xx ---x -xxx x--x x--x x--x -xxx
e -xx- x--x xxxx x--- -xx-
f -xx -x- xxx -x- -x- -x- xx-
g -xxx x--x x--x -xxx ---x|x--x -xx-
h xx-- -x-- -xx- -x-x -x-x -x-x -x-x
i x - x x x x x
j -x -- -x -x -x -x -x|-x x-
k xx-- -x-- -x-x -xx- -xx- -x-x -x-x
l x x x x x x x
m -x-x- x-x-x x-x-x x-x-x x-x-x
n x-x- xx-x x--x x--x x--x
o -xx- x--x x--x x--x -xx-
p xxx- -x-x -x-x -x-x -xx-|-x-- xxx-
q -xxx x--x x--x x--x -xxx|---x --xx
r x-x xx- x-- x-- xx-
s -xx x-- -x- --x xx-
t -x- xxx -x- -x- -x- --x
u x--x x--x x--x x-xx -x-x
v x---x x---x x---x -x-x- --x--
w x---x x---x x-x-x x-x-x -x-x-
x x-x x-x -x- x-x x-x
y x--x x--x -x-x --xx ---x|--x- xx--
z xxx --x -x- x-- xxx
ı x x x x x
`;

// siffror i gammal boktryckarstil: smal nolla, öppen fyra, böjda 2, 3, 6 och 9
const SIFFROR = `
0 -x- x-x x-x x-x x-x x-x -x-
1 -x- xx- -x- -x- -x- -x- xxx
2 -xx- x--x ---x ---x -xx- x--- xxxx
3 -xx- x--x ---x -xx- ---x x--x -xx-
4 --x- -xx- x-x- x-x- xxxx --x- --x-
5 xxxx x--- x--- xxx- ---x x--x -xx-
6 --x- -x-- x--- xxx- x--x x--x -xx-
7 xxxx x--x ---x --x- --x- -x-- -x--
8 -xx- x--x -xx- x--x x--x x--x -xx-
9 -xx- x--x x--x -xxx ---x --x- -x--
`;

// skiljetecken; streck och räknetecken ligger mitt på gemenhöjden (rad 4)
const TECKEN = `
. x
, x|x
! x x x x - x
? xx- --x --x -x- -x- --- -x-
¿ -x- --- -x- -x- x-- x-- -xx
¡ x - x x x x
: x - - x
; x - - x|x
' x x - - - - -
’ xx -x - - - - -
‘ x- xx - - - - -
" x-x x-x - - - - -
“ -x-x x-x- x-x- - - - -
” -x-x -x-x x-x- - - - -
- - - - - xx - -
– - - - - xxxx - -
— - - - - xxxxxx - -
( -x x- x- x- x- x- x-|-x
) x- -x -x -x -x -x -x|x-
[ xx x- x- x- x- x- x-|xx
] xx -x -x -x -x -x -x|xx
/ --x --x -x- -x- -x- x-- x--
+ - - - -x- xxx -x- -
= - - - xxx - xxx -
× - - - x-x -x- x-x -
· - - - - x - -
* -x- xxx x-x - - - -
° xxx x-x xxx - - - -
% xx-- xx-x ---x --x- -x-- x-xx --xx
& -xx-- x--x- -xx-- -x--x x-xx- x--x- -xx-x
# -x-x- xxxxx -x-x- xxxxx -x-x-
@ -xxx- x---x x-xxx x-x-x x-xx- x---- -xxx-
« - - - -x-x x-x- -x-x -
» - - - x-x- -x-x x-x- -
… x-x-x
< --x -x- x-- -x- --x
> x-- -x- --x -x- x--
_ -|xxxx
`;

// valutor (priser från App Store kommer i köparens egen valuta)
const VALUTOR = `
$ -x- xxx x-- -x- --x xxx -x-
€ -xxx x--- xxx- x--- xxx- x--- -xxx
£ --xx -x-- -x-- xxx- -x-- -x-x xxxx
¥ x---x -x-x- --x-- xxxxx --x-- xxxxx --x--
₹ xxxx --x- xxxx --x- xx-- --x- ---x
₩ x---x xxxxx x-x-x xxxxx x-x-x -x-x- -x-x-
₽ -xx- -x-x -x-x xxx- -x-- xxx- -x--
₺ -x-- -x-- -xxx xx-- -xxx -x-x -xx-
₫ ---x --xx -xxx x--x -xxx - xxxx
₪ xxxx- x---x x-x-x x-x-x x-x-x x---x -xxxx
₱ xxx- x--x xxxx x--x xxx- x--- x---
฿ -x-- xxx- x--x xxx- x--x xxx- -x--
`;

// spelets egna symboler: stjärnor, hjärta, not, pil, bock, kryss och prick
const SYMBOLER = `
★ ---x--- --xxx-- xxxxxxx xxxxxxx -xxxxx- -xxxxx- -xx-xx-
☆ ---x--- --x-x-- xx---xx x-----x -x---x- -x-x-x- -xx-xx-
♥ - xx-xx xxxxx xxxxx -xxx- --x-- -
♪ --xx --xx --x- --x- -xx- xxx- -x--
→ --x-- ---x- xxxxx ---x- --x--
✓ ----x ----x ---x- x-x-- -x---
✗ x--x -xx- -xx- x--x
● - - -xx- xxxx xxxx -xx- -
`;

// nordiska och andra egna bokstäver som inte går att bygga av grundbokstav + märke
const SARSKILDA = `
ß -xx- x--x x-x- x--x x--x x--x x-x-
æ xx-x- --x-x -xxxx x-x-- -xxxx
Æ -xxxx x-x-x x-x-- xxxx- x-x-- x-x-x x-xxx
œ -x-x- x-x-x x-xxx x-x-- -x-xx
Œ -xxxx x-x-x x-x-- x-xx- x-x-- x-x-x -xxxx
ø -xxx x-xx xx-x x--x xxx-
Ø -xxx x--x x-xx x-xx xx-x x--x xxx-
Ł xxx- -x-- -x-- -xx- xx-- -x-x xxxx
ł -x- -x- -xx xx- -x- -x- -x-
`;

const HOJD = 9;        // rad 0–8 i atlasen
const BASLINJE = 7;    // antal rader ovanför underhänget
const MELLANSLAG = 3;  // bredden på ett mellanslag i px

// En ritning blir en lista med pixelrader uppifrån (rad 0 = versalens topp), med underhänget sist.
function tolka(ritning) {
  const [ovan, under = ''] = ritning.split('|');
  const radOvan = ovan.trim().split(/\s+/);
  const tomma = Array(Math.max(0, BASLINJE - radOvan.length)).fill('');
  return [...tomma, ...radOvan, ...under.trim().split(/\s+/).filter(Boolean)];
}

const tecken = new Map();   // tecken → lista med pixelrader (strängar av x och -)
for (const blad of [VERSALER, GEMENER, SIFFROR, TECKEN, VALUTOR, SYMBOLER, SARSKILDA]) {
  for (const rad of blad.split('\n')) {
    if (!rad.trim()) continue;
    const t = String.fromCodePoint(rad.codePointAt(0));
    tecken.set(t, tolka(rad.slice(t.length)));
  }
}

// ---------- accenter: grundbokstav + märke, så att alla 15 språken får sina bokstäver ----------
// Märken ovanför ritas i rad 0–1. Gemener har redan de raderna fria. Versaler byter till en hoptryckt
// form på fem rader (rad 2–6), ritad för hand i KOMPAKT, så att märket får plats inom versalhöjden.
const OVANFOR = {
  '\u0300': ['x-', '-x'],     // grav: à è ì ò ù
  '\u0301': ['-x', 'x-'],     // akut: á é í ó ú ć ń ś ź ý
  '\u0302': ['-x-', 'x-x'],   // cirkumflex: â ê î ô û
  '\u0303': ['-x-x', 'x-x-'], // tilde: ã ñ õ
  '\u0308': ['x-x', '-'],     // trema: ä ë ï ö ü ÿ (dras ut till bokstavens bredd)
  '\u0307': ['x', '-'],       // punkt: ż İ
  '\u0306': ['x-x', 'xxx'],   // breve: ğ
  '\u030C': ['x-x', '-x-'],   // hake: č ř š ž
  '\u030A': ['xx', 'xx'],     // ring: å ů
};
const NEDANFOR = {
  '\u0327': ['-x', 'xx'],     // cedilj: ç ş (mitt under)
  '\u0328': ['x-', '-x'],     // ogonek: ą ę (i högra hörnet)
};
// Gemener där märket annars smälter ihop med bokstavens topp får en kortare kropp (rad 3–6) och en tom rad under märket.
const LAGRE = { i: '-x- -x- -x- -x-', n: 'xxx- x--x x--x x--x' };
const KOMPAKT = {
  A: '-xx- x--x xxxx x--x x--x', C: '-xxx x--- x--- x--x -xx-', E: 'xxxx x--- xxx- x--- xxxx',
  G: '-xxx x--- x-xx x--x -xxx', I: 'xxx -x- -x- -x- xxx', N: 'x--x xx-x x-xx x--x x--x',
  O: '-xx- x--x x--x x--x -xx-', R: 'xxx- -x-x -xx- -x-x xx-x', S: '-xxx x--- -xx- ---x xxx-',
  U: 'x--x x--x x--x x--x -xxx', Y: 'x---x -x-x- --x-- --x-- -xxx-', Z: 'xxxx ---x -xx- x--- xxxx',
};
const BYGGS = 'àáâãäåçèéêëìíîïñòóôõöùúûüÿąćęńśźżğşčřšžýů' + 'ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜĄĆĘŃŚŹŻĞŞİČŘŠŽÝ';

// lägger en rad mitt i (eller med start vid kol) en tom rad av bredden b
const placera = (bit, b, kol = Math.round((b - bit.length) / 2)) =>
  [...Array(b)].map((_, k) => (bit[k - kol] === 'x' ? 'x' : '-')).join('');

function bygg(t) {
  const [grund, marke, ...extra] = t.normalize('NFD');
  if (!marke || extra.length || !tecken.has(grund)) return null;
  const versal = grund !== grund.toLowerCase();
  if (OVANFOR[marke]) {
    // i tappar sin prick när den får ett märke (ì í î ï)
    let kropp = LAGRE[grund] ? tolka(LAGRE[grund]) : tecken.get(grund);
    if (versal) kropp = ['', '', ...(KOMPAKT[grund] ? KOMPAKT[grund].split(' ') : kropp.filter((_, n) => n !== 2 && n !== 4))];
    const [m0, m1] = OVANFOR[marke];
    const egen = Math.max(...kropp.map((r) => r.length));
    const bredd = Math.max(m0.length, egen);
    const rader = kropp.map((r) => placera(r, bredd, Math.round((bredd - egen) / 2)));
    rader[0] = marke === '\u0308' ? 'x' + '-'.repeat(bredd - 2) + 'x' : placera(m0, bredd);
    rader[1] = placera(m1, bredd);
    return rader;
  }
  if (NEDANFOR[marke]) {
    const rader = tecken.get(grund).slice(0, BASLINJE);
    const bredd = Math.max(...rader.map((r) => r.length));
    const [n0, n1] = NEDANFOR[marke];
    const kol = marke === '\u0328' ? bredd - 2 : Math.floor((bredd - 2) / 2);
    return [...rader, placera(n0, bredd, kol), placera(n1, bredd, kol)];
  }
  return null;
}
for (const t of BYGGS) if (!tecken.has(t)) { const r = bygg(t); if (r) tecken.set(t, r); }

// ---------- atlas: alla tecken bredvid varandra på en rad ----------
// Först en vit mask en gång, sedan en färgad kopia per färg (maskens pixlar fylls med färgen via source-in).
const plats = new Map();   // tecken → { x, b } i atlasen
let atlasBredd = 0;
for (const [t, rader] of tecken) {
  const b = Math.max(1, ...rader.map((r) => r.length));
  plats.set(t, { x: atlasBredd, b, rader });
  atlasBredd += b + 1;
}
let mask = null;
const fargade = new Map();
function atlasI(farg) {
  if (fargade.has(farg)) return fargade.get(farg);
  if (!mask) {
    mask = document.createElement('canvas');
    mask.width = atlasBredd; mask.height = HOJD;
    const m = mask.getContext('2d');
    m.fillStyle = '#fff';
    for (const { x, rader } of plats.values()) {
      rader.forEach((r, y) => { for (let k = 0; k < r.length; k++) if (r[k] === 'x') m.fillRect(x + k, y, 1, 1); });
    }
  }
  const duk = document.createElement('canvas');
  duk.width = atlasBredd; duk.height = HOJD;
  const d = duk.getContext('2d');
  d.drawImage(mask, 0, 0);
  d.globalCompositeOperation = 'source-in';
  d.fillStyle = farg;
  d.fillRect(0, 0, atlasBredd, HOJD);
  fargade.set(farg, duk);
  return duk;
}

// tecken som saknas ritas som grundbokstaven utan accent (ő → o), annars som frågetecken
const grundTecken = (t) => t.normalize('NFD').charAt(0);
const slaUpp = (t) => plats.get(t) || plats.get(grundTecken(t)) || plats.get('?');

export const LINE = 11; // radavstånd i px vid skala 1

// klarar typsnittet hela strängen? (valutor från App Store kan vara sådana vi inte ritat)
export const known = (str) => Array.from(String(str)).every((t) => t === ' ' || plats.has(t) || plats.has(grundTecken(t)));

// textens bredd i px: teckenbredd + 1 px luft, utan luft efter sista tecknet
export function textW(str, scale = 1) {
  let px = 0;
  for (const t of String(str)) px += t === ' ' ? MELLANSLAG : slaUpp(t).b + 1;
  return px > 0 ? (px - 1) * scale : 0;
}

function ritaRad(c, str, x, y, farg, skala) {
  const duk = atlasI(farg);
  let penna = x;
  for (const t of String(str)) {
    if (t === ' ') { penna += MELLANSLAG * skala; continue; }
    const p = slaUpp(t);
    c.drawImage(duk, p.x, 0, p.b, HOJD, penna, y, p.b * skala, HOJD * skala);
    penna += (p.b + 1) * skala;
  }
}

const RUNTOM = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];

// o: { color, scale, align: 'l' | 'c' | 'r', shadow: färg (1 px under), outline: färg (kant runt om) }
export function text(c, str, x, y, o = {}) {
  const skala = o.scale || 1;
  const s = String(str);
  let vx = x;
  if (o.align === 'c') vx -= Math.round(textW(s, skala) / 2);
  if (o.align === 'r') vx -= textW(s, skala);
  vx = Math.round(vx);
  const vy = Math.round(y);
  if (o.outline) for (const [dx, dy] of RUNTOM) ritaRad(c, s, vx + dx * skala, vy + dy * skala, o.outline, skala);
  if (o.shadow) ritaRad(c, s, vx, vy + skala, o.shadow, skala);
  ritaRad(c, s, vx, vy, o.color || '#e9dcc0', skala);
}

// bryter texten i rader som får plats i maxW px; \n ger alltid ny rad och ett för långt ord får en egen rad
export function wrap(str, maxW, scale = 1) {
  const rader = [];
  String(str).split('\n').forEach((stycke) => {
    let pagaende = null;
    for (const ord of stycke.split(' ')) {
      if (pagaende === null) { pagaende = ord; continue; }
      const provad = pagaende === '' ? ord : `${pagaende} ${ord}`;
      if (pagaende === '' || textW(provad, scale) <= maxW) pagaende = provad;
      else { rader.push(pagaende); pagaende = ord; }
    }
    rader.push(pagaende ?? '');
  });
  return rader;
}

// ritar radbruten text och svarar med antalet rader.
// o.n = visa högst så många tecken (skrivmaskinseffekten), o.lh = eget radavstånd, align 'c' centrerar i maxW.
export function para(c, str, x, y, maxW, o = {}) {
  const skala = o.scale || 1;
  const rader = wrap(str, maxW, skala);
  const steg = (o.lh || LINE) * skala;
  let kvar = o.n == null ? Infinity : o.n;
  const vx = o.align === 'c' ? x + maxW / 2 : x;
  for (let i = 0; i < rader.length && kvar > 0; i++) {
    const rad = rader[i];
    text(c, kvar >= rad.length ? rad : rad.slice(0, kvar), vx, y + i * steg, o);
    kvar -= rad.length + 1;
  }
  return rader.length;
}
