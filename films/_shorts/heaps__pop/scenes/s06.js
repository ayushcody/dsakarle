// s06 "Your turn": the clinic as the lamps warm, the heap after both pops (frame 18) behind the end card:
// "Step through it yourself" with the Stage track named exactly as on the site (Pop (sift down)).
import { camRig } from "./lib.js";
import { setup, world, rig, bp, bl, E, ramp } from "./pop.js";
import { endCard } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, bd } = setup(ctx);
  const set = world(W, bd);
  const r = rig(W), end = endCard(W, D.label);
  const cam = camRig([
    { t: 0, pos: bp(0, 2.0), look: bl(0, -0.1) },
    { t: 0.2, pos: [1.4, 4.4, 16.6], look: [0.4, 3.2, 0], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    set(t, { sun: 0.7 + 0.15 * dusk, glow: 0.65 + 0.3 * dusk, door: 0.3, sign: 0 });
    r.set(t, D.frames.length - 1, { ptrOp: 0, nameOp: 0 });
    end(t);
  }
  return { W, frame };
}
