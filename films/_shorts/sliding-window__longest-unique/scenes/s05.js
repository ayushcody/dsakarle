// s05 "a, b, c" (frames 15-39), the SIGNATURE: frames 15-38 fast-forwarded (step counter), the done frame (39) on
// "The longest was": the camera cranes up high over the whole row (a bird's-eye view of every letter) while the
// window slides back from the last b to the trace's answer (a b c) in found-green with a green wave. Cost: the lesson's own
// example 'Longest Substring Without Repeating Characters' (the template runs the fixed tracer). Arjun's line (s05b).
import { tag, hud, text, camRig } from "./lib.js";
import { setup, valley, rig, hudRun, F, LAST, X, cell } from "./sw.js";
import { line1, mono, speakHop, fposAt, win, ramp, clamp, lerp } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const v = valley(W), r = rig(W), h = hudRun(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const gw = F[LAST].win, sig = c("f39", 12), ff0 = c("same", 0.3), xc = (X(gw[0]) + X(gw[1])) / 2;
  const cam = camRig([
    { t: 0, pos: [-0.2, 5.6, 13.4], look: [-0.1, 0.9, 0.2] },
    { t: 0.2, pos: [0.4, 5.8, 13.8], look: [0.4, 0.9, 0.2], d: Math.max(3, sig - 0.6) },
    { t: sig - 0.3, pos: [xc + 1.0, 10.6, 8.6], look: [xc + 2.2, 0.3, -0.2], d: 4.4 },
    { t: c("arjun", sig + 9) - 0.3, pos: [xc + 1.6, 10.4, 9.0], look: [xc + 2.6, 0.3, -0.2], d: 3.0 },
  ]);
  const keys = [[0, 14], ...Array.from({ length: LAST - 14 }, (_, i) => [c("f" + (15 + i)), 15 + i])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, sig, 2);
    W.mood({ sun: lerp(0.25, 0.5, glow), aperture: 0.0004, bloom: 0.42 + 0.06 * glow }); v.set(t);
    const fp = fposAt(t, keys, 0.4);
    const wave = t < sig + 0.5 ? undefined : clamp((t - sig - 0.5) / 0.3, 0, 3);
    r.set(t, fp, { wave, green: t >= sig + 0.5 ? true : undefined, pills: 1 - ramp(t, sig - 0.4, 0.5), arjunHop: speakHop(t, c("arjun"), 0.25) });
    const f = F[Math.round(fp)];
    h(t, f, { ruleOp: win(t, 0, sig - 0.3, 0.3), cntOp: 1 - ramp(t, sig + 0.6, 0.5), stepOp: win(t, ff0 - 0.2, sig - 0.2, 0.3), allGreen: t >= sig });
    text(cost, line1(P, `<span style="color:${P.ink3}">time</span> ${mono(D.time, P.coralInk)} <span style="color:${P.ink3}">· space</span> ${mono(D.space, P.coralInk)}`, { size: 46 }));
    hud(cost, 960, 110, win(t, c("each", sig + 5) - 0.1, 1e9, 0.35), { ax: -50 });
    const word = Array.from({ length: gw[1] - gw[0] + 1 }, (_, i) => cell(gw[0] + i)).join(" ");
    text(res, line1(P, `longest: ${mono(word, P.foundInk)} <span style="color:${P.ink3}">·</span> length ${mono(String(D.result), P.foundInk)}`, { size: 62, edge: P.found, bw: 3 }));
    hud(res, 960, 1010, win(t, c("three", sig + 2) - 0.2, 1e9, 0.4), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
