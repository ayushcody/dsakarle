// s02 "Sort, then sweep" (frame 0): the Stage's "intervals" row rises in front on paper tiles; three rule chips land as
// named, in the Stage's words (anchors sort, extend, push); the last-end card docks.
import { setup, member, chips, counterHtml, dock, camRig, ramp } from "./tk.js";
import { rig } from "./run.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx);
  const R = rig(W);
  const tara = member(W, "Tara");
  const ch = chips(W, 3), vars = dock(W);
  const cam = camRig([
    { t: 0, pos: [-6.4, 3.6, 10.0], look: [-5.0, 1.4, -1.8] },
    { t: 0.2, pos: [0.0, 4.6, 17.6], look: [0.0, 3.8, -0.8], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.8);
    R.set(t, 0, { rowOp: ramp(t, 0.6, 0.8) });
    tara.set({ x: -7.4, z: 0.4, face: 1, nameOp: 1 - ramp(t, 1, 0.5) });
    ch(t, [[c("sort", 2), "sort"], [c("extend", 5), "extend"], [c("push", 8), "push"]], { y: 140, dy: 100 });
    vars.set(counterHtml(P, "last end", "—", { color: P.amberInk }), 1880, 300, ramp(t, c("push", 8) + 0.8, 0.4), { ax: -100, ay: 0 });
  }
  return { W, frame };
}
