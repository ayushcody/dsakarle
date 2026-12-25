// s06 "Your turn": golden hour over the maze and its wall of eight groups (frame 37) behind the end card:
// "Step through it yourself" with the Stage track named exactly as on the site (Subsets: all of them).
import { camRig } from "./lib.js";
import { setup, rig, E, ramp } from "./sub.js";
import { endCard } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, back, mood } = setup(ctx);
  const r = rig(W), end = endCard(W, D.label);
  const LAST = D.frames.length - 1;
  const cam = camRig([
    { t: 0, pos: [0, 4.6, 10.6], look: [0, 0.9, -3.6] },
    { t: 0.2, pos: [1.4, 6.0, 12.4], look: [0, 1.2, -3.0], d: 3.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    mood({ sun: 0.55 + 0.3 * dusk, dusk: 0.15 + 0.4 * dusk, aperture: 0.0008, bloom: 0.42 });
    back.set(t, { glow: 0.2 + 0.4 * dusk });
    r.set(t, LAST, { rows: 0, pathOp: 0, wall: () => 1, wallRef: 13 });
    end(t);
  }
  return { W, frame };
}
