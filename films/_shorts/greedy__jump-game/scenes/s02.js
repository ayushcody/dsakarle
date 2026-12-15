// s02 "Keep one number" (frame 0): the index pills land under the stones and the Stage's amber reach window sits on
// index 0; three rule chips land as named, in the Stage's words (anchors check, extend, stuck); the reach card docks.
import { setup, chips, counterHtml, dock, camRig, ramp } from "./tk.js";
import { rig, CAM_RUN, JX, TOP } from "./run.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx);
  const R = rig(W);
  const ch = chips(W, 3), vars = dock(W);
  const cam = camRig([
    { t: 0, pos: [-9.8, 3.0, 8.4], look: [-4.6, 1.0, -0.4] },
    { t: 0.2, pos: [0.0, 5.0, 14.6], look: [0.0, 2.0, -0.6], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.58);
    R.set(t, 0, { winOp: ramp(t, c("reach", 1), 0.5), idxOp: ramp(t, 0.6, 0.5), arjun: { x: JX(0) + (JX(0) - 1.5 - JX(0)) * (1 - ramp(t, 0.6, 0.9)), y: TOP * ramp(t, 0.6, 0.9) + 0.9 * Math.sin(Math.PI * ramp(t, 0.6, 0.9)), nameOp: 1 - ramp(t, 0.3, 0.4) } });
    ch(t, [[c("check", 4), "check"], [c("extend", 6), "extend"], [c("stuck", 9), "stuck"]], { y: 140, dy: 100 });
    vars.set(counterHtml(P, "reach", "0", { color: P.amberInk }), 1880, 300, ramp(t, c("reach", 1) + 0.4, 0.4), { ax: -100, ay: 0 });
    void CAM_RUN;
  }
  return { W, frame };
}
