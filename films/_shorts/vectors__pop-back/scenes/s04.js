// s04 "A quarter full" (frames 9-18): pop 1, size 4. The trace's predict on frame 9 (shrink-or-keep): "Pause. What
// happens next?", held, then the answer (frame 10: 4 ≤ 16 ÷ 4, shrink). A new array half as big rises in front (11);
// Arjun plays the copy index i and carries 7 3 9 4 across (12-15, copies 1..4); the switch frees the old block (16);
// Arjun's line; one last pop: 4 greys out, size 3 (17); check 3 > 8 ÷ 4 = 2, keep (18).
import { camRig } from "./lib.js";
import { setup, rig, fposAt, counterCard, ruleCard, predictCard, F, X, ZN, BEHIND, win, tag, hud, text, clamp } from "./vec.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const q = D.predicts.find((p) => p.frame === 9);
  const cam = camRig([
    { t: 0, pos: [-0.2, 5.0, 11.4], look: [-0.2, 0.4, -0.3] },
    { t: 0.2, pos: [-1.6, 4.6, 10.6], look: [-1.6, 0.5, -0.3], d: c("p9", 4) },
    { t: c("f11", 10) - 0.4, pos: [-2.6, 7.6, 14.2], look: [-3.0, 0.2, 1.4], d: 2.6 },
    { t: c("f16", 20) - 0.2, pos: [-4.6, 5.8, 14.2], look: [-4.6, 0.5, ZN + 0.6], d: 2.6 },
  ]);
  const K = [[0, 8], ...[9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map((n) => [c("f" + n), n])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    const fp = fposAt(t, K, 0.5);
    const al = win(t, c("f16") + 0.3, c("f17") + 0.4, 0.4), th = c("arjun"), hop = t > th && t < th + 0.6 ? Math.sin(Math.PI * (t - th) / 0.6) * 0.3 : 0;
    r.set(t, fp, { arjunAt: al > 0.01 ? { x: X(6.2), z: ZN - BEHIND, y: hop, fade: al, face: -1 } : undefined });
    const f = F[Math.min(18, Math.round(fp))];
    text(rule, ruleCard(P, f));
    hud(rule, 820, 120, win(t, 0.1, c("p9") - 0.3, 0.3) + win(t, c("f10") + 2.2, 1e9, 0.3), { ax: -50 });
    text(pred, predictCard(P, q, t >= c("f10")));
    hud(pred, 820, 120, win(t, c("p9") - 0.2, c("f10") + 2.2, 0.35), { ax: -50 });
    text(cnt, counterCard(P, f, { edge: f.vars.copies ? P.amber : P.rule }));
    hud(cnt, 1840, 150, 1, { ax: -100, scale: 1 + 0.05 * Math.sin(Math.PI * clamp((t - c("f16")) / 0.4)) });
  }
  return { W, frame };
}
