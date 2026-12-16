// s01 "One hall, four requests" (frame 0): morning at the hill fort; the day lane 1 to 4 in front of the meeting hall,
// the four request stones hanging over it in the given order (1–2, 2–3, 3–4, 1–3). Tara walks up to the lane.
import { setup, member, talk, dock, lineHtml, mono, camRig, win, ramp, lerp, E } from "./tk.js";
import { rig } from "./run.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx);
  const R = rig(W);
  const tara = member(W, "Tara");
  const q = dock(W);
  const cam = camRig([
    { t: 0, pos: [-1.4, 7.6, 20.0], look: [-0.4, 3.0, -6.0] },
    { t: 0.1, pos: [-0.6, 5.0, 14.6], look: [-0.4, 1.4, -2.2], d: c("tara", 8) - 0.6 },
    { t: c("tara", 8) - 0.4, pos: [-3.4, 4.0, 11.4], look: [-2.8, 2.0, -1.6], d: 2.2 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.2);
    R.set(t, 0, { fade: ramp(t, 0.3, 0.8), rowOp: 0 });
    const wk = ramp(t, 0.4, 3.2, E.inOut);
    tara.set({ x: lerp(-9.0, -5.4, wk), z: lerp(2.6, 0.2, wk), face: 1, hop: talk(t, c("tara"), c("tara") + 1.6), nameOp: ramp(t, 0.8, 0.4) });
    q.set(lineHtml(P, `one hall · ${mono("one meeting", P.coralInk, 56)} at a time`, P.coral), 960, 150, win(t, c("one", 6), 1e9, 0.35), { ay: 0 });
  }
  return { W, frame };
}
