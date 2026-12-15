// s06 "Your turn": the clinic as the lamps warm, the finished heap (frame 24) behind the end card:
// "Step through it yourself" with the Stage track named exactly as on the site (Push (sift up)).
import { camRig } from "./lib.js";
import { setup, world, rig, bp, bl, E, ramp } from "./push.js";
import { endCard } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, bd } = setup(ctx);
  const set = world(W, bd);
  const r = rig(W), end = endCard(W, D.label);
  const cam = camRig([
    { t: 0, pos: bp(0, 1.4, 0.1), look: bl(0, -0.15) },
    { t: 0.2, pos: [1.6, 4.4, 17.2], look: [0.6, 3.2, 0], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    set(t, { sun: 0.6 + 0.15 * dusk, glow: 0.6 + 0.3 * dusk });
    r.set(t, D.frames.length - 1, { ptrOp: 0, nameOp: 0 });
    end(t);
  }
  return { W, frame };
}
