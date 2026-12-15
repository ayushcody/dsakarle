// s04 "No free slot" (frames 9-18): push nine with size 4 = capacity 4: the 9 card hovers over the grey neighbour's flat
// and bumps against it. The trace's predict on frame 9 (room-or-resize): "Pause. What happens next?", held, then the
// answer (frame 10): a new array twice as big rises in front. Arjun plays the copy index i and carries 7 3 5 8 across
// (frames 11-14, copies 1..4); the switch frees the old block (15); Arjun's line; 9 lands at index 4 (16); push 2 (17-18).
import { camRig } from "./lib.js";
import { setup, rig, fposAt, counterCard, ruleCard, predictCard, F, X, ZN, E, ramp, win, tag, hud, text, clamp } from "./vec.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const q = D.predicts.find((p) => p.frame === 9);
  const cam = camRig([
    { t: 0, pos: [-1.4, 4.8, 10.8], look: [-1.6, 0.7, -0.2] },
    { t: 0.2, pos: [0.2, 4.0, 10.2], look: [-0.4, 1.5, 1.0], d: c("p9", 4) },
    { t: c("f10", 10) - 0.2, pos: [0.4, 8.4, 15.4], look: [0.2, 0.4, 1.8], d: 2.6 },
    { t: c("f15", 20) - 0.2, pos: [0.6, 6.0, 14.2], look: [0.4, 0.6, ZN], d: 2.6 },
  ]);
  const K = [[0, 8], ...[9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map((n) => [c("f" + n), n])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.32 });
    const fp = fposAt(t, K, 0.5);
    // Arjun stays by the new block for his line (after the switch the trace has no i)
    const al = win(t, c("f15") + 0.3, c("f16") + 0.4, 0.4), th = c("arjun"), hop = t > th && t < th + 0.6 ? Math.sin(Math.PI * (t - th) / 0.6) * 0.3 : 0;
    r.set(t, fp, { shakeAt: c("f9") + 0.7, arjunAt: al > 0.01 ? { x: X(6.2), z: ZN - 1.45, y: hop, fade: al, face: -1 } : undefined });
    const f = F[Math.min(18, Math.round(fp))];
    const paused = t >= c("p9") - 0.2 && t < c("f10") + 2.2;
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, 0.1, c("p9") - 0.3, 0.3) + win(t, c("f10") + 2.2, 1e9, 0.3), { ax: -50 });
    text(pred, predictCard(P, q, t >= c("f10")));
    hud(pred, 960, 110, win(t, c("p9") - 0.2, c("f10") + 2.2, 0.35), { ax: -50 });
    text(cnt, counterCard(P, f, { edge: f.vars.copies ? P.amber : P.rule }));
    hud(cnt, 1840, 150, 1, { ax: -100, scale: 1 + 0.05 * Math.sin(Math.PI * clamp((t - c("f15")) / 0.4)) });
    void E; void ramp; void paused;
  }
  return { W, frame };
}
