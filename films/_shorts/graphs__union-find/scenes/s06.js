// s06 "Your turn": dusk in the valley, one green group, every village pointing home to 0, behind the end card:
// "Step through it yourself", Stage · Union-Find: who is connected?
import { setup, endCard, camRig, ramp, E, lerp, D } from "./gk.js";
import { pic } from "./uf.js";

export default function create(ctx) {
  const { W, P, DUR, brow, bd } = setup(ctx, { seed: 41 });
  const X = pic(W), end = endCard(W);
  const cam = camRig([{ t: 0, pos: [0, 9.2, 14.8], look: [0, 0.4, 0.2] }, { t: 0.2, pos: [-0.3, 9.6, 15.6], look: [0, 0.4, 0.2], d: 6 }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const k = ramp(t, 0, 3, E.inOutSine);
    W.mood({ sun: lerp(0.95, 1.0, k), aperture: 0.0004, bloom: 0.6 }); bd.set(t, { cloudFade: 0.7 });
    X.set(t, D.frames.length - 1, { houses: 1, glow: lerp(0.6, 0.9, k), marks: 0, node: () => ({ tint: P.found, tintK: 0.6 }), arrow: () => ({ color: P.found, glow: 0.3 }) });
    end(t);
  }
  return { W, frame };
}
