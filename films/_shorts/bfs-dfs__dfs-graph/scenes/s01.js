// s01 "Every stone, once" (frame 0): dusk at the fair's stepping stones (the trace's six-node graph, hedge paths between).
// Arjun walks onto stone 0 and ties his ball of string to it; a coral card: every stone, once. Arjun's line.
import { setup, dock, lineHtml, mono, camRig, ramp, win, E, talk, lerp } from "./tk.js";
import { rig } from "./run.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx, { seed: 36, laneZ: 6.6 });
  const R = rig(W);
  const q = dock(W);
  const p0 = R.G.pos("n0");
  const cam = camRig([
    { t: 0, pos: [-6.6, 3.4, 7.4], look: [-5.4, 0.6, -0.6] },
    { t: 0.1, pos: [-4.4, 5.6, 10.4], look: [-2.4, 0.4, -0.8], d: c("arjun", 7) },
    { t: c("arjun", 7) - 0.3, pos: [-6.4, 3.0, 5.6], look: [-5.6, 0.8, -0.9], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.8, { bloom: 0.5 });
    const wk = ramp(t, 0, 2.0, E.inOut);
    R.set(t, 0, { plateOp: 0, ballOp: 1, arjun: { x: lerp(p0[0] - 2.6, p0[0] - 1.0, wk), z: lerp(p0[2] + 2.2, p0[2] + 0.4, wk), hop: 0.06 * Math.abs(Math.sin(t * 9)) * (1 - ramp(t, 1.8, 0.3)) + talk(t, c("arjun"), c("arjun") + 2), nameOp: ramp(t, 0.5, 0.4) } });
    q.set(lineHtml(P, `every stone ${mono("once", P.coralInk, 56)}, never lost`, P.coral), 960, 150, win(t, c("once", 2), 1e9, 0.35), { ay: 0 });
  }
  return { W, frame };
}
