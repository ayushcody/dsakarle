// s03 "Which comes off?" (frames 1-5): push 3 (3 waits beside the empty pile, then lands in slot 0), push 7 (waits, lands
// on top). The trace's predict on frame 4 (what-pops): "Pause. What happens next?" with its options 7 / 3, held through
// the 2.5 s gap; the answer (frame 5): 7 lifts off the top, and the first read appears.
import { camRig } from "./lib.js";
import { setup, fposAt, keysFor, frameAt, predictCard, E, ramp, win, tag, hud, text, clamp } from "./stk.js";
import { rigOf, taraOf, hudOf, TARA, BASE, SZ } from "./pp.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rigOf(W), tara = taraOf(W), H = hudOf(W);
  const pred = tag(W, "", { size: 40 });
  const q = D.predicts.find((p) => p.frame === 4);
  const body = q.prompt.split(". ").slice(-2).join(". ");          // "Next is pop. Which value comes off?"
  const cam = camRig([
    { t: 0, pos: BASE.pos, look: BASE.look },
    { t: 0.2, pos: [1.7, 3.2, 12.8], look: [1.3, 1.5, SZ], d: c("p4", 8) },
    { t: c("f5", 12) + 1.0, pos: BASE.pos, look: BASE.look, d: 3.0 },
  ]);
  const K = keysFor(c, 0, 1, 5);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.4 });
    const fp = fposAt(t, K, 0.7);
    r.set(t, fp);
    const f = frameAt(fp);
    tara.set({ x: TARA.x, z: TARA.z, scale: 1.55, nameOp: 0, face: 1, hop: Math.abs(Math.sin(t * 5)) * 0.04 * win(t, c("f1"), c("f4") + 0.6) });
    const ans = t >= c("f5");
    H.rule(f, win(t, c("f1") - 0.3, c("p4") - 0.3, 0.3) + win(t, c("f5") + 2.2, 1e9, 0.3));
    text(pred, predictCard(P, q, ans, body));
    hud(pred, 900, 100, win(t, c("p4") - 0.2, c("f5") + 2.2, 0.35), { ax: -50, scale: 0.97 + 0.03 * ramp(t, c("p4") - 0.2, 0.4, E.outBack) });
    H.counter(f, ramp(t, c("f1") - 0.2, 0.4), { scale: 1 + 0.05 * Math.sin(Math.PI * clamp((t - c("f5")) / 0.4)) });
  }
  return { W, frame };
}
