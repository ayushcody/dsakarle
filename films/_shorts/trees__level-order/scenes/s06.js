// s06 "Your turn": evening in the clearing; the three green rows of lanterns behind the end card: "Step through it
// yourself" with the Stage track named exactly as on the site (Level by level).
import { setup, endCard, moodOf, camRig, ramp, E, lerp, TREE } from "./tk.js";
import { run } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, fo } = setup(ctx);
  const R = run(W);
  const end = endCard(W);
  const where = D.layout.map((n) => { const L = D.result.findIndex((row) => row.includes(n.v)), row = D.result[L], k = row.indexOf(n.v);
    return [TREE.cx + (k - (row.length - 1) / 2) * 2.1, 4.45 - L * 1.75, 0.6]; });
  const cam = camRig([
    { t: 0, pos: [0.4, 4.8, 19.5], look: [-0.8, 3.2, -0.4] },
    { t: 0.2, pos: [0.2, 4.9, 20.2], look: [-0.8, 3.2, -0.4], d: 6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, lerp(0.7, 0.9, ramp(t, 0, 3, E.inOutSine)), { bloom: 0.55 });
    fo.set(t, { fireflies: 0.8 });
    R.set(t, 20, { posOf: (i) => where[i], green: 1, linkOp: 0, nullOp: 0, ptr: 0, benchOp: 0, sizeOp: 0, rowsOp: 1 - ramp(t, 0.2, 0.4), lit: () => 0.25 });
    end(t);
  }
  return { W, frame };
}
