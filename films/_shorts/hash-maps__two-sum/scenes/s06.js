// s06 "Your turn": dusk in the library, the final frame (16) behind the end card: "Step through it yourself" with the
// Stage track named exactly as on the site (Two Sum).
import { camRig } from "./lib.js";
import { setup, rig, track, LAST } from "./ts.js";
import { endCard, ramp, lerp, E } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, field, bd } = setup(ctx);
  const r = rig(W), tr = track([[0, LAST]]);
  const end = endCard(W, D.label);
  const cam = camRig([
    { t: 0, pos: [-1.8, 3.2, 18.2], look: [-1.8, 2.3, 0.3] },
    { t: 0.2, pos: [-1.8, 3.9, 20.2], look: [-1.8, 2.6, 0.3], d: 3.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    W.mood({ sun: lerp(0.4, 1, dusk), storm: 0.25 * dusk, aperture: 0.0006, bloom: 0.5 }); bd.set(t, { cloudFade: 0.75 }); field.set({ dim: 0.5 });
    r.set(t, tr(t), { arjunName: 0, taraName: 0 });
    end(t);
  }
  return { W, frame };
}
