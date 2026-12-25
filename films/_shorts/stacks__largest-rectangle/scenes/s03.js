// s03 "The first rectangle" (frames 1-5) at full pace: bar 0 flies onto the pile (push); bar 1 is compared with it
// (compare), shorter, so bar 0 pops (pop); the coral frame measures the trace's window: width 1 x height 2 = 2, best 2
// (measure); bar 1 is pushed (push).
import { camRig } from "./lib.js";
import { setup, fposAt, keysFor, frameAt, win, ramp } from "./stk.js";
import { rigOf, histOf, tara, arjun, hudOf, arjunX, TARA, BASE, AZ } from "./lr.js";

export default function create(ctx) {
  const { W, DUR, brow, c, world } = setup(ctx);
  const r = rigOf(W), hist = histOf(W), ta = tara(W), ar = arjun(W), Hd = hudOf(W);
  const cam = camRig([
    { t: 0, pos: BASE.pos, look: BASE.look },
    { t: 0.3, pos: [-1.9, 5.2, 18.2], look: [-1.9, 1.3, 4.2], d: Math.max(3, c("f5", 9)) },
  ]);
  const K = keysFor(c, 0, 1, 5);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.4 });
    const fp = fposAt(t, K, 0.8), f = frameAt(fp);
    r.set(t, fp, { idxOp: 0.6 });
    hist.set(t, fp);
    const [ax, ah] = arjunX(fp);
    ar.set({ x: ax, z: AZ, y: ah, scale: 1.55, face: 1 });
    ta.set({ x: TARA.x, z: TARA.z, scale: 1.55, face: -1 });
    Hd.rule(f, win(t, c("f1") - 0.3, 1e9, 0.3));
    Hd.counter(f, ramp(t, c("f1") - 0.2, 0.4));
  }
  return { W, frame };
}
