// s06 "Your turn": dusk over the row (frame 14, the best window green with its trees) behind the end card:
// "Step through it yourself" with the Stage track named exactly as on the site (D.label).
import { camRig, tree } from "./lib.js";
import { setup, valley, rig, F, LAST, X } from "./sw.js";
import { endCard, ramp, lerp, E } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow } = setup(ctx);
  const v = valley(W), r = rig(W);
  const end = endCard(W, D.label);
  const gw = F[LAST].win, xc = (X(gw[0]) + X(gw[1])) / 2;
  const trees = [0, 1, 2].map(() => tree(W, { s: 1.15, color: "#4E9A7E" }));
  const cam = camRig([
    { t: 0, pos: [xc + 0.6, 2.9, 12.0], look: [xc, 1.3, -0.4] },
    { t: 0.2, pos: [0, 5.4, 16.0], look: [0, 1.6, 0], d: 3.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    W.mood({ sun: lerp(0.5, 1, dusk), storm: 0.2 * dusk, aperture: 0.0005, bloom: 0.5 }); v.set(t);
    r.set(t, LAST, { wave: 4, winH: 3.1, pills: 0, taraAt: { x: X(gw[0]) - 1.35, z: -1.2 }, arjunAt: { x: X(gw[1]) + 1.35, z: -1.2 } });
    trees.forEach((tr, j) => tr.set({ x: X(gw[0] + j), z: -0.9, scale: 1, fade: 1 }));
    end(t);
  }
  return { W, frame };
}
