// s04 "How wide?" (frames 6-15): fast-forward with a step counter: bars 2 and 3 are pushed (6-9); bar 4 is shorter than
// bar 3, which pops and measures 1 x 6 = 6, best 6 (10-12); bar 4 is compared with bar 2 (13), which pops (14): the
// trace's predict on frame 14 (rect-width), options 3 / 1 / 2, held through the gap; the answer (15): 2 x 5 = 10, best 10.
import { camRig } from "./lib.js";
import { setup, fposAt, keysFor, frameAt, stepCard, predictCard, E, win, ramp, tag, hud, text, F, clamp } from "./stk.js";
import { rigOf, histOf, tara, arjun, hudOf, arjunX, TARA, BASE, AZ } from "./lr.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rigOf(W), hist = histOf(W), ta = tara(W), ar = arjun(W), Hd = hudOf(W);
  const step = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const q = D.predicts.find((p) => p.frame === 14);
  const body = q.prompt.split(". ").slice(-1)[0].replace("How wide is the tallest rectangle that uses its full height?", "How wide is its tallest rectangle?");
  const cam = camRig([
    { t: 0, pos: [-1.9, 5.2, 18.2], look: [-1.9, 1.3, 4.2] },
    { t: 0.3, pos: BASE.pos, look: BASE.look, d: 3 },
    { t: c("p14", 8) - 0.6, pos: [-1.8, 5.1, 17.9], look: [-1.6, 1.3, 4.2], d: 2.4 },
    { t: c("f15", 20) + 1.6, pos: BASE.pos, look: BASE.look, d: 2.6 },
  ]);
  const K = keysFor(c, 5, 6, 15);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.48 });
    const fp = fposAt(t, K, t < c("f14") ? 0.5 : 0.7), f = frameAt(fp);
    r.set(t, fp, { idxOp: 0.6 });
    hist.set(t, fp);
    const [ax, ah] = arjunX(fp);
    ar.set({ x: ax, z: AZ, y: ah, scale: 1.55, face: 1 });
    ta.set({ x: TARA.x, z: TARA.z, scale: 1.55, face: -1 });
    const ans = t >= c("f15");
    Hd.rule(f, win(t, 0.1, c("p14") - 0.3, 0.3) + win(t, c("f15") + 2.2, 1e9, 0.3));
    text(pred, predictCard(P, q, ans, `${q.prompt.split(" (")[0]} popped. How wide is it?`));
    hud(pred, 640, 100, win(t, c("p14") - 0.2, c("f15") + 2.2, 0.35), { ax: -50, scale: 0.97 + 0.03 * ramp(t, c("p14") - 0.2, 0.4, E.outBack) });
    Hd.counter(f, 1, { scale: 1 + 0.05 * Math.sin(Math.PI * clamp((t - c("f15")) / 0.4)) });
    text(step, stepCard(P, f.i, F.length - 1));
    hud(step, 960, 1010, win(t, c("f6") - 0.3, c("f14") - 0.2, 0.3), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
