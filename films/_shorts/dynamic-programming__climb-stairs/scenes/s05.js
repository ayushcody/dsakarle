// s05 "Eighty-nine ways" (frame 20, done), the SIGNATURE: the answer cell turns found-green, then the flat dp row rises
// back into the fort's stone stairs, every stone still carrying its number from the trace. Tara climbs them two at a
// time (one real route of the 89) and every stone she passes lights found-green; the camera cranes up with her to the
// gate, where "89 ways" lands over the pennant. Cost card: O(n) time, O(n) space (the lesson's Climbing Stairs example).
import { camRig, tag, hud, pin, pill, text } from "./lib.js";
import { setup, cast, lantern, mono, hopPos, onStair, stairX, stairTop } from "./fort.js";
import { row, E, ramp, win, clamp, lerp } from "./run.js";
import { costCard } from "./hudkit.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx);
  const R = row(W);
  const { ta, ar } = cast(W); ar.set({ fade: 0 }); lantern(ta, false);
  const cost = tag(W, "", { size: 44 });
  const ways = pill(W, `${mono(D.result, P.foundInk, 88)} <span style="font-size:52px;font-weight:650;color:${P.ink}">ways</span>`, { size: 52, weight: 650, style: `border:3px solid ${P.found}` });
  const T = { f20: c("f20", 1), rise: c("each", 4.5), on: c("time", 7), tara: c("tara", 11) };
  const RT = D.route, HOP = 0.62, t0 = T.rise + 1.2;
  const hopAt = (k) => t0 + k * HOP;
  const tEnd = hopAt(RT.length - 1);
  const cam = camRig([
    { t: 0, pos: [2.2, 2.3, 10.4], look: [2.4, 1.0, 0] },
    { t: T.rise - 0.3, pos: [-0.2, 3.4, 14.8], look: [0.0, 2.0, 0], d: 2.2 },
    { t: t0 + 0.6, pos: [3.4, 5.8, 12.4], look: [3.6, 4.0, 0], d: Math.max(2.4, tEnd - t0) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, T.rise, 3);
    mood({ sun: 0.5, dusk: 0.25 + 0.15 * glow, aperture: 0.0007, bloom: 0.42 + 0.06 * glow });
    back.set(t, { glow: 0.1 * glow, cloudFade: 0.7 });
    const flat = 1 - ramp(t, T.rise, 1.6, E.inOut);
    // the found-green wave: every stair at or below the one Tara stands on
    let at = 0, p = { x: stairX(RT[0]) - 0.1, y: stairTop(RT[0]) + 0.06 };
    for (let k = 0; k + 1 < RT.length; k++) { const u = ramp(t, hopAt(k), HOP * 0.85, E.inOut); if (u > 0) { p = hopPos(RT[k], RT[k + 1], u); if (u > 0.5) at = RT[k + 1]; } }
    const wave = t >= t0 - 0.05 ? at : -1;
    R.set(t, D.frames.length - 1, 1, { flat, idxOp: flat, dpOp: flat, refDist: lerp(12.5, 10.5, flat), wave });
    const hop = t > T.tara && t < T.tara + 0.6 ? Math.sin(Math.PI * (t - T.tara) / 0.6) * 0.3 : 0;
    ta.set({ x: p.x, y: p.y + hop, z: 0.1, scale: 1.4, face: 1, refDist: 12, nameOp: 1, fade: ramp(t, T.rise + 0.6, 0.5) });
    pin(W, ways, [R.F.PX + 0.2, R.F.PH + 2.5, 0.3], ramp(t, tEnd + 0.2, 0.5), { refDist: 12, minPx: 44 });
    text(cost, costCard(P, D.time, D.space));
    hud(cost, 960, 110, win(t, T.on - 0.2, 1e9, 0.35), { ax: -50 });
    void onStair; void clamp;
  }
  return { W, frame };
}
