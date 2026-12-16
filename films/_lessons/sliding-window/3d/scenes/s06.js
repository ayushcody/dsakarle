// s06 "What it costs": template.notes[0] (right adds each once, left drops each at most once: ≤ 2n steps → O(n) time),
// "double the array, the work about doubles", running sum O(1) space, a set grows with the window up to the alphabet.
// The step counts shown are for the lesson's array 2 1 5 1 3 2 (n = 6): 6 adds + 3 drops = 9 ≤ 12 (data/fixed/trace.json: left ends at 3).
import { E, ramp, bump, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, tile, frame, line, card, note } from "./lib.js";

const NUMS = [2, 1, 5, 1, 3, 2], X = (i) => (i - 2.5) * 1.28;

export default function create({ canvas, overlay, theme, info }) {
  const W = studio({ canvas, overlay, theme });
  const P = W.P, cue = info.cues, D = info.dur;
  const brow = eyebrow(W, info.index, info.title);

  const tiles = NUMS.map((n) => tile(W, String(n)));
  const sweep = frame(W);
  const ticksIn = NUMS.map(() => tag(W, "+", { font: "mono", size: 44, weight: 700, color: P.found }));
  const ticksOut = NUMS.map(() => tag(W, "−", { font: "mono", size: 44, weight: 700, color: P.error }));
  const steps = tag(W, "", { size: 40 });

  // growth: two lines on a standing graph card behind the row (n·k steep, n gentle); doubling marked on n
  const GX = 30, gcard = card(W, {});
  const nkL = line(W, [[GX - 4, 0.6, 0.1], [GX + 0.5, 4.6, 0.1]], { color: P.coral, r: 0.06 });
  const nL = line(W, [[GX - 4, 0.6, 0.1], [GX + 4, 2.6, 0.1]], { color: P.teal, r: 0.07 });
  const ax = line(W, [[GX - 4.2, 0.5, 0.1], [GX + 4.4, 0.5, 0.1]], { color: P.ink3, r: 0.025 }), ay = line(W, [[GX - 4.2, 0.5, 0.1], [GX - 4.2, 5, 0.1]], { color: P.ink3, r: 0.025 });
  const axX = tag(W, "array size", { size: 30, color: P.ink3 }), axY = tag(W, "work", { size: 30, color: P.ink3 });
  const nkLab = tag(W, "n × k", { font: "mono", size: 48, weight: 700, color: P.coralInk }), nLab = tag(W, "n", { font: "mono", size: 52, weight: 700, color: P.teal });
  const dbl = note(W, "2× the array → about 2× the work", { size: 54, color: P.ink2 });
  const dots = [tag(W, "●", { size: 34, color: P.teal }), tag(W, "●", { size: 34, color: P.teal })];
  const big = tag(W, "", { size: 40 });

  // space: one number vs a growing set
  const SX = 60, sumBox = tile(W, "9", { w: 1.2, h: 1.2, d: 0.7, size: 64 });
  const setTiles = "abc".split("").map((c) => tile(W, c, { w: 0.9, h: 0.9, d: 0.55, size: 52 }));
  const setFrame = frame(W, { color: P.indigo });
  const sumCap = tag(W, "running sum: O(1)", { size: 44, weight: 600, color: P.ink }), setCap = tag(W, "a set: grows with the window", { size: 44, weight: 600, color: P.ink });
  const alpha = note(W, "…up to the alphabet's size", { size: 54, color: P.ink2 });

  const cam = camRig([
    { t: 0, pos: [-2, 4.4, 12.5], look: [0, 1.4, 0] },
    { t: 0.4, pos: [1.2, 4.8, 12], look: [0.3, 1.4, 0], d: 5 },
    { t: cue.double - 1.1, pos: [GX, 3.0, 14.5], look: [GX, 2.5, 0], d: 1.5 },
    { t: cue.space - 0.6, pos: [SX + 2.2, 4, 11.5], look: [SX + 2.2, 1.1, 0], d: 2.6 },
  ]);

  function frame_(t) {
    const c = cam(t); W.look(c.pos, c.look);
    brow(t, D);
    const out1 = 1 - ramp(t, cue.double ?? 1e9, 0.6);
    // the run, compressed: right enters each tile once (at r(i)), left drops tiles 0..2 (at l(i))
    const a = (cue.adds ?? 1) - 0.2, span = Math.max(3, (cue.total ?? a + 6) - a);
    const r = (i) => a + (i / 6) * span * 0.9, l = (i) => r(i + 3) + 0.15;
    let R = -1, L = 0;
    NUMS.forEach((_, i) => { if (t >= r(i)) R = i; if (i < 3 && t >= l(i)) L = i + 1; });
    NUMS.forEach((n, i) => {
      const k = ramp(t, 0.2 + i * 0.1, 0.7, E.outBack);
      const inW = i >= L && i <= R;
      tiles[i].set({ x: X(i), y: lerp(-1.4, 0, k), lift: 0.35 * bump(t, r(i), 0.5), fade: k * out1 * (i < L ? 0.42 : 1), tint: P.coral, tintK: inW ? 0.07 : 0, edge: inW ? P.coral : P.edge });
      pin(W, ticksIn[i], [X(i) - 0.22, 1.55, 0.35], ramp(t, r(i), 0.3) * out1, { refDist: 12 });
      pin(W, ticksOut[i], [X(i) + 0.22, 1.55, 0.35], (i < 3 ? ramp(t, l(i), 0.3) : 0) * out1, { refDist: 12 });
    });
    if (R >= 0) sweep.set({ x0: X(L) - 0.62, x1: X(R) + 0.62, h: 1.42, d: 1.05, fade: out1 });
    else sweep.set({ x0: 0, x1: 0.1, fade: 0 });
    const nIn = R + 1, nOut = L;
    text(steps, `<div style="font-family:'JetBrains Mono',monospace;font-size:64px;font-weight:700;color:${P.ink}">${nIn} + ${nOut} = ${nIn + nOut} <span style="color:${P.ink3};font-weight:500">≤ 2n = 12</span></div><div style="font-size:30px;color:${P.ink2};margin-top:4px">adds + drops, for n = 6</div>`);
    hud(steps, 960, 205, win(t, cue.adds ?? 1e9, cue.double ?? 1e9, 0.4), { ax: -50, ay: -50 });
    text(big, `<span style="font-family:'JetBrains Mono',monospace;font-size:72px;font-weight:700;color:${P.coralInk}">O(n)</span> <span style="font-size:36px;color:${P.ink2}">time</span>`);
    hud(big, 960, 960, win(t, cue.bigO ?? 1e9, cue.double ?? 1e9, 0.4), { ax: -50, ay: -50 });

    // growth
    const gk = ramp(t, cue.double ?? 1e9, 0.6), out2 = 1 - ramp(t, cue.space ?? 1e9, 0.6);
    gcard.set({ x: GX, y: 2.6, z: -0.2, w: 9.6, h: 5, d: 0.1, fade: gk * out2 });
    ax.draw(gk, gk * out2); ay.draw(gk, gk * out2);
    pin(W, axX, [GX + 3.4, 0.15, 0.2], gk * out2, { refDist: 12 }); pin(W, axY, [GX - 4.6, 4.7, 0.2], gk * out2, { refDist: 12 });
    nkL.draw(ramp(t, (cue.double ?? 1e9) + 0.2, 1.2), gk * out2);
    nL.draw(ramp(t, (cue.double ?? 1e9) + 0.5, 1.4), gk * out2);
    pin(W, nkLab, [GX + 1.3, 4.6, 0.2], gk * out2, { refDist: 12 });
    pin(W, nLab, [GX + 4.5, 2.65, 0.2], gk * out2, { refDist: 12 });
    const dk = ramp(t, cue.doubles ?? 1e9, 0.5);
    pin(W, dots[0], [GX + 0, 1.6, 0.2], dk * out2, { refDist: 12 });          // n at x0 → work 1.0 above base
    pin(W, dots[1], [GX + 4, 2.6, 0.2], dk * out2, { refDist: 12 });          // 2n → 2.0 above base
    pin(W, dbl, [GX, -0.25, 1.2], win(t, cue.doubles ?? 1e9, cue.space ?? 1e9, 0.4), { refDist: 12 });

    // space
    const sk = ramp(t, cue.space ?? 1e9, 0.7, E.outBack);
    sumBox.set({ x: SX - 1.2, y: lerp(-1.4, 0, sk), fade: sk });
    pin(W, sumCap, [SX - 1.2, 2.1, 0], sk, { refDist: 12 });
    const grow = ramp(t, cue.set ?? 1e9, 0.4), n = t < (cue.set ?? 1e9) ? 0 : 1 + Math.min(2, Math.floor((t - cue.set) / 0.7));
    setTiles.forEach((tl, i) => tl.set({ x: SX + 2.2 + i * 1.02, y: lerp(-1.2, 0, i < n ? ramp(t, cue.set + i * 0.7, 0.5, E.outBack) : 0), fade: i < n ? 1 : 0, refDist: 12 }));
    setFrame.set({ x0: SX + 2.2 - 0.52, x1: SX + 2.2 + (Math.max(1, n) - 1) * 1.02 + 0.52, h: 1.18, d: 0.9, fade: grow });
    pin(W, setCap, [SX + 3.2, 2.1, 0], grow, { refDist: 12 });
    pin(W, alpha, [SX + 3.2, -0.6, 1.2], win(t, cue.alphabet ?? 1e9, 1e9, 0.4), { refDist: 12 });
  }
  return { W, frame: frame_ };
}
