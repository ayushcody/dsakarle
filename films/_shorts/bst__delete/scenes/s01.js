// s01 "Door three goes" (frame 0): golden afternoon in Arjun's garden, nine doors (the trace's tree 8 3 10 1 6 4 7 14 13);
// door 3 (the trace's key) turns coral on "must go"; its two stone paths (to 1 and 6) glow on Tara's line.
import { setup, doors, member, talk, card2, mono, moodOf, camRig, ramp, win, E, idOf } from "./bk.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, gd } = setup(ctx);
  const R = doors(W), tara = member(W, "Tara"), top = card2(W);
  const key = D.frames[0].vars.key, kid = idOf(key);
  const cam = camRig([
    { t: 0, pos: [0, 6.5, 17.5], look: [0, 1.2, -1.5] },
    { t: 0.2, pos: [-0.8, 6.8, 16.0], look: [-0.8, 1.2, -0.8], d: c("tara", 8) },
    { t: c("tara", 8) - 0.2, pos: [-2.6, 7.4, 16.5], look: [-2.2, 1.2, -1.4], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    gd.set(t, { lantern: moodOf(W, 0.45), pool: 0.8 });
    const hot = ramp(t, c("go"), 0.4), two = ramp(t, c("two"), 0.4);
    R.set(t, 0, { node: 0, roleOf: (F, id) => (id === kid && hot > 0.5 ? "cmp" : "live"),
      edgeOf: (F, id) => (D.layout.find((n) => n.id === id).p === kid && two > 0.5 ? "new" : null),
      show: (id) => ramp(t, 0.1 + 0.12 * D.layout.find((n) => n.id === id).d, 0.6, E.outBack) });
    tara.set({ x: -4.8, z: 4.4, face: 1, hop: talk(t, c("tara"), DUR), nameOp: ramp(t, 0.6, 0.5) });
    top.set(`<div style="font-size:52px;font-weight:650">door ${mono(String(key), P.coralInk, 60)} must go</div>`, 960, 175, win(t, c("go"), 1e9, 0.35), { edge: P.coral });
  }
  return { W, frame };
}
