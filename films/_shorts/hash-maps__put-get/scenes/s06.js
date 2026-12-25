// s06 "Your turn": dusk in the library, the final table (frame 18) on the bucket bookcase behind the end card:
// "Step through it yourself" with the Stage track named exactly as on the site (Put & get).
import { camRig } from "./lib.js";
import { setup, rig, track, LAST } from "./hm.js";
import { endCard, ramp, lerp, E } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, field, bd } = setup(ctx);
  const r = rig(W), tr = track([[0, LAST]]);
  const end = endCard(W, D.label);
  const cam = camRig([
    { t: 0, pos: [4.6, 3.4, 11.8], look: [-0.6, 2.9, 0] },
    { t: 0.2, pos: [-0.4, 4.2, 19.5], look: [-0.4, 3.0, 0], d: 3.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    W.mood({ sun: lerp(0.4, 1, dusk), storm: 0.25 * dusk, aperture: 0.0006, bloom: 0.5 }); bd.set(t, { cloudFade: 0.75 }); field.set({ dim: 0.5 });
    r.set(t, tr(t), { marks: [], beam: 0, dispOp: 0, nameOp: 0 });
    end(t);
  }
  return { W, frame };
}
