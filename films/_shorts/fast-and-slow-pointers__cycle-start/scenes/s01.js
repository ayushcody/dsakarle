// s01 "Where does it begin?" (frame 0): the fog has lifted off the station square. High over the track: six stones and
// the U from 42 back into the row; a coral "?" over the junction where the loop joins. Tara and Arjun on the head;
// the hook card within the first second. Tara's line (s01b).
import { setup, rig, X, N, LOOP, UZ, hopAt, line1, tag, hud, pin, text, camRig, E, ramp, win } from "./fs.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const q = tag(W, "", { size: 40 });
  const what = tag(W, "?", { font: "serif", size: 150, weight: 700, color: P.coralInk });
  const cam = camRig([
    { t: 0, pos: [0.4, 12.6, 15.6], look: [0.0, -0.6, -3.2] },
    { t: 0.1, pos: [-0.4, 11.4, 16.8], look: [-0.4, -0.4, -3.0], d: c("which", 6) },
    { t: c("tara", 8) - 0.5, pos: [X(0) + 1.6, 6.2, 12.6], look: [X(1), 0.8, -1.6], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.5, storm: 0.05, haze: 0.3, glow: 0.4 });
    const lk = win(t, c("leads") - 0.1, c("which") + 0.6, 0.3);
    r.set(t, 0, { nameOp: 0, taraHop: hopAt(t, c("tara")), back: { color: lk > 0.5 ? P.coral : P.ink2, glow: 0.2 + 0.3 * lk } });
    pin(W, what, [X(LOOP) + 0.6, 2.4, -1.4], win(t, c("which") - 0.1, 1e9, 0.4), { refDist: 14, scale: 1 + 0.06 * Math.sin(t * 3) });
    text(q, line1(P, `Where does the <span style="color:${P.coralInk}">loop</span> begin?`, { size: 54 }));
    hud(q, 960, 150, win(t, 0.3, 1e9, 0.4), { ax: -50 });
    void N; void UZ; void E; void ramp;
  }
  return { W, frame };
}
