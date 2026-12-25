// s06 "Copy or walk": the copy way vs the two-hand way, with work counters from code/examples.json.
// Left: "Race car!" is filtered ("Racecar"), lower-cased ("racecar") and reversed ("racecar"): three new rows, 21 new tiles.
// Right: the same row walked by Tara's and Arjun's hands: 0 new tiles, each tile looked at once (a sweep from both ends).
// Then each side's panel docks under it: time O(n) for both; extra memory O(n) vs O(1).
import { E, ramp, win, lerp, clamp, bump, camRig, studio, eyebrow, tag, hud, pin, text, pill } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { letterRow, hand, thread, bunting, hudHtml, isDark , ground } from "./tiles.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  ground(W);
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Strings");
  const bd = backdrop(W, { cx: 2, z: -10, seed: 9 });
  const flags = bunting(W, [-14, 7.2, -3.5], [16, 7.2, -3.5], { n: 22, sag: 1.0 });
  const LX = -5.2, RXc = 6.2, small = { gap: 1.02, w: 0.9, h: 1.0, size: 92, idxSize: 46 };
  const src = letterRow(W, D.cells, { ...small, cx: LX, y: 0.62 });
  const tiers = [D.clean, D.lower, D.rev].map((w, k) => letterRow(W, [...w], { ...small, cx: LX, y: 0.62 + (k + 1) * 1.55, z: -0.1, lamp: false }));
  const tierL = ["filter", "lower-case", "reverse"].map((s) => pill(W, s, { size: 44, color: P.coralInk }));
  const walk = letterRow(W, D.cells, { ...small, cx: RXc });
  const hl = hand(W, P.teal, "left"), hr = hand(W, P.indigo, "right", { phase: 1.7, cuff: P.coral });
  const arcs = [0, 1, 2].map(() => thread(W, P.found, { r: 0.035 }));
  const cntL = tag(W, "", { size: 40 }), cntR = tag(W, "", { size: 40 });
  const X = walk.X;

  const cam = camRig([
    { t: 0, pos: [LX - 0.3, 3.0, 12.0], look: [LX, 1.3, 0] },
    { t: 0.2, pos: [LX, 2.9, 11.2], look: [LX, 1.3, 0], d: 3 },
    { t: c("filter", 4) - 0.6, pos: [LX, 4.6, 14.4], look: [LX, 3.5, 0], d: 2.2 },
    { t: c("walk", 14) - 0.6, pos: [RXc, 3.0, 11.0], look: [RXc, 1.5, 0], d: 4.08 },
    { t: c("both", 24) - 0.6, pos: [0.5, 4.8, 22.5], look: [0.5, 2.5, 0], d: 2.2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t); brow(t, DUR);
    W.mood({ sun: 0.15, aperture: 0.0004, bloom: 0.45 });
    bd.set(t, { cloudFade: 0.8 }); flags.set(t);

    // the copy way: three new rows, tile by tile
    src.set(t, { fade: ramp(t, 0, 0.5), idxOp: 0, ghost: D.cells.map((ch, i) => (/[A-Za-z0-9]/.test(ch) ? 0 : 0.7 * ramp(t, c("filter", 4), 0.5))) });
    const dimT = 0;
    const tierCue = ["filter", "lower", "reverse"];
    let made = 0;
    tiers.forEach((row, k) => {
      const t0 = c(tierCue[k], 4 + 2 * k) + 0.2, n = row.n;
      const ks = [...Array(n)].map((_, i) => ramp(t, t0 + (k === 2 ? n - 1 - i : i) * 0.12, 0.4, E.outBack));
      made += ks.filter((v) => v > 0.5).length;
      row.set(t, { tileFade: ks, scale: ks.map((v) => lerp(0.3, 1, v)), fade: ramp(t, t0 - 0.3, 0.4) * lerp(1, 0.3, dimT), idxOp: 0, ring: P.coral, ringK: ks.map((v) => 0.35 * v * (1 - ramp(t, c("walk", 14), 0.6))) });
      pin(W, tierL[k], [LX - 4.75, 0.62 + (k + 1) * 1.55 + 0.5, 0], ramp(t, t0, 0.4) * (1 - ramp(t, c("both", 24) - 0.6, 0.4)), { refDist: 13 });
    });
    const twentyOne = t >= c("tiles21", 12);
    text(cntL, hudHtml(W, "copy way · new tiles", `<span style="font-family:'JetBrains Mono',monospace;font-size:84px;font-weight:700;color:${P.coralInk}">${twentyOne ? D.copies : made}</span>`, { edge: twentyOne ? P.coral : P.rule }));

    // the two-hand way: nothing is copied; a sweep shows every tile looked at once
    walk.set(t, {
      fade: ramp(t, c("walk", 14) - 1.0, 0.5), idxOp: 0, ghost: D.cells.map((_, i) => (i === 8 || i === 4 ? 0.8 : 0)),
      ring: D.cells.map((_, i) => (i <= 3 ? P.teal : P.indigo)),
      ringK: D.cells.map((_, i) => { const step = i <= 3 ? i : 8 - i; return 0.7 * bump(t, c("once", 20) + step * 0.35, 0.6); }),
    });
    const sweep = clamp((t - c("once", 20)) / 1.4);
    hl.set(t, { x: lerp(X(0), X(3) - 0.8, E.inOut(sweep)), y: 0.62 + 1.0 + 0.15, fade: ramp(t, c("walk", 14), 0.5), scale: 0.95 });
    hr.set(t, { x: lerp(X(8), X(3) + 0.8, E.inOut(sweep)), y: 0.62 + 1.0 + 0.15, fade: ramp(t, c("walk", 14), 0.5), scale: 0.95 });
    [[0, 7], [1, 6], [2, 5]].forEach(([a, b], k) => arcs[k].set({ x0: X(a), x1: X(b), y: 1.66, h: [1.3, 0.95, 0.62][k], k: ramp(t, c("once", 20) + (k + 1) * 0.35, 0.5) }));
    // one panel per side: new tiles first, then (from "big O") the time and extra-memory rows; in the wide shot each
    // panel docks under its own setup, below the tiles, so nothing ever covers a tile
    const mono = (v, col, px = 84) => `<span style="font-family:'JetBrains Mono',monospace;font-size:${px}px;font-weight:700;color:${col}">${v}</span>`;
    const rows = (time, extra, extraCol, kT, kE) => kT < 0.01 ? "" :
      `<div style="display:grid;grid-template-columns:auto auto;column-gap:28px;row-gap:2px;margin-top:10px;font-size:40px;font-weight:600;color:${P.ink};text-align:left;opacity:${kT.toFixed(2)}">
        <span style="color:${P.ink3}">time</span>${mono(time, P.ink, 52)}
        <span style="color:${P.ink3};opacity:${kE.toFixed(2)}">extra memory</span><span style="opacity:${kE.toFixed(2)}">${mono(extra, extraCol, 52)}</span></div>`;
    const kT = ramp(t, c("bigO", 28), 0.4);
    text(cntR, hudHtml(W, "two hands · new tiles", mono(0, P.foundInk) + rows("O(n)", "O(1)", P.foundInk, kT, ramp(t, c("one", 40), 0.4)), { edge: P.found }));
    text(cntL, hudHtml(W, "copy way · new tiles", mono(twentyOne ? D.copies : made, P.coralInk) + rows("O(n)", "O(n)", P.coralInk, kT, ramp(t, c("memory", 33), 0.4)), { edge: twentyOne ? P.coral : P.rule }));

    // counters dock in the right column (one at a time), then each sits under its own side in the wide shot
    const wide = ramp(t, c("both", 24) - 0.6, 0.6);
    hud(cntL, lerp(1860, 470, wide), lerp(250, 1040, wide), win(t, c("filter", 4), c("walk", 14) - 0.4, 0.4) + ramp(t, c("both", 24) - 0.4, 0.3), { ax: lerp(-100, -50, wide), ay: lerp(0, -100, wide) });
    hud(cntR, lerp(1860, 1450, wide), lerp(250, 1040, wide), ramp(t, c("nothing", 15), 0.3), { ax: lerp(-100, -50, wide), ay: lerp(0, -100, wide) });
  }
  return { W, frame };
}
