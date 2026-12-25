// s01 "Door six" (frame 0): golden afternoon in Arjun's garden. The nine doors stand on the lawn as the trace's tree
// (8 3 10 1 6 14 4 7 13), lanterns lit; Tara at the front with her parcel; door 6 (the trace's key) rings coral on
// "door six". Tara's line.
import { setup, doors, member, talk, card2, mono, moodOf, camRig, ramp, win, E, idOf } from "./bk.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, gd } = setup(ctx);
  const R = doors(W), tara = member(W, "Tara"), top = card2(W);
  const key = D.frames[0].vars.key, kid = idOf(key);
  const cam = camRig([
    { t: 0, pos: [0, 6.5, 17.5], look: [0, 1.2, -1.5] },
    { t: 0.2, pos: [0.4, 7.5, 15.5], look: [0.2, 1.0, -1.0], d: c("tara", 8) },
    { t: c("tara", 8) - 0.2, pos: [-2.4, 5.6, 14.5], look: [-1.4, 1.4, -0.6], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.45);
    gd.set(t, { lantern: lan, pool: 0.8 });
    const hot = ramp(t, c("six"), 0.4);
    R.set(t, 0, { node: 0, roleOf: (F, id) => (id === kid && hot > 0.5 ? "cmp" : "live"), lift: (id) => (id === kid ? 0.25 * hot : 0),
      show: (id) => ramp(t, 0.1 + 0.12 * D.layout.find((n) => n.id === id).d, 0.6, E.outBack) });
    tara.set({ x: -5.2, z: 3.6, face: 1, hop: talk(t, c("tara"), DUR), nameOp: ramp(t, 0.6, 0.5) });
    top.set(`<div style="font-size:52px;font-weight:650">a parcel for door ${mono(String(key), P.coralInk, 60)}</div>`, 960, 175, win(t, c("six"), 1e9, 0.35), { edge: P.coral });
  }
  return { W, frame };
}
