// s06 "Your turn": dusk in Arjun's garden, every door read green with the new door 7 among them, behind the end card:
// "Step through it yourself" with the Stage track named exactly as on the site (Insert).
import { setup, endCard, moodOf, camRig, ramp, E, lerp } from "./bk.js";
import { run } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, gd } = setup(ctx);
  const X = run(W), end = endCard(W);
  const cam = camRig([{ t: 0, pos: [0.4, 7.5, 17.0], look: [0, 1.4, -1.0] }, { t: 0.2, pos: [0.2, 7.9, 17.8], look: [0, 1.4, -1.0], d: 6 }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    gd.set(t, { lantern: moodOf(W, lerp(0.75, 0.92, ramp(t, 0, 3, E.inOutSine)), { bloom: 0.55 }), pool: 1 });
    X.set(t, D.frames.length - 1, { node: 0, ptrs: 0, cardOp: 0, roleOf: () => "found", open: () => 0.9, edgeOf: () => "found" });
    end(t);
  }
  return { W, frame };
}
