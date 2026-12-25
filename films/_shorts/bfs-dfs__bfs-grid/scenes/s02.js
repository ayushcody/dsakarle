// s02 "A ripple and a queue" (frame 0): the paddies fold into the Stage's grid (paper tiles on a board, walls dark, row and
// column digits) while the camera rises; the queue trough slides in below with S in it (the trace's init); the four
// rules land as named, in the Stage's words (anchors init, pop, discover, skip).
import { setup, member, chips, camRig, ramp, lerp, E } from "./tk.js";
import { rig, paddy, TX, TZ } from "./run.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx, { seed: 33 });
  const pd = paddy(W), R = rig(W);
  const tara = member(W, "Tara");
  const ch = chips(W, 3);
  const [gx, , gz] = pd.gate;
  const cam = camRig([
    { t: 0, pos: [-1.9, 5.0, 9.0], look: [-1.0, 0.3, -2.2] },
    { t: 0.2, pos: [0, 12.2, 11.2], look: [0, -0.4, -3.4], d: 3.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.45);
    const m = ramp(t, c("grid", 0.6), 1.2, E.inOut);
    pd.set(t, { fade: 1 - m, open: 1, arrive: { "0,0": -5 }, startOp: 1 - m, endOp: 1 - m });
    R.set(t, 0, { fade: m, qFade: ramp(t, c("init", 2), 0.6) });
    tara.set({ x: lerp(gx - 1.3, TX, m), z: lerp(gz + 0.6, TZ, m), face: 1, nameOp: 1 - m });
    ch(t, [[c("pop", 4), "pop"], [c("discover", 6), "discover"], [c("skip", 8), "skip"]], { y: 150, dy: 96 });
    void P;
  }
  return { W, frame };
}
