// s06 "Your turn": dusk over the paved valley, the five taken roads paved green, the rest gone to grass, behind the
// end card: "Step through it yourself", Stage · Kruskal: cheapest edges, no cycles.
import { setup, endCard, camRig, ramp, E, lerp, D, LAST, ek } from "./gk.js";
import { pic } from "./kr.js";

export default function create(ctx) {
  const { W, P, DUR, brow, bd } = setup(ctx, { seed: 51 });
  const X = pic(W), end = endCard(W);
  const paved = Object.fromEntries(D.edges.map(ek).filter((k) => LAST.er[k] === "found").map((k) => [k, 1]));
  const cam = camRig([{ t: 0, pos: [0, 9.2, 16.0], look: [0, 0.4, -0.4] }, { t: 0.2, pos: [-0.3, 9.6, 16.8], look: [0, 0.4, -0.4], d: 6 }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const k = ramp(t, 0, 3, E.inOutSine);
    W.mood({ sun: lerp(0.95, 1.0, k), aperture: 0.0004, bloom: 0.6 }); bd.set(t, { cloudFade: 0.7 });
    X.set(t, D.frames.length - 1, { houses: 1, glow: lerp(0.6, 0.9, k), weightOp: 0, paved,
      edge: (e) => D.edges.forEach((g) => { if (!paved[ek(g)]) e[ek(g)] = { fade: 0.15 }; }) });
    end(t);
    void P;
  }
  return { W, frame };
}
