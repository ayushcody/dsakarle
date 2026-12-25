// s05 "Two numbers" (frames 11-28), the SIGNATURE: frames 11-27 fast-forwarded, each on the word that names it
// (the shortest length in the counter drops 4 -> 3 -> 2 on "three" and "two"), the done frame (28) on "Arjun is out of
// numbers". On "The shortest stretch" the camera glides round to a low angle from the right while the windows that set a
// record (D.records: frames 9, 17, 25) rise off the row as a narrowing staircase, the last one found-green on the answer.
// Cost: the lesson's own example 'Minimum Size Subarray Sum' (the template runs the fixed tracer). Arjun's line (s05b).
import { tag, hud, text, camRig, frame as wframe } from "./lib.js";
import { setup, valley, rig, hudRun, F, LAST, X, cell } from "./sw.js";
import { glassK } from "./rail.js";
import { line1, mono, speakHop, fposAt, win, ramp, clamp, lerp, E } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const v = valley(W), r = rig(W), h = hudRun(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const gw = F[LAST].win, sig = c("short", 10), ff0 = c("same", 0.3);
  const ghosts = D.records.slice(0, -1).map((fi) => ({ w: F[fi].win, fr: wframe(W, { color: P.coral }) }));
  const cam = camRig([
    { t: 0, pos: [0, 4.9, 11.4], look: [0, 0.9, 0.2] },
    { t: 0.2, pos: [0.6, 5.1, 11.8], look: [0.3, 0.9, 0.2], d: Math.max(3, sig - 0.6) },
    { t: sig - 0.3, pos: [4.6, 3.2, 11.6], look: [0.4, 1.6, 0], d: 3.8 },
    { t: c("arjun", sig + 9) - 0.3, pos: [4.0, 3.5, 12.2], look: [0.2, 1.6, 0], d: 3.0 },
  ]);
  const keys = [[0, 10], ...Array.from({ length: LAST - 10 }, (_, i) => [c("f" + (11 + i)), 11 + i])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, sig, 2);
    W.mood({ sun: lerp(0.3, 0.5, glow), aperture: 0.0005, bloom: 0.42 + 0.06 * glow }); v.set(t);
    const fp = fposAt(t, keys, 0.4);
    const wave = t < sig ? undefined : clamp((t - sig) / 0.3, 0, 3);
    r.set(t, fp, { wave, pills: 1 - ramp(t, sig - 0.4, 0.5), arjunHop: speakHop(t, c("arjun"), 0.25) });
    // the staircase of record windows: the oldest (longest) rises highest
    ghosts.forEach((g, j) => {
      const k = ramp(t, sig + 0.3 + j * 0.35, 1.2, E.outBack), lv = ghosts.length - j;
      g.fr.set({ x0: X(g.w[0]) - 0.72, x1: X(g.w[1]) + 0.72, y: 1.25 * lv * k, h: 1.0, z: 0, d: 1.3, fade: clamp(k * 2) * 0.75, glass: glassK(W, 0.04) });
    });
    const f = F[Math.round(fp)];
    h(t, f, { ruleOp: win(t, 0, sig - 0.3, 0.3), cntOp: 1 - ramp(t, sig + 0.6, 0.5), stepOp: win(t, ff0 - 0.2, c("f28") - 0.2, 0.3), allGreen: t >= sig });
    text(cost, line1(P, `<span style="color:${P.ink3}">time</span> ${mono(D.time, P.coralInk)} <span style="color:${P.ink3}">· space</span> ${mono(D.space, P.coralInk)}`, { size: 50 }));
    hud(cost, 960, 110, win(t, c("each", sig + 5) - 0.1, 1e9, 0.35), { ax: -50 });
    const nums = Array.from({ length: gw[1] - gw[0] + 1 }, (_, i) => cell(gw[0] + i));
    text(res, line1(P, `shortest: ${mono(`${nums.join(" + ")} = ${F[D.records[D.records.length - 1]].val}`, P.foundInk)} <span style="color:${P.ink3}">·</span> length ${mono(String(D.result), P.foundInk)}`, { size: 60, edge: P.found, bw: 3 }));
    hud(res, 960, 1010, win(t, c("len", sig + 2) - 0.2, 1e9, 0.4), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
