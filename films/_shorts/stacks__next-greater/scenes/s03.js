// s03 "The first wait" (frames 1-4) at full pace: day 0 (73) flies from its tile onto the pile (push); day 1 (74) is
// compared with the day on top (compare); warmer: day 0 drops into its answer cell, 1 (pop); day 1 is pushed (push).
import { camRig } from "./lib.js";
import { setup, fposAt, keysFor, frameAt, win, ramp } from "./stk.js";
import { rigOf, rowsOf, tara, arjun, hudOf, arjunX, TARA, BASE, ZR, BEHIND } from "./ng.js";

export default function create(ctx) {
  const { W, DUR, brow, c, world } = setup(ctx);
  const r = rigOf(W), rows = rowsOf(W), ta = tara(W), ar = arjun(W), H = hudOf(W);
  const cam = camRig([
    { t: 0, pos: BASE.pos, look: BASE.look },
    { t: 0.3, pos: [-1.5, 6.4, 19.6], look: [-1.4, 0.9, 4.4], d: Math.max(3, c("f4", 9)) },
  ]);
  const K = keysFor(c, 0, 1, 4);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.4 });
    const fp = fposAt(t, K, 0.8), f = frameAt(fp);
    r.set(t, fp, { idxOp: 0.6 });
    rows.set(t, fp);
    const [ax, ah] = arjunX(fp);
    ar.set({ x: ax, z: ZR - BEHIND, y: ah, scale: 1.55, face: 1 });
    ta.set({ x: TARA.x, z: TARA.z, scale: 1.55, face: -1 });
    H.rule(f, win(t, c("f1") - 0.3, 1e9, 0.3));
    H.counter(f, ramp(t, c("f1") - 0.2, 0.4));
  }
  return { W, frame };
}
