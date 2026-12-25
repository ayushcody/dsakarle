// s06 "Your turn": the veranda in late light, windows glowing, the sorted row (the trace's last frame) lit green behind
// the end card: "Step through it yourself" with the Stage track named exactly as on the site (D.label).
// Same file in the three simple-sort shorts.
import { camRig } from "./lib.js";
import { setup, rig, endCard, LAST, E, ramp, lerp } from "./srt.js";

export default function create(ctx) {
  const { W, DUR, brow, world } = setup(ctx);
  const r = rig(W);
  const end = endCard(W);
  const cam = camRig([
    { t: 0, pos: [0, 4.3, 11.8], look: [0, 1.45, 0] },
    { t: 0.2, pos: [0, 4.8, 15.0], look: [0, 1.9, 0], d: 4.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    world(t, { sun: lerp(0.3, 0.85, dusk), glow: 0.6 * dusk, bloom: 0.42 });
    r.set(t, LAST, { glow: 1, nameOp: 0, strips: 0, winOp: 0 });
    end(t);
  }
  return { W, frame };
}
