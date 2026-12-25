// s06 "Your turn": dusk in the valley, every signpost filled with its list from the trace, lanterns lit, behind the end
// card: "Step through it yourself" with the Stage track named exactly as on the site (Build the lists).
import { setup, endCard, camRig, ramp, E, lerp, D, LAST } from "./gk.js";
import { pic, signposts, MID } from "./adj.js";

export default function create(ctx) {
  const { W, DUR, brow, bd } = setup(ctx, { seed: 12 });
  const X = pic(W), S = signposts(W), end = endCard(W);
  const cam = camRig([{ t: 0, pos: [MID[0], 7.4, 14.2], look: [MID[0], 0.8, -0.6] }, { t: 0.2, pos: [MID[0] - 0.3, 7.9, 15.0], look: [MID[0], 0.8, -0.6], d: 6 }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const k = ramp(t, 0, 3, E.inOutSine);
    W.mood({ sun: lerp(0.95, 1.0, k), aperture: 0.0004, bloom: 0.6 }); bd.set(t, { cloudFade: 0.7 });
    X.set(t, D.frames.length - 1, { world: 1, houses: 1, glow: lerp(0.6, 0.9, k), listOp: 0 });
    S.forEach((s, j) => s.set({ fade: 1, labelOp: 0, label: `→ ${LAST.lists[D.nodes[j].i].join(" ")}` }));
    end(t);
  }
  return { W, frame };
}
