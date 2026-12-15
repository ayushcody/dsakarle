// s06 "Your turn": dusk in the valley, the trace's route roads green, every village lit with its final cost badge,
// behind the end card: "Step through it yourself", Stage · Dijkstra: cheapest route first.
import { setup, endCard, camRig, ramp, E, lerp, D, LAST, ek } from "./gk.js";
import { pic } from "./dj.js";

export default function create(ctx) {
  const { W, P, DUR, brow, bd } = setup(ctx, { seed: 31 });
  const X = pic(W), end = endCard(W);
  const cam = camRig([{ t: 0, pos: [0, 9.2, 16.4], look: [0, 0.4, -0.6] }, { t: 0.2, pos: [-0.3, 9.6, 17.2], look: [0, 0.4, -0.6], d: 6 }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const k = ramp(t, 0, 3, E.inOutSine);
    W.mood({ sun: lerp(0.95, 1.0, k), aperture: 0.0004, bloom: 0.6 }); bd.set(t, { cloudFade: 0.7 });
    X.set(t, D.frames.length - 1, { houses: 1, glow: lerp(0.6, 0.9, k), badgeOp: 0, weightOp: 0,
      edge: (e) => D.edges.forEach((g) => { if (LAST.er[ek(g)] !== "found") e[ek(g)] = { fade: 0.2 }; }) });
    end(t);
    void P;
  }
  return { W, frame };
}
