// s01 "Into the fog" (frame 0): dawn at the station square. Low behind the runners on the head stone, looking down the
// track: stones 3 and 2, then thick fog where the rest of the track goes. On "points to the next" the first arrows draw
// on; the hook card (top centre, within the first second): straight on, or a loop? Tara pipes up (s01b).
import { setup, rig, X, N, fogMask, hopAt, line1, tag, hud, pin, text, camRig, E, ramp, win, clamp, lerp } from "./fs.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx, { fog: true });
  const r = rig(W);
  const q = tag(W, "", { size: 40 });
  const what = tag(W, "?", { font: "serif", size: 150, weight: 700, color: P.coralInk });
  const cam = camRig([
    { t: 0, pos: [X(0) - 4.6, 3.0, 8.8], look: [X(1) + 0.4, 1.3, -1.0] },
    { t: 0.1, pos: [X(0) - 4.0, 2.9, 8.0], look: [X(1) + 0.8, 1.2, -1.2], d: c("points", 4) + 1.0 },
    { t: c("loop", 7) - 0.6, pos: [X(0) - 3.4, 3.6, 9.6], look: [X(2), 1.0, -2.2], d: 3.0 },
  ]);
  // thick fog everywhere past the second stone (and on the return); thin round the first two
  const thick = (x, z) => clamp(0.12 + clamp((x - (X(1) + 0.9)) / 1.8) + fogMask(x, z));
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.3, storm: 0.2, haze: 0.75, glow: 0.85, fogMask: thick, fogOp: 0.6 });
    const ak = (i) => (i === 0 ? ramp(t, c("points") - 0.2, 0.9, E.out) : i === 1 ? 0.85 * ramp(t, c("points") + 0.4, 0.9, E.out) : 0);
    r.set(t, 0, { nameOp: 0, back: { fade: 0 }, nodeFade: (i) => (i < 2 ? 1 : 0), arrowK: ak, taraHop: hopAt(t, c("tara")) });
    pin(W, what, [X(2) + 0.6, 2.2, -1.2], win(t, c("loop") - 0.2, c("tara") - 0.2, 0.4) + win(t, c("tara") + 1.0, 1e9, 0.4), { refDist: 12, scale: 1 + 0.06 * Math.sin(t * 3) });
    text(q, line1(P, `Straight on, or a <span style="color:${P.coralInk}">loop</span>?`, { size: 54 }));
    hud(q, 960, 150, win(t, 0.3, 1e9, 0.4), { ax: -50 });
    void N; void lerp;
  }
  return { W, frame };
}
