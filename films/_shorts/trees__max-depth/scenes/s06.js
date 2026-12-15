// s06 "Your turn": the clearing at dusk, the lanterns back on their ropes with the deepest path still green, behind the
// end card: "Step through it yourself" with the Stage track named exactly as on the site (Maximum depth).
import { setup, endCard, moodOf, camRig, ramp, E, lerp } from "./tk.js";
import { run } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, fo } = setup(ctx);
  const R = run(W);
  const end = endCard(W);
  const FIN = D.frames[15];
  const cam = camRig([
    { t: 0, pos: [0.6, 5.4, 20.0], look: [-0.8, 4.0, -0.6] },
    { t: 0.2, pos: [0.4, 5.6, 20.8], look: [-0.8, 4.2, -0.6], d: 6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, lerp(0.7, 0.9, ramp(t, 0, 3, E.inOutSine)), { bloom: 0.55 });
    fo.set(t, { fireflies: 0.8 });
    R.set(t, 15, { lantern: 1, stackOp: 0, sidesOp: 0, ann: () => false, roleOf: (F, i) => (FIN.marks[i] === "found" ? "found" : null), lit: () => 0.6 });
    end(t);
  }
  return { W, frame };
}
