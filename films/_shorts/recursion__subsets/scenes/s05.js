// s05 "All eight" (frames 13-37): fast-forward with the step counter; the string runs the rest of the maze and a group
// is saved at every dead end (counter 8 / 8). SIGNATURE on frame 37 (done): the camera glides down from the bird's-eye
// view to a low angle along the dead ends while the eight saved groups rise out of them, one after another in the
// trace's result order, as found-green blocks that stand up into a wall. Cost from the lesson template (this tracer).
import { tag, hud, text, camRig } from "./lib.js";
import { setup, rig, fposAt, ramp, win, clamp, E } from "./sub.js";
import { hudRun } from "./run.js";
import { line1, mono } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, back, mood, c } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const cost = tag(W, "", { size: 40 });
  const T37 = c("f37", 12), T8 = c("eight", 14);
  const cam = camRig([
    { t: 0, pos: [-0.4, 14.4, 11.8], look: [-0.4, 0, -1.7] },
    { t: 0.2, pos: [0, 14.8, 13.0], look: [0, 0, -0.8], d: Math.max(3, T37 - 0.4) },
    { t: T37 + 0.2, pos: [0, 4.6, 10.6], look: [0, 0.9, -3.6], d: 4.2, e: E.inOut },
  ]);
  const K = [[0, 12], ...Array.from({ length: 25 }, (_, n) => [c("f" + (13 + n)), 13 + n])];
  const n = D.nums.length, dbl = Array.from({ length: n }, (_, d) => 2 ** (d + 1));
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, T37, 2.0);
    mood({ sun: 0.3 + 0.25 * glow, dusk: 0.15 * glow, aperture: 0.0008, bloom: 0.42 });
    back.set(t, { glow: 0.2 * glow });
    const fp = fposAt(t, K, 0.36);
    r.set(t, fp, { rows: 1 - ramp(t, 0.2, 0.6), pathOp: 1 - ramp(t, T37 - 0.7, 0.4), wall: (i) => ramp(t, T8 - 0.3 + i * 0.28, 0.7, (x) => x), wallRef: 13 });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, 0.2, c("cost") - 0.4, 0.3), cntOp: 1, stepOp: win(t, 0, T37 + 0.6, 0.3) });
    const nd = Math.floor(clamp((t - c("dbl", 1e9)) / 1.2) * n + 0.001);
    text(cost, line1(P, `<div>${dbl.map((v, i) => `<span style="opacity:${i < nd ? 1 : 0.2}">${mono(v, i === n - 1 ? P.foundInk : P.ink)}</span>`).join(` <span style="color:${P.ink3}">→</span> `)} <span style="color:${P.ink2}">groups</span></div>
      <div style="margin-top:6px;opacity:${ramp(t, c("cost", 1e9) - 0.1, 0.35).toFixed(2)}">${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space.replace(" extra", ""), P.coralInk)} extra space</div>`, { size: 52 }));
    hud(cost, 960, 110, win(t, c("dbl", 1e9) - 0.2, 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
