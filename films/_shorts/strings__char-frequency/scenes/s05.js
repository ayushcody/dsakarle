// s05 "All spent" (frame 23, done), the SIGNATURE: the camera cranes up from the five trays, every count at 0, to look down
// on both words as a found-green wave runs through s and then t, letter by letter. The trace's result: anagram? true.
// Time and space from the lesson template. Arjun's line (s05b).
import { camRig } from "./lib.js";
import { setup, rig, line1, mono, E, ramp, win, tag, hud, text, ZT } from "./ana.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0.4, 12.6, 18.6], look: [0.2, 0.3, -0.6] },
    { t: 0.2, pos: [0, 7.0, 17.0], look: [0, 0.6, 2.2], d: 2.6, e: E.inOut },
    { t: 2.9, pos: [0, 16.0, 15.6], look: [0, 0.2, 0.5], d: 4.4, e: E.inOut },
    { t: c("each", 14) - 0.8, pos: [0.8, 12.8, 19.4], look: [0.6, 0.2, 1.0], d: 2.8 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, c("true"), 2.0);
    world(t, { sun: 0.15 + 0.2 * glow, bloom: 0.5 + 0.1 * glow });
    const th = c("arjun"), hop = t > th && t < th + 0.6 ? Math.sin(Math.PI * (t - th) / 0.6) * 0.3 : 0;
    r.set(t, 22 + ramp(t, c("f23"), 0.8), { wave: ramp(t, 2.8, 4.0), nameOp: 1 - win(t, 0.2, c("each") - 0.2, 0.4),
      arjunAt: { x: r.tRow.X(6) + 1.5, z: ZT - 0.5, pillDx: 0.5, pillDz: 0.5, y: hop, face: -1, nameOp: 1 - win(t, 0.2, c("each") - 0.2, 0.4) } });
    text(res, line1(P, `anagram? ${mono(String(D.result), P.foundInk)}`, { size: 72, weight: 700, edge: P.found, bw: 3 }));
    hud(res, 960, 1030, win(t, c("true"), 1e9, 0.4), { ax: -50, ay: -100, scale: 0.9 + 0.1 * ramp(t, c("true"), 0.5, E.outBack) });
    const sp = D.space.split(" for ")[0];
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(sp, P.coralInk)} space`, { size: 56 }));
    hud(cost, 960, 110, win(t, c("each") - 0.1, 1e9, 0.4), { ax: -50 });
  }
  return { W, frame };
}
