// s06 "Your turn": the road in late morning, the two rows (frame 12, prefix full) and the cast behind the end card:
// "Step through it yourself" with the Stage track named exactly as on the site (Range sum queries).
import { camRig } from "./lib.js";
import { setup, rig, track, X, RUN, lerp, E, ramp } from "./rs.js";
import { endCard } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, world } = setup(ctx);
  const r = rig(W), tr = track([[0, 12]]);
  const end = endCard(W, D.label);
  const cam = camRig([
    { t: 0, ...RUN },
    { t: 0.2, pos: [X - 1.2, 5.0, 16.5], look: [X - 0.8, 1.2, 0.6], d: 3.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const k = ramp(t, 0, 3, E.inOutSine);
    W.mood({ sun: lerp(0.35, 0.8, k), aperture: 0.0012, bloom: 0.45 }); world(t, { glow: 0.3 * k });
    r.set(t, tr(t), { refDist: 15, noPtr: true, names: 0, fade: 1 - ramp(t, 0.1, 0.8), win: { fade: 0 }, numRole: () => null, preRole: () => null });
    end(t);
  }
  return { W, frame };
}
