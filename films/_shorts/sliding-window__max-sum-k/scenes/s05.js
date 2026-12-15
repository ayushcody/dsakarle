// s05 "Five, one, three" (frames 8-14), the SIGNATURE: frames 8-13 fast-forwarded on the words that name them, with the
// step counter; frame 14 (done) on "Arjun is at the end"; on "The best window" the camera glides down to the row at eye
// level, the found-green frame grows tall into a train window and three trees grow behind the best window (5 1 3):
// the window is the train window again. Result and cost: the lesson template (it runs this tracer). Arjun's line (s05b).
import { tag, hud, text, camRig, tree } from "./lib.js";
import { setup, valley, rig, hudRun, F, LAST, X, cell } from "./sw.js";
import { line1, mono, speakHop, fposAt, win, ramp, clamp, lerp, E } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const v = valley(W), r = rig(W), h = hudRun(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const gw = F[LAST].win, xc = (X(gw[0]) + X(gw[1])) / 2;
  const trees = [0, 1, 2].map(() => tree(W, { s: 1.15, color: "#4E9A7E" }));
  const sig = c("best", 8), ff0 = c("same", 0.3);
  const cam = camRig([
    { t: 0, pos: [0.2, 4.9, 11.4], look: [0, 0.9, 0.2] },
    { t: 0.2, pos: [0.8, 5.1, 11.8], look: [0.4, 0.9, 0.2], d: Math.max(3, sig - 0.6) },
    { t: sig - 0.3, pos: [xc, 2.6, 11.4], look: [xc, 1.3, -0.4], d: 3.6 },
    { t: c("arjun", sig + 9) - 0.3, pos: [xc + 0.6, 2.9, 12.0], look: [xc, 1.3, -0.4], d: 3.0 },
  ]);
  const keys = [[0, 7], ...[8, 9, 10, 11, 12, 13, 14].map((f) => [c("f" + f), f])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, sig, 2);
    W.mood({ sun: lerp(0.3, 0.5, glow), aperture: 0.0005, bloom: 0.42 + 0.06 * glow }); v.set(t);
    const fp = fposAt(t, keys, 0.45);
    const gk = ramp(t, sig + 0.2, 1.4, E.inOut);
    const wave = t < sig ? undefined : clamp((t - sig) / 0.3, 0, 3.2);
    r.set(t, fp, { wave, winH: lerp(1.05, 3.1, gk), pills: 1 - ramp(t, sig - 0.4, 0.5),
      taraAt: t > sig - 0.3 ? { x: lerp(X(F[LAST].left) - 0.32, X(gw[0]) - 1.35, gk), z: -1.2 } : undefined,
      arjunAt: t > sig - 0.3 ? { x: lerp(X(F[LAST].right) + 0.32, X(gw[1]) + 1.35, gk), z: -1.2, hop: speakHop(t, c("arjun"), 0.25) } : undefined });
    trees.forEach((tr, j) => { const k = ramp(t, sig + 0.6 + j * 0.25, 1.0, E.outBack); tr.set({ x: X(gw[0] + j), z: -0.9, scale: Math.max(0.001, k), fade: clamp(k * 2) }); });
    const f = F[Math.round(fp)];
    h(t, f, { ruleOp: win(t, 0, sig - 0.3, 0.3), cntOp: 1 - ramp(t, sig + 0.6, 0.5), stepOp: win(t, ff0 - 0.2, c("f14") - 0.2, 0.3), allGreen: t >= sig });
    text(cost, line1(P, `<span style="color:${P.ink3}">time</span> ${mono(D.time, P.coralInk)} <span style="color:${P.ink3}">· space</span> ${mono(D.space, P.coralInk)}`, { size: 50 }));
    hud(cost, 960, 110, win(t, c("each", sig + 5) - 0.1, 1e9, 0.35), { ax: -50 });
    const sum = [gw[0], gw[0] + 1, gw[0] + 2].map(cell).join(" + ");
    text(res, line1(P, `best: ${mono(`${sum} = ${D.result}`, P.foundInk)}`, { size: 66, edge: P.found, bw: 3 }));
    hud(res, 960, 1010, win(t, c("sum", sig + 2) - 0.2, 1e9, 0.4), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
