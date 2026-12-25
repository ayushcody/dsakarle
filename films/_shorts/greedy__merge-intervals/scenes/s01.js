// s01 "The guards' rota" (frame 0): evening at the fort, torches lit; the day lane 0 to 20 before the hall; the five
// watch stones hang over it in the given order (8–10, 1–3, 2–6, 17–20, 15–18). Tara walks up to the lane.
import { setup, member, talk, dock, lineHtml, mono, camRig, win, ramp, lerp, E } from "./tk.js";
import { rig } from "./run.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx);
  const R = rig(W);
  const tara = member(W, "Tara");
  const q = dock(W);
  const cam = camRig([
    { t: 0, pos: [3.0, 7.0, 20.0], look: [1.0, 2.6, -6.0] },
    { t: 0.1, pos: [0.0, 5.2, 15.2], look: [0.0, 1.8, -2.4], d: c("tara", 8) - 0.6 },
    { t: c("tara", 8) - 0.4, pos: [-6.4, 3.6, 10.0], look: [-5.0, 1.4, -1.8], d: 2.2 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.78);
    R.set(t, 0, { fade: ramp(t, 0.3, 0.8), rowOp: 0 });
    const wk = ramp(t, 0.4, 3.2, E.inOut);
    tara.set({ x: lerp(-9.0, -6.0, wk), z: lerp(2.6, 0.4, wk), face: 1, hop: talk(t, c("tara"), c("tara") + 1.6), nameOp: ramp(t, 0.8, 0.4) });
    q.set(lineHtml(P, `five watches · as few ${mono("blocks", P.coralInk, 56)} as possible`, P.coral), 960, 150, win(t, c("five", 3), 1e9, 0.35), { ay: 0 });
  }
  return { W, frame };
}
