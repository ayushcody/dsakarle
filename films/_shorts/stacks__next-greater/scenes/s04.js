// s04 "Colder days pile up" (frames 5-17): fast-forward with a step counter: 75 pops 74 (5-7); 71 and 69 are pushed on
// top (8-11). The trace's predict on frame 12 (pop-or-stay): "Does day 4 pop, or stay?", options Pop / Stay, held
// through the gap; the answer: 72 pops 69 (13) and 71 (15), 75 stays (16), day 5 is pushed (17).
import { camRig } from "./lib.js";
import { setup, fposAt, keysFor, frameAt, stepCard, predictCard, E, win, ramp, tag, hud, text, F, clamp } from "./stk.js";
import { rigOf, rowsOf, tara, arjun, hudOf, arjunX, TARA, BASE, ZR, BEHIND } from "./ng.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rigOf(W), rows = rowsOf(W), ta = tara(W), ar = arjun(W), H = hudOf(W);
  const step = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const q = D.predicts.find((p) => p.frame === 12);
  const body = q.prompt.split(". ").slice(-1)[0];                 // "Does day 4 pop, or stay?"
  const cam = camRig([
    { t: 0, pos: [-1.5, 6.4, 19.6], look: [-1.4, 0.9, 4.4] },
    { t: 0.3, pos: BASE.pos, look: BASE.look, d: 3 },
    { t: c("p12", 8) - 0.6, pos: [-1.1, 6.0, 18.9], look: [-1.1, 0.9, 4.4], d: 2.4 },
    { t: c("f17", 20) + 0.2, pos: BASE.pos, look: BASE.look, d: 2.6 },
  ]);
  const K = keysFor(c, 4, 5, 17);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.48 });
    const fp = fposAt(t, K, t < c("f12") ? 0.5 : 0.7), f = frameAt(fp);
    r.set(t, fp, { idxOp: 0.6 });
    rows.set(t, fp);
    const [ax, ah] = arjunX(fp);
    ar.set({ x: ax, z: ZR - BEHIND, y: ah, scale: 1.55, face: 1 });
    ta.set({ x: TARA.x, z: TARA.z, scale: 1.55, face: -1 });
    const ans = t >= c("f13");
    H.rule(f, win(t, 0.1, c("p12") - 0.3, 0.3) + win(t, c("f13") + 2.2, 1e9, 0.3));
    text(pred, predictCard(P, q, ans, body));
    hud(pred, 800, 100, win(t, c("p12") - 0.2, c("f13") + 2.2, 0.35), { ax: -50, scale: 0.97 + 0.03 * ramp(t, c("p12") - 0.2, 0.4, E.outBack) });
    H.counter(f, 1, { scale: 1 + 0.05 * Math.sin(Math.PI * clamp((t - c("f13")) / 0.4)) });
    text(step, stepCard(P, f.i, F.length - 1));
    hud(step, 960, 1010, win(t, c("f5") - 0.3, c("f12") - 0.2, 0.3), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
