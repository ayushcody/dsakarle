// s05 "They meet" (frame 9, done), the SIGNATURE: the camera glides low along the shelf under the three nested arches,
// which glow found-green from the outside in, while the hands meet on the e. The trace's result: palindrome? true.
// Time and space from the lesson template. Arjun's line (s05b).
import { camRig } from "./lib.js";
import { setup, rig, line1, mono, N, E, ramp, win, tag, hud, text, clamp } from "./str.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0.2, 4.4, 16.8], look: [0.2, 2.2, 0] },
    { t: 0.3, pos: [-5.6, 3.3, 12.2], look: [0.8, 2.2, 0], d: 4.4, e: E.inOut },
    { t: c("steps", 12) - 0.4, pos: [0, 4.4, 17.0], look: [0, 2.3, 0], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, c("true"), 2.0);
    world(t, { sun: 0.15 + 0.2 * glow, bloom: 0.5 + 0.1 * glow });
    const th = c("arjun"), hop = t > th && t < th + 0.6 ? Math.sin(Math.PI * (t - th) / 0.6) * 0.3 : 0;
    r.set(t, 8 + ramp(t, c("f9"), 0.8), { glow, nameOp: 1 - win(t, 0.3, c("steps") - 0.2, 0.4), arjunAt: { x: r.X(N - 1) + 1.5, z: 1.0, pillDx: -0.8, y: hop, face: -1 } });
    text(res, line1(P, `palindrome? ${mono(String(D.result), P.foundInk)}`, { size: 80, weight: 700, edge: P.found, bw: 3 }));
    hud(res, 960, 930, win(t, c("true"), 1e9, 0.4), { ax: -50, ay: -50, scale: 0.9 + 0.1 * ramp(t, c("true"), 0.5, E.outBack) });
    const [sp, spx] = D.space.split(" extra");
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(sp, P.coralInk)} extra space`, { size: 56 }));
    hud(cost, 960, 110, win(t, c("steps") - 0.1, 1e9, 0.4), { ax: -50 });
    void clamp; void spx;
  }
  return { W, frame };
}
