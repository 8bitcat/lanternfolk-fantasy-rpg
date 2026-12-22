// Formverktyget för omritningen (Opus 5.6, 22 dec 2026): skulpterar figurer i Drömgårdens stil med ljuset uppifrån
// vänster. En bildpunkt är fortfarande en spelpixel. Allt läggs i lager med del(): varje lager får en mörkare skarv
// mot det som ligger under, så att armar, huvuden och hattar skiljs åt utan svarta linjer.
const A = window.ARK;
const LX = -0.52, LY = -0.66, LZ = 0.54;
const ton = (R, v, bias = 0) => { if (!Array.isArray(R)) return R; const n = R.length, t = Math.max(0, Math.min(0.999, (0.99 - v) / 1.55 + bias)); return R[Math.floor(t * n)]; };
export { A };
export const PL = A.PAL;

// skuggat klot; cx/cy får vara halva tal
export function ell(P, cx, cy, rx, ry, R, bias = 0) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) P.px(x, y, ton(R, dx * LX + dy * LY + Math.sqrt(1 - d) * LZ, bias));
  }
}
// kapsel med varierande tjocklek (armar, ben, svansar)
export function cap(P, x0, y0, x1, y1, r0, r1, R, bias = 0) {
  const m = Math.max(r0, r1) + 1, vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
  for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
    const px = x + 0.5, py = y + 0.5, t = Math.max(0, Math.min(1, ((px - x0) * vx + (py - y0) * vy) / l2)), r = r0 + (r1 - r0) * t;
    const dx = (px - x0 - vx * t) / r, dy = (py - y0 - vy * t) / r, d = dx * dx + dy * dy;
    if (d <= 1) P.px(x, y, ton(R, dx * LX + dy * LY + Math.sqrt(1 - d) * LZ, bias));
  }
}
// kurva av kapslar genom punkter [[x, y, r], …]
export function kurva(P, pts, R, bias = 0) { for (let i = 1; i < pts.length; i++) cap(P, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], pts[i - 1][2], pts[i][2], R, bias); }
// fylld polygon i en färg
export function poly(P, pts, c) {
  const ys = pts.map((p) => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
    const xs = [], yy = y + 0.5;
    for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; if ((y1 <= yy) !== (y2 <= yy)) xs.push(x1 + ((yy - y1) / (y2 - y1)) * (x2 - x1)); }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) P.px(x, y, c);
  }
}
// ljus kant uppe/vänster och mörk nere/höger på allt som ritats i lagret
export function kant(P, ljus, mork) {
  const s = P.d.slice(), g = (x, y) => (x < 0 || y < 0 || x >= P.w || y >= P.h ? -1 : s[y * P.w + x]);
  for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) {
    if (g(x, y) < 0) continue;
    if (mork != null && (g(x + 1, y) < 0 || g(x, y + 1) < 0)) P.px(x, y, mork);
    else if (ljus != null && (g(x - 1, y) < 0 || g(x, y - 1) < 0)) P.px(x, y, ljus);
  }
}
// pixelkarta: rader av tecken, leg = {tecken: färg}
export function karta(P, x, y, rader, leg) { rader.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = leg[r[i]]; if (c != null) P.px(x + i, y + j, c); } }); }
// ett lager ovanpå det som finns, flyttat (dx, dy), med skarv
export function del(P, fn, dx = 0, dy = 0, skarv = 1) {
  const L = A.Pix(P.w, P.h); fn(L); dx = Math.round(dx); dy = Math.round(dy);
  const l = (x, y) => L.get(x - dx, y - dy);
  if (skarv) for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) {
    if (l(x, y) >= 0) continue;
    const u = P.get(x, y); if (u < 0) continue;
    const ned = l(x, y - 1) >= 0 || l(x - 1, y) >= 0, upp = l(x, y + 1) >= 0 || l(x + 1, y) >= 0;
    if (ned) P.px(x, y, A.mix(A.mul(u, 0.58), 0x2a1c2e, 0.06)); else if (upp) P.px(x, y, A.mul(u, 0.74));
  }
  for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) { const c = l(x, y); if (c >= 0) P.px(x, y, c); }
  if (L.lamp) P.lamp = [L.lamp[0] + dx, L.lamp[1] + dy];
  return L;
}
// som del(), men lagret är bara en liten ruta kring fotpunkten (x, y): mycket snabbare för träd på stora bilder
export function lokal(P, x, y, fn, rx = 15, upp = 34, ner = 4) {
  const w = rx * 2 + 1, h = upp + ner + 1, L = A.Pix(w, h), x0 = Math.round(x) - rx, y0 = Math.round(y) - upp; fn(L, rx, upp);
  const l = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? -1 : L.d[j * w + i]);
  for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) {
    if (l(i, j) >= 0) continue; const u = P.get(x0 + i, y0 + j); if (u < 0) continue;
    if (l(i, j - 1) >= 0 || l(i - 1, j) >= 0) P.px(x0 + i, y0 + j, A.mix(A.mul(u, 0.58), 0x2a1c2e, 0.06)); else if (l(i, j + 1) >= 0 || l(i + 1, j) >= 0) P.px(x0 + i, y0 + j, A.mul(u, 0.74));
  }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = l(i, j); if (c >= 0) P.px(x0 + i, y0 + j, c); }
}
// ta bort en pixel
export const hal = (P, x, y) => { if (x >= 0 && y >= 0 && x < P.w && y < P.h) P.d[y * P.w + x] = -1; };
