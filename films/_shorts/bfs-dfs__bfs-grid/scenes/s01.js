// s01 "Water for the far corner" (frame 0): golden afternoon at the rice field, in the trace's shape (S..# / .#.. / ...E:
// stone walls at (0,3) and (1,1)). Tara at the sluice gate by S; the far corner marked E; a coral "how many steps?"
// card; on her line she lifts the gate's plank and the first water runs into S.
import { setup, member, talk, dock, lineHtml, mono, camRig, ramp, win, E } from "./tk.js";
import { paddy } from "./run.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx, { seed: 33 });
  const pd = paddy(W);
  const tara = member(W, "Tara");
  const q = dock(W);
  const [gx, , gz] = pd.gate;
  const cam = camRig([
    { t: 0, pos: [-2.6, 4.6, 7.6], look: [-1.6, 0.4, -2.6] },
    { t: 0.1, pos: [-1.6, 5.4, 9.6], look: [-0.8, 0.3, -2.0], d: c("tara", 7) },
    { t: c("tara", 7) - 0.2, pos: [-3.0, 3.9, 5.2], look: [-2.6, 0.6, -3.6], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.45);
    const open = ramp(t, c("tara") + 0.9, 0.6, E.outBack);
    pd.set(t, { open, arrive: { "0,0": c("tara") + 1.4 }, labels: { "0,0": "S", "2,3": "E" }, labelOp: { "0,0": ramp(t, c("S", 2), 0.4), "2,3": ramp(t, c("E", 4), 0.4) }, startOp: 0, endOp: 0 });
    const wk = ramp(t, 0, 1.8, E.inOut);
    tara.set({ x: gx - 3.4 + 2.1 * wk, z: gz + 1.4 - 0.8 * wk, face: 1, hop: talk(t, c("tara"), c("tara") + 2.2) + 0.06 * Math.abs(Math.sin(t * 9)) * (1 - ramp(t, 1.6, 0.3)), nameOp: ramp(t, 0.5, 0.4) });
    q.set(lineHtml(P, `S to E: how many ${mono("steps", P.coralInk, 56)}?`, P.coral), 960, 150, win(t, c("steps", 3), 1e9, 0.35), { ay: 0 });
  }
  return { W, frame };
}
