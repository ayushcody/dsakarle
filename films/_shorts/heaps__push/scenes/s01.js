// s01 "Six new cards" (frame 0): evening at the clinic; an empty cork board and shelf; the trace's six values
// (5 3 8 6 2 4) drop in one by one, each on its spoken number, into the 'to push' column on the right; Tara asks (s01b).
import { camRig } from "./lib.js";
import { setup, world, rig, bp, bl, E, ramp, clamp } from "./push.js";
import { speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c, bd } = setup(ctx);
  const set = world(W, bd);
  const r = rig(W);
  const cam = camRig([
    { t: 0, pos: bp(0, 1.4, 0.2), look: bl(0, -0.1) },
    { t: 0.1, pos: bp(0.4, 0.4, 0.1), look: bl(0.4, 0), d: c("tara", 8) },
  ]);
  const at = D.values.map((_, j) => c("v" + j, 0.4 + j * 0.4));
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.42 });
    r.set(t, 0, { qShow: (j) => clamp(ramp(t, 0.2 + j * 0.15, 0.4, E.outBack)), qText: (j) => t >= at[j] - 0.05, qLbl: ramp(t, 0.1, 0.4),
      lift: {}, tint: {},
      taraHop: speakHop(t, c("tara", 1e9)), arjunOp: 0, slots: ramp(t, c("tara", 1e9) - 0.2, 0.6) });
  }
  return { W, frame };
}
