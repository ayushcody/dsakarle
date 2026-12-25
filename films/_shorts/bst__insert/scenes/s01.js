// s01 "Door seven" (frame 0): golden afternoon in Arjun's garden: six doors (the trace's tree 8 3 10 1 6 14) on the lawn;
// the new door 7 (the trace's floating node) waits coral on the grass at the front, Tara beside it. Tara's line.
import { setup, doors, member, talk, card2, mono, moodOf, camRig, ramp, win, E } from "./bk.js";
import { NEW } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, gd } = setup(ctx);
  const R = doors(W), tara = member(W, "Tara"), top = card2(W);
  const val = D.frames[0].vars.val;
  const cam = camRig([
    { t: 0, pos: [0, 6.5, 17.5], look: [0, 1.2, -1.5] },
    { t: 0.2, pos: [0.6, 6.8, 16.0], look: [0.4, 1.2, -0.8], d: c("tara", 8) },
    { t: c("tara", 8) - 0.2, pos: [2.0, 6.2, 16.5], look: [1.4, 1.4, -0.6], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    gd.set(t, { lantern: moodOf(W, 0.45), pool: 0.8 });
    const k = ramp(t, c("seven"), 0.6, E.outBack);
    R.set(t, 0, { node: 0, floatAt: () => [3.2, 4.6], roleOf: (F, id) => (id === NEW ? "new" : "live"),
      show: (id) => (id === NEW ? k : ramp(t, 0.1 + 0.12 * D.layout.find((n) => n.id === id).d, 0.6, E.outBack)), lift: (id) => (id === NEW ? -0.35 : 0) });
    tara.set({ x: 1.6, z: 4.2, face: 1, hop: talk(t, c("tara"), DUR), nameOp: ramp(t, 0.6, 0.5) });
    top.set(`<div style="font-size:52px;font-weight:650">where does door ${mono(String(val), P.coralInk, 60)} go?</div>`, 960, 175, win(t, c("where"), 1e9, 0.35), { edge: P.coral });
  }
  return { W, frame };
}
