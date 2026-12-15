// s06 "Your turn": dusk over the row (frame 28, the shortest window green, the record staircase above it) behind the end
// card: "Step through it yourself" with the Stage track named exactly as on the site (D.label).
import { camRig, frame as wframe } from "./lib.js";
import { setup, valley, rig, F, LAST, X } from "./sw.js";
import { glassK } from "./rail.js";
import { endCard, ramp, lerp, E } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow } = setup(ctx);
  const v = valley(W), r = rig(W);
  const end = endCard(W, D.label);
  const ghosts = D.records.slice(0, -1).map((fi) => ({ w: F[fi].win, fr: wframe(W, { color: P.coral }) }));
  const cam = camRig([
    { t: 0, pos: [4.0, 3.5, 12.2], look: [0.2, 1.6, 0] },
    { t: 0.2, pos: [0, 5.0, 15.5], look: [0, 1.7, 0], d: 3.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    W.mood({ sun: lerp(0.5, 1, dusk), storm: 0.2 * dusk, aperture: 0.0005, bloom: 0.5 }); v.set(t);
    r.set(t, LAST, { wave: 3, pills: 0 });
    ghosts.forEach((g, j) => g.fr.set({ x0: X(g.w[0]) - 0.72, x1: X(g.w[1]) + 0.72, y: 1.25 * (ghosts.length - j), h: 1.0, z: 0, d: 1.3, fade: 0.75, glass: glassK(W, 0.04) }));
    end(t);
  }
  return { W, frame };
}
