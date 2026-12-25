// s01 "Five stones to the gate" (frame 0): golden afternoon in the fort's courtyard; five stepping stones carved
// 3 2 1 0 4 in a row (the Stage's nums); Arjun walks onto stone 0 and looks along them; "reach the last stone?".
import { setup, talk, dock, lineHtml, mono, camRig, win, ramp, lerp, E } from "./tk.js";
import { rig, JX, TOP } from "./run.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx);
  const R = rig(W);
  const q = dock(W);
  const cam = camRig([
    { t: 0, pos: [9.0, 3.0, 8.0], look: [2.0, 0.8, -0.5] },
    { t: 0.1, pos: [-6.0, 3.6, 10.4], look: [-2.0, 0.8, -0.4], d: c("arjun", 8) - 0.4 },
    { t: c("arjun", 8) - 0.2, pos: [-9.8, 3.0, 8.4], look: [-4.6, 1.0, -0.4], d: 2.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.55);
    const wk = ramp(t, 0.6, 2.4, E.inOut);
    R.set(t, 0, { winOp: 0, idxOp: 0, arjun: { x: lerp(JX(0) - 3.4, JX(0) - 1.5, wk), y: 0, nameOp: ramp(t, 3.0, 0.4), hop: talk(t, c("arjun"), c("arjun") + 1.6) } });
    q.set(lineHtml(P, `reach the ${mono("last stone", P.coralInk, 56)}?`, P.coral), 960, 150, win(t, c("nums", 6), 1e9, 0.35), { ay: 0 });
    void TOP;
  }
  return { W, frame };
}
