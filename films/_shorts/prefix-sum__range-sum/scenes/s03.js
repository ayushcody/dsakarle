// s03 "Build once" (frames 1-6): pointer i walks nums. prefix[1] = 0 + 3 = 3 (frame 1) and prefix[2] = 3 + (-1) = 2
// (frame 2, "it dips") at full pace with the trace's arithmetic; then fast-forward with "▸▸ step N of 12": 6, 7, 12, 21.
import { camRig } from "./lib.js";
import { setup, rig, track, hudRun, X, RUN, RUN2, LAST, E, ramp, win } from "./rs.js";
import { stepPill } from "./cards.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const keys = [[0, 0], ...[1, 2, 3, 4, 5, 6].map((n) => [c("f" + n), n])];
  const tr = track(keys);
  const cam = camRig([
    { t: 0, ...RUN },
    { t: 0.2, ...RUN2, d: Math.max(2.5, c("f2")) },
    { t: c("ff") - 0.2, ...RUN, d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.4, aperture: 0.0011, bloom: 0.4 }); world(t);
    const s = tr(t);
    r.set(t, s, { refDist: 15 });
    const ff = t >= c("ff") - 0.1 && t < c("full") - 0.2;
    h(t, s.f, { ruleOp: win(t, c("f1") - 0.3, 1e9, 0.3), botOp: win(t, c("f1") - 0.2, 1e9, 0.3), bottom: ff ? stepPill(P, s.fi, LAST) : undefined });
    void E;
  }
  return { W, frame };
}
