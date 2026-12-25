// s01 "The middle stone" (frame 0): morning on the station square, the fog gone. Five stones run in a straight line to
// the gate (the null box). Low beside the head stone, looking down the row; the hook card within the first second:
// flag the middle stone, no counting. Tara and Arjun on the head stone; Tara's line (s01b).
import { setup, rig, X, N, NULLX, hopAt, line1, tag, hud, text, camRig, E, ramp, win, lerp } from "./fs.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const q = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [X(0) - 5.6, 3.4, 10.0], look: [X(2) - 0.4, 1.0, -0.6] },
    { t: 0.1, pos: [X(0) - 4.8, 3.8, 11.4], look: [X(2) + 0.2, 0.9, -0.8], d: c("count", 6) },
    { t: c("tara", 9) - 0.5, pos: [X(0) - 3.4, 4.8, 13.6], look: [X(2) + 0.6, 0.6, -0.8], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.55, storm: 0.05, haze: 0.3, glow: 0.35 });
    r.set(t, 0, { nameOp: 0, taraHop: hopAt(t, c("tara")) });
    const head = t < c("count") - 0.2 ? `Flag the <span style="color:${P.coralInk}">middle</span> stone` : `Flag the <span style="color:${P.coralInk}">middle</span> stone, no counting`;
    text(q, line1(P, head, { size: 54 }));
    hud(q, 960, 150, win(t, 0.3, 1e9, 0.4), { ax: -50 });
    void N; void NULLX; void lerp; void E; void ramp;
  }
  return { W, frame };
}
