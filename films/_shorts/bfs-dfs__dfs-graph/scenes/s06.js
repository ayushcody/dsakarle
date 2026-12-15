// s06 "Your turn": the stones and the walked thread at night, the end card over them: "Step through it yourself",
// Stage · DFS on a graph (the track's label on the site).
import { setup, endCard, camRig, ramp, lerp, E } from "./tk.js";
import { rig, GX, GZ, WALK } from "./run.js";
import { string } from "./valley.js";

export default function create(ctx) {
  const { W, P, DUR, brow, mood } = setup(ctx, { seed: 36, laneZ: 6.6 });
  const R = rig(W);
  const thread = string(W, { color: P.amber });
  const end = endCard(W);
  const cam = camRig([
    { t: 0, pos: [GX + 1.0, 7.4, GZ + 12.6], look: [GX + 0.8, 0.4, GZ + 0.4] },
    { t: 0.2, pos: [GX + 1.6, 9.0, GZ + 14.6], look: [GX + 1.2, 0.4, GZ], d: 6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, lerp(0.9, 1, ramp(t, 0, 3, E.inOutSine)), { bloom: 0.6 });
    R.set(t, 25, { thread: 1, green: () => 1, arjun: { fade: 0 }, plateOp: 0 });
    thread.set(WALK.map((v) => R.P3(v)), { fade: 1, r: 0.1 });
    end(t);
  }
  return { W, frame };
}
