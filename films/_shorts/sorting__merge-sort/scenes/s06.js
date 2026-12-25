// s06 "Your turn": golden hour on the veranda, the sorted papers (frame 47, all found-green) behind the end card:
// "Step through it yourself" with the Stage track named exactly as on the site (Merge sort).
import { camRig } from "./lib.js";
import { setup, world, rig, E, ramp } from "./mrg.js";
import { endCard } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow } = setup(ctx);
  const set = world(W, { seed: 14 });
  const r = rig(W), end = endCard(W, D.label);
  const cam = camRig([
    { t: 0, pos: [0.0, 4.6, 13.6], look: [0.0, 0.8, 1.0] },
    { t: 0.2, pos: [1.6, 5.4, 16.0], look: [0.0, 1.6, 0.4], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    set(t, { sun: 0.44 + 0.3 * dusk, glow: 0.3 + 0.5 * dusk });
    r.set(t, D.frames.length - 1, { green: D.n, ptrOp: 0, bufOp: 0, nameOp: 0 });
    end(t);
  }
  return { W, frame };
}
