// s08 "Three traps", each shown failing (error red) and then fixed (found green). Numbers from code/examples.json.
// 1. Cleaned copies: a pile of copied tiles heaps up (red), then gives way to the row walked by two hands (0 copies).
// 2. Case: 'R' is 82 and 'r' is 114, so a raw compare says they differ (Race car wrongly false); lower-case both: 114 = 114.
// 3. += in a loop: rows of 1, 2, ... 7 tiles are laid (28 placed, red); a tray of 7 glued once (green).
import { E, ramp, win, lerp, clamp, bump, camRig, studio, eyebrow, tag, hud, pin, text, pill } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { letterRow, letterTile, tray, bunting, hudHtml, hand , ground } from "./tiles.js";
import D from "./data.js";

const PILE = 21;
export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  ground(W);
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Strings");
  const S1 = -18, S2 = 0, S3 = 18;
  const bd = backdrop(W, { cx: 0, z: -10, seed: 53 });
  const flags = bunting(W, [-26, 7.0, -3.5], [26, 7.0, -3.5], { n: 34, sag: 1.2 });
  // 1: the pile, then the row with two hands
  const letters = [...D.lower];
  const pile = [...Array(PILE)].map((_, i) => letterTile(W, letters[i % letters.length], { w: 0.85, h: 0.95, d: 0.26, size: 80 }));
  const pileXYZ = [...Array(PILE)].map((_, i) => { const a = i * 2.39996, r = 0.35 + 0.16 * i ** 0.85; return [S1 + Math.cos(a) * r * 0.9, 0.0 + Math.max(0, 1.7 - r * 0.6) , Math.sin(a) * r * 0.35, Math.sin(i * 1.7) * 0.5]; });
  const row1 = letterRow(W, D.cells, { cx: S1, gap: 1.05, w: 0.92, h: 1.0, size: 92 });
  const h1 = hand(W, P.teal, "left"), h2 = hand(W, P.indigo, "right", { phase: 1.7, cuff: P.coral });
  const bad1 = pill(W, "✗ a new pile every copy", { size: 46, color: P.error }), good1 = pill(W, "✓ two hands, no copies", { size: 46, color: P.foundInk });
  // 2: R vs r
  const tR = letterTile(W, "R", { size: 150, w: 1.7, h: 1.8 }), tr = letterTile(W, "r", { size: 150, w: 1.7, h: 1.8 });
  const nR = pill(W, "", { font: "mono", size: 76, color: P.ink }), nr = pill(W, "", { font: "mono", size: 76, color: P.ink });
  const op = tag(W, "", { size: 150, weight: 800 });
  const verdict = tag(W, "", { size: 40 });
  // 3: += rows, then the tray
  const stair = [...Array(D.letters)].map((_, k) => letterRow(W, [...D.lower.slice(0, k + 1)], { cx: S3 - 6.2 + k * 0.4, gap: 0.8, w: 0.72, h: 0.78, size: 70, y: 0.05 + k * 0.9, shelf: false, z: -0.4, lamp: false }));
  const trayT = tray(W);
  const trayRow = letterRow(W, [...D.lower], { cx: S3 + 3.4, gap: 0.8, w: 0.72, h: 0.78, size: 70, y: 0.12, shelf: false, z: 0.6, lamp: false });
  const cnt = tag(W, "", { size: 40 });
  const fixL = tag(W, "", { size: 40 });

  const cam = camRig([
    { t: 0, pos: [S1 - 1.2, 3.1, 8.0], look: [S1, 1.3, 0] },
    { t: 0.2, pos: [S1, 3.0, 7.2], look: [S1, 1.3, 0], d: 3 },
    { t: c("pileFix", 6) - 0.6, pos: [S1, 3.8, 9.8], look: [S1, 1.2, 0], d: 1.4 },
    { cut: true, t: c("case", 8) - 0.7, pos: [S2, 2.8, 9.0], look: [S2, 1.4, 0]},
    { cut: true, t: c("plus", 30) - 0.7, pos: [S3 - 0.3, 4.6, 16.0], look: [S3 - 0.3, 3.3, 0]},
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t); brow(t, DUR);
    W.mood({ sun: 0.2, aperture: 0.0004, bloom: 0.45 });
    bd.set(t, { cloudFade: 0.8 }); flags.set(t);

    // 1 -------------------------------------------------------------
    const fix1 = ramp(t, c("pileFix", 6), 0.7, E.inOut);
    pile.forEach((tl, i) => {
      const k = ramp(t, 0.3 + i * 0.12, 0.45, E.outBack), [x, y, z, rz] = pileXYZ[i];
      tl.set({ x: lerp(x, S1, fix1), y: y + (1 - k) * 3, z, rz, fade: k * (1 - fix1), ring: P.error, ringK: 0.5 * ramp(t, c("pile", 4), 0.4), refDist: 10 });
    });
    row1.set(t, { fade: fix1, idxOp: 0, ghost: D.cells.map((_, i) => (i === 4 || i === 8 ? 0.8 : 0)), ring: P.found, ringK: D.cells.map((ch, i) => (i === 4 || i === 8 ? 0 : 0.5 * fix1)), refDist: 10 });
    h1.set(t, { x: row1.X(1), y: 1.75, fade: fix1, scale: 0.9, refDist: 10 }); h2.set(t, { x: row1.X(7), y: 1.75, fade: fix1, scale: 0.9, refDist: 10 });
    pin(W, bad1, [S1, 3.3, 0], win(t, c("pile", 4), c("pileFix", 6), 0.3), { refDist: 10 });
    pin(W, good1, [S1, 3.6, 0], win(t, c("pileFix", 6) + 0.4, c("case", 8) - 0.5, 0.3), { refDist: 10 });

    // 2 -------------------------------------------------------------
    const low = ramp(t, c("lower", 20), 0.6, E.inOut), flip = Math.sin(Math.PI * low);
    tR.set({ x: S2 - 1.6, y: 0, z: 0, ry: Math.PI * 2 * low * 0.5 * (low < 1 ? 1 : 0), text: low > 0.5 ? "r" : "R", ring: low > 0.5 ? P.found : P.error, ringK: Math.max(win(t, c("fails", 16), c("lower", 20), 0.3), low), fade: ramp(t, c("case", 8) - 0.3, 0.5), refDist: 9, scale: 1 - 0.1 * flip });
    tr.set({ x: S2 + 1.6, y: 0, z: 0, ring: low > 0.5 ? P.found : P.error, ringK: Math.max(win(t, c("fails", 16), c("lower", 20), 0.3), low), fade: ramp(t, c("case", 8) - 0.1, 0.5), refDist: 9 });
    text(nR, String(low > 0.5 ? D.codes.r : D.codes.R)); text(nr, String(D.codes.r));
    pin(W, nR, [S2 - 1.6, 2.5, 0.3], ramp(t, c("n82", 11), 0.4) * (1 - ramp(t, c("plus", 30) - 0.7, 0.3)), { refDist: 9 });
    pin(W, nr, [S2 + 1.6, 2.5, 0.3], ramp(t, c("n114", 13), 0.4) * (1 - ramp(t, c("plus", 30) - 0.7, 0.3)), { refDist: 9 });
    const eq = low > 0.5;
    text(op, `<span style="color:${eq ? P.foundInk : P.error}">${eq ? "=" : "≠"}</span>`);
    pin(W, op, [S2, 0.95, 0.4], win(t, c("fails", 16) - 0.4, c("plus", 30) - 0.7, 0.3), { refDist: 9 });
    text(verdict, eq ? hudHtml(W, "lower-case both", `<span style="color:${P.foundInk}">114 = 114: a match</span>`, { edge: P.found, size: 56 }) : hudHtml(W, "compared as they are", `<span style="color:${P.error}">Race car → false ✗</span>`, { edge: P.error, size: 56 }));
    hud(verdict, 960, 128, win(t, c("fails", 16), c("plus", 30) - 0.7, 0.3), { ax: -50, ay: 0 });

    // 3 -------------------------------------------------------------
    const stp = clamp((c("t28", 40) - c("plus", 30) - 1.2) / 7, 0.3, 0.8), rowT = (k) => c("plus", 30) + 0.6 + k * stp;
    let placed = 0;
    stair.forEach((r, k) => {
      const kk = ramp(t, rowT(k), 0.45, E.outBack);
      if (t >= rowT(k)) placed += k + 1;
      r.set(t, { tileFade: kk, scale: lerp(0.3, 1, kk), fade: 1 - 0.5 * ramp(t, c("tray", 44), 0.6), idxOp: 0, ring: P.error, ringK: 0.45 * ramp(t, c("t28", 40), 0.4) * (1 - ramp(t, c("tray", 44), 0.5)), refDist: 12 });
    });
    const tk = ramp(t, c("tray", 44), 0.5), glue = ramp(t, c("glue", 50), 0.5);
    trayT.set({ x: S3 + 3.4, y: 0, z: 0.6, w: 6.2, d: 1.4, fade: tk });
    trayRow.set(t, { tileFade: D.lower.split("").map((_, i) => ramp(t, c("tray", 44) + 0.3 + i * 0.15, 0.4, E.outBack)), fade: tk, idxOp: 0, ring: P.found, ringK: 0.7 * glue, refDist: 12 });
    const is28 = t >= c("t28", 40);
    text(cnt, hudHtml(W, "tiles placed", `<span style="font-family:'JetBrains Mono',monospace;font-size:84px;font-weight:700;color:${glue > 0.5 ? P.foundInk : P.error}">${glue > 0.5 ? D.letters : is28 ? D.plusEq : placed}</span>`, { edge: glue > 0.5 ? P.found : is28 ? P.error : P.rule }));
    hud(cnt, 1860, 270, win(t, c("plus", 30) + 0.5, 1e9, 0.3), { ax: -100, ay: 0, scale: 1 + 0.1 * bump(t, c("t28", 40), 0.5) + 0.1 * bump(t, c("glue", 50), 0.5) });
    text(fixL, hudHtml(W, "", `Python: <b>list + join</b> · Java: <b>StringBuilder</b>`, { size: 48, edge: P.found }));
    hud(fixL, 960, 128, win(t, c("join", 47), 1e9, 0.4), { ax: -50, ay: 0 });
  }
  return { W, frame };
}
