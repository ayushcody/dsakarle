// s01 "Each number once" (frame 0): the toy stall's counter holds one long wooden tray of number tokens, the preset's
// nums 0 0 1 1 1 2 2 3 3 4. Each token hops as it is named; on "repeats" every token equal to the one before it rings
// coral. Arjun (who owns the tokens) stands at the far end; Tara walks up with her question (s01b).
import { camRig } from "./lib.js";
import { setup, rig, line1, mono, X, N, E, ramp, win, lerp, clamp, bump, tag, hud, text } from "./tp.js";
import D from "./data.js";

const dup = D.nums.map((v, i) => i > 0 && v === D.nums[i - 1]);
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const ask = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-1.4, 3.4, 15.2], look: [-0.6, 1.5, 0] },
    { t: 0.1, pos: [0, 3.3, 14.2], look: [0, 1.4, 0], d: c("tara", 11) - 0.6 },
    { t: c("tara", 11) - 0.5, pos: [-2.4, 2.9, 13.0], look: [-2.4, 1.4, 0.4], d: 2.6 },
  ]);
  const L0 = c("z0", 4), L1 = c("four", 8);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.3 * (1 - ramp(t, 4, 6)) + 0.12 });
    const rk = ramp(t, c("repeats"), 0.4, E.outBack) * (1 - ramp(t, c("keep") + 1.2, 0.6));
    const wk = ramp(t, 0, 2.4, E.out), th = c("tara", 11);
    r.set(t, 0, {
      markers: 0, frameOp: 0, idxOp: 0,
      extra: (i) => ({ lift: 0.3 * bump(t, lerp(L0, L1, i / (N - 1)) - 0.1, 0.45), ...(dup[i] && rk > 0.01 ? { tint: P.coral, tintK: 0.6 * clamp(rk), edge: P.coral } : {}) }),
      taraAt: { x: lerp(X(0) - 3.8, X(0) - 1.2, wk), face: 1, hop: Math.abs(Math.sin(t * 7)) * 0.07 * (1 - wk) + 0.25 * (t > th && t < th + 0.6 ? Math.sin(Math.PI * (t - th) / 0.6) : 0), nameOp: 0 },
      arjunAt: { x: X(N - 1) + 1.3, face: -1, nameOp: 0, hop: 0.2 * bump(t, c("arjun", 1), 0.6) },
    });
    text(ask, line1(P, `Each number ${mono("once", P.coralInk)}, in the same tray`, { size: 54, weight: 700, edge: P.coral, bw: 3 }));
    hud(ask, 960, 120, win(t, c("keep"), 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
