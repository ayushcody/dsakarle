// s05 "Forty-nine" (frames 13-25), the SIGNATURE: the rest fast-forwarded (areas 16, 15, 4, 6; none beats 49), the
// pointers meet (25). Then the camera rises and swings round to a high three-quarter view while the best container
// (the trace's 49: walls 8 and 7, indexes 1 and 8) fills with water to 7 inside a found-green outline, and
// '7 × 7 = 49' lands. Time and space from the lesson's own worked example. Arjun's line (s05b).
import { camRig } from "./lib.js";
import { setup, rig, fposAt, varsCard, line1, mono, F, LAST, X, WZ, U, E, ramp, win, tag, hud, text, pin } from "./tp.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 });
  const tagB = tag(W, "", { size: 40 });
  const K = [[0, 12], ...Array.from({ length: 13 }, (_, j) => [c("f" + (13 + j)), 13 + j])];
  const tM = c("most", 8), tD = c("f25", 7);
  const bx = (X(D.best.left) + X(D.best.right)) / 2;
  const cam = camRig([
    { t: 0, pos: [0.3, 3.2, 17.2], look: [0.3, 1.3, WZ - 0.4] },
    { t: tD, pos: [7.8, 7.2, 13.6], look: [bx, 1.2, WZ], d: 6.0, e: E.inOut },
    { t: c("arjun", 18) - 0.4, pos: [3.2, 5.0, 16.2], look: [bx, 1.4, WZ - 0.3], d: 4.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, tM, 1.5);
    world(t, { sun: 0.12 + 0.15 * glow, bloom: 0.32 + 0.06 * glow });
    const fp = fposAt(t, K, 0.4);
    const bk = ramp(t, tM, 1.2, E.inOut);
    r.set(t, fp, { best: bk, waterH: 1, outline: ramp(t, tM + 0.6, 0.8), dimOut: 1 - bk, markers: 1 - ramp(t, tD, 0.5), nameOp: 1 - ramp(t, tD, 0.5) });
    const k = Math.min(LAST, Math.round(fp)), f = F[k];
    text(step, line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(f.i))} <span style="color:${P.ink3}">of</span> ${mono(String(LAST))}`, { size: 52 }));
    hud(step, 960, 955, win(t, 0.1, tM - 0.2, 0.3), { ax: -50, ay: -50 });
    text(res, line1(P, `most water ${mono(D.result, P.foundInk)} <span style="color:${P.ink3};margin:0 12px">·</span> walls ${mono(D.heights[D.best.left], P.teal)} and ${mono(D.heights[D.best.right], P.indigo)}`, { size: 64, weight: 700, edge: P.found, bw: 3 }));
    hud(res, 960, 955, win(t, tM + 0.2, 1e9, 0.4), { ax: -50, ay: -50, scale: 0.92 + 0.08 * ramp(t, tM + 0.2, 0.5, E.outBack) });
    text(tagB, `<div style="background:${P.raised};border:3px solid ${P.found};border-radius:16px;padding:6px 24px;font-family:'JetBrains Mono',monospace;font-size:60px;font-weight:700;color:${P.foundInk}">${D.best.wall} × ${D.best.width} = ${D.best.area}</div>`);
    pin(W, tagB, [bx, D.best.wall * U + 0.75, WZ], win(t, tM + 1.4, 1e9, 0.5), { refDist: 13 });
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 56 }));
    hud(cost, 960, 110, win(t, c("time") - 0.1, 1e9, 0.4), { ax: -50 });
    text(vars, varsCard(P, f, { edge: t >= tM ? P.found : P.rule, green: t >= tM }));
    hud(vars, 1860, 150, 1, { ax: -100 });
  }
  return { W, frame };
}
