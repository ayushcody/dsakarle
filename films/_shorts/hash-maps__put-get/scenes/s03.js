// s03 "Put" (frames 1-4): put 12 a: the key card drops into the machine, 12 % 5 = 2, the beam lands on bucket 2 (frame 1),
// 12:a slides onto it (frame 2); put 8 b: bucket 3 (frame 3), 8:b (frame 4).
import { camRig } from "./lib.js";
import { setup, rig, track } from "./hm.js";
import { hudRun } from "./hud.js";
import { win } from "./cards.js";

export default function create(ctx) {
  const { W, DUR, brow, field, bd, c } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const tr = track([[0, 0], [c("f1"), 1], [c("f2"), 2], [c("f3"), 3], [c("f4"), 4]]);
  const cam = camRig([
    { t: 0, pos: [0.8, 3.4, 18.4], look: [0.8, 2.6, 0] },
    { t: 0.3, pos: [0.4, 3.3, 17.6], look: [0.4, 2.6, 0], d: Math.max(3, c("f3", 8) - 0.5) },
    { t: c("f3", 8) - 0.2, pos: [1.0, 3.4, 18.0], look: [1.0, 2.6, 0], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.12, aperture: 0.0005, bloom: 0.4 }); bd.set(t, { cloudFade: 0.75 }); field.set({ dim: 0.35 });
    const s = tr(t);
    r.set(t, s);
    h(t, s.f, { ruleOp: win(t, c("f1") - 0.3, 1e9, 0.3), opOp: win(t, c("f1"), 1e9, 0.3) });
  }
  return { W, frame };
}
