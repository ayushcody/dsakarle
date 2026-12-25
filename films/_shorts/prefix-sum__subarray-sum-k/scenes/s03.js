// s03 "First match" (frames 1-9) at full pace: add 2 (running 2), check need -1 (not seen), store 2; add -3 (running -1),
// check need -4, store -1; add 4 (running 3), check need 0: seen once, count 1, the stretch 0..2 frames green
// (code/examples.json); store 3.
import { camRig } from "./lib.js";
import { setup, rig, track, hudRun, RUN, RUN2, win } from "./ss.js";

export default function create(ctx) {
  const { W, DUR, brow, c, world } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const tr = track([[0, 0], ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [c("f" + n), n])]);
  const cam = camRig([
    { t: 0, ...RUN },
    { t: 0.2, ...RUN2, d: Math.max(3, c("f7") - 0.4) },
    { t: c("f7") - 0.2, ...RUN, d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.4, aperture: 0.0011, bloom: 0.4 }); world(t);
    const s = tr(t);
    r.set(t, s);
    h(t, s.f, { ruleOp: win(t, c("f1") - 0.3, 1e9, 0.3), botOp: win(t, c("f1") - 0.2, 1e9, 0.3) });
  }
  return { W, frame };
}
