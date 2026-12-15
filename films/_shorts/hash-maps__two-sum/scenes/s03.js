// s03 "Walk" (frames 1-6): Arjun at 8: need 1 (1), not seen (2), 8:0 stored (3); at 3: need 6 (4), not seen (5), 3:1 stored (6).
import { camRig } from "./lib.js";
import { setup, rig, track, hudRun } from "./ts.js";
import { win } from "./cards.js";

export default function create(ctx) {
  const { W, DUR, brow, field, bd, c } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const tr = track([[0, 0], ...[1, 2, 3, 4, 5, 6].map((n) => [c(`f${n}`), n])]);
  const cam = camRig([
    { t: 0, pos: [-1.8, 3.2, 18.2], look: [-1.8, 2.3, 0.3] },
    { t: 0.3, pos: [-1.9, 3.1, 17.8], look: [-1.9, 2.3, 0.3], d: Math.max(3, c("f6", 10) - 0.5) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.14, aperture: 0.0005, bloom: 0.4 }); bd.set(t, { cloudFade: 0.75 }); field.set({ dim: 0.35 });
    const s = tr(t);
    r.set(t, s);
    h(t, s.f, { ruleOp: win(t, c("f1") - 0.3, 1e9, 0.3), botOp: win(t, c("f1"), 1e9, 0.3) });
  }
  return { W, frame };
}
