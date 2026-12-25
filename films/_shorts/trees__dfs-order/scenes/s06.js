// s06 "Your turn": evening in the clearing, the finished tree lit green as lanterns behind the end card: "Step through it
// yourself" with the Stage track named exactly as on the site (Depth-first: pre / in / post).
import { setup, endCard, moodOf, camRig, ramp, E, lerp } from "./tk.js";
import { run } from "./run.js";

export default function create(ctx) {
  const { W, DUR, brow, fo } = setup(ctx);
  const R = run(W);
  const end = endCard(W);
  const cam = camRig([
    { t: 0, pos: [2.8, 2.4, 14.6], look: [0.2, 2.4, 0.6] },
    { t: 0.2, pos: [1.0, 5.2, 20.0], look: [-0.6, 4.0, -0.6], d: 3.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    moodOf(W, lerp(0.65, 0.9, dusk), { bloom: 0.55 });
    fo.set(t, { fireflies: 0.8 });
    R.set(t, 25, { green: 1, stackOp: 0, outOp: 1 - ramp(t, 0.2, 0.4), lantern: ramp(t, 0.3, 1.6), lit: () => 0.25 });
    end(t);
  }
  return { W, frame };
}
