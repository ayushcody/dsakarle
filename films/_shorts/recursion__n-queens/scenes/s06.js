// s06 "Your turn": dusk at the fair, the solved board (frame 65, found-green) behind the end card: "Step through it
// yourself" with the Stage track named exactly as on the site (N-Queens: place, check, backtrack).
import { camRig } from "./lib.js";
import { setup, world, rig, E, ramp } from "./qns.js";
import { endCard } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, mood, back } = setup(ctx);
  const set = world(W, mood, back);
  const r = rig(W), end = endCard(W, D.label);
  const cam = camRig([
    { t: 0, pos: [0.0, 7.4, 10.2], look: [0, 0.1, -0.1] },
    { t: 0.2, pos: [1.4, 5.6, 12.6], look: [0, 1.2, 0], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    set(t, { sun: 0.55 + 0.2 * dusk, dusk: 0.6 * dusk, lamps: 0.3 + 0.6 * dusk });
    r.set(t, D.frames.length - 1, { allGreen: 1, ptrOp: 0, nameOp: 0, lblOp: 0 });
    end(t);
  }
  return { W, frame };
}
