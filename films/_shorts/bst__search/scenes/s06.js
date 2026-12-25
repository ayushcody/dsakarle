// s06 "Your turn": dusk in Arjun's garden, door 6 still open and green, the ruled-out lanterns dark, behind the end card:
// "Step through it yourself" with the Stage track named exactly as on the site (Search).
import { setup, endCard, moodOf, camRig, ramp, E, lerp } from "./bk.js";
import { run } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, gd } = setup(ctx);
  const X = run(W), end = endCard(W);
  const FIN = D.frames[D.frames.length - 1], key = FIN.curr;
  const cam = camRig([{ t: 0, pos: [0.4, 7.5, 17.0], look: [0, 1.4, -1.0] }, { t: 0.2, pos: [0.2, 7.9, 17.8], look: [0, 1.4, -1.0], d: 6 }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    gd.set(t, { lantern: moodOf(W, lerp(0.75, 0.92, ramp(t, 0, 3, E.inOutSine)), { bloom: 0.55 }), pool: 1 });
    X.set(t, D.frames.length - 1, { node: 0, ptrs: 0, cardOp: 0, open: (id) => (id === key ? 2.05 : FIN.marks[id] === "discarded" ? 0 : FIN.marks[id] === "visited" ? 1.2 : 0.35), lit: (id) => (FIN.marks[id] === "discarded" ? 0 : 1) });
    end(t);
  }
  return { W, frame };
}
