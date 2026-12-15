// s06 "Your turn": dusk over the row (frame 39, the longest window a b c green), seen from the crane coming down, behind
// the end card: "Step through it yourself" with the Stage track named exactly as on the site (D.label).
import { camRig } from "./lib.js";
import { setup, valley, rig, F, LAST, X } from "./sw.js";
import { endCard, ramp, lerp, E } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow } = setup(ctx);
  const v = valley(W), r = rig(W);
  const end = endCard(W, D.label);
  const gw = F[LAST].win, xc = (X(gw[0]) + X(gw[1])) / 2;
  const cam = camRig([
    { t: 0, pos: [xc + 1.6, 10.4, 9.0], look: [xc + 2.6, 0.3, -0.2] },
    { t: 0.2, pos: [0, 6.0, 15.5], look: [0, 1.4, 0], d: 4.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    W.mood({ sun: lerp(0.5, 1, dusk), storm: 0.2 * dusk, aperture: 0.0005, bloom: 0.5 }); v.set(t);
    r.set(t, LAST, { wave: 3, green: true, pills: 0 });
    end(t);
  }
  return { W, frame };
}
