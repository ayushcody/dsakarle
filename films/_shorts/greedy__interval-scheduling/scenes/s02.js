// s02 "Earliest end first" (frame 0): the paper tiles of the Stage's "intervals" row rise in front of the lane; three rule
// chips land as named, in the Stage's words (anchors sort, keep, drop); the "last end / removed" card docks.
import { setup, member, chips, counterHtml, dock, camRig, ramp } from "./tk.js";
import { rig, CAM_RUN } from "./run.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx);
  const R = rig(W);
  const tara = member(W, "Tara");
  const ch = chips(W, 3), vars = dock(W);
  const cam = camRig([
    { t: 0, pos: [-4.2, 3.4, 9.6], look: [-3.6, 1.2, -1.6] },
    { t: 0.2, pos: [0.2, 6.0, 16.4], look: [0.2, 1.7, -0.6], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.25);
    R.set(t, 0, { rowOp: ramp(t, 0.6, 0.8) });
    tara.set({ x: -5.4, z: 0.2, face: 1, nameOp: 1 - ramp(t, 1, 0.5) });
    ch(t, [[c("sort", 2), "sort"], [c("keep", 5), "keep"], [c("drop", 8), "drop"]], { y: 140, dy: 104 });
    vars.set(counterHtml(P, "last end", "−∞", { color: P.amberInk ?? P.ink, sub: "removed 0" }), 1880, 300, ramp(t, c("drop", 8) + 0.8, 0.4), { ax: -100, ay: 0 });
    void CAM_RUN;
  }
  return { W, frame };
}
