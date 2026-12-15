// s05 "The pair" (frames 12-13), the SIGNATURE: the camera cranes up over the counter until it looks down the row. The
// walk replays as two light trails, teal from the 1 and indigo from the 15, over the sunk (dropped) numbers, meeting on
// 8 and 10, which rise found-green (frame 12, found). The trace's result [5, 6] (frame 13). Time and space from the
// lesson template. Arjun's line (s05b).
import { camRig } from "./lib.js";
import { setup, rig, varsCard, counterRows, line1, mono, F, LAST, E, ramp, win, tag, hud, text, X, SIDE } from "./tp.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 });
  const cx = (X(D.found[0]) + X(D.found[1])) / 2 - 0.6;
  const cam = camRig([
    { t: 0, pos: [1.0, 3.0, 12.0], look: [1.0, 1.35, 0] },
    { t: 0.3, pos: [7.4, 2.5, 7.8], look: [0.4, 1.1, 0], d: 6.5, e: E.inOut },
    { t: c("time", 12) - 0.6, pos: [cx + 0.6, 4.4, 12.4], look: [cx + 0.6, 1.3, 0], d: 4.0 },
  ]);
  const f12 = c("f12"), f13 = c("f13");
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, f12, 1.5);
    world(t, { sun: 0.1 + 0.15 * glow, bloom: 0.32 + 0.06 * glow });
    const fp = 11 + ramp(t, f12, 0.8) + ramp(t, f13, 0.8);
    const th = c("arjun"), hop = t > th && t < th + 0.6 ? Math.sin(Math.PI * (t - th) / 0.6) * 0.3 : 0;
    r.set(t, fp, { rowName: 0, nameOp: 1 - ramp(t, f12, 0.5), glow, trail: ramp(t, f12 + 0.6, 3.0, E.inOut), arjunAt: { x: X(D.found[1]) + SIDE, face: -1, hop, nameOp: 1 - ramp(t, f12, 0.5) } });
    const k = Math.min(LAST, Math.round(fp)), f = F[k];
    text(res, line1(P, `${mono(D.nums[D.found[0]], P.teal)} + ${mono(D.nums[D.found[1]], P.indigo)} = ${mono(D.target, P.foundInk)} <span style="color:${P.ink3};margin:0 12px">·</span> answer ${mono(t >= f13 ? `[${D.result.join(", ")}]` : "…", P.foundInk)}`, { size: 72, weight: 700, edge: P.found, bw: 3 }));
    hud(res, 960, 930, win(t, f12, 1e9, 0.4), { ax: -50, ay: -50, scale: 0.92 + 0.08 * ramp(t, f12, 0.5, E.outBack) });
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 56 }));
    hud(cost, 960, 110, win(t, c("time") - 0.1, 1e9, 0.4), { ax: -50 });
    text(vars, varsCard(P, counterRows(P, f), { edge: P.found }));
    hud(vars, 1860, 150, win(t, 0, c("time") - 0.3, 0.3) + win(t, th - 0.2, 1e9, 0.3), { ax: -100 });
  }
  return { W, frame };
}
