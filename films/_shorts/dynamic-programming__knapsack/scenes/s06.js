// s06 "Your turn": dusk in the store room, the solved shelf and Tara with her full satchel behind the end card:
// "Step through it yourself" with the Stage track named exactly as on the site (0/1 knapsack: take it or leave it).
import { camRig } from "./lib.js";
import { setup, fort, cast, lantern, satchel } from "./fort.js";
import { shelf, crates, E, ramp, lerp } from "./run.js";
import { endCard } from "./hudkit.js";
import { CR, TARA5 as TARA, ARJ5 as ARJ } from "./s01.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, brow, back, DUR, mood } = setup(ctx, { backZ: -18 });
  const F = fort(W);
  const S = shelf(W), K = crates(W), bag = satchel(W);
  const { ta, ar } = cast(W); lantern(ta, true); lantern(ar, true);
  const end = endCard(W, D.label);
  const cam = camRig([{ t: 0, pos: [3.0, 3.9, 15.4], look: [2.8, 3.15, 0.6] }, { t: 0.2, pos: [2.0, 3.8, 16.0], look: [1.8, 2.4, 0.6], d: 4 }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    mood({ sun: 0.45, dusk: lerp(0.45, 1, dusk), aperture: 0.0007, bloom: 0.5 });
    back.set(t, { glow: 0.6 * dusk, cloudFade: 0.7 });
    F.set(t, { stairs: false, towerFade: 0, torches: lerp(0.4, 1, dusk) });
    S.set(t, D.frames.length - 1, 1, { found: D.path.map(([i, w, took]) => [i - 1, took ? w - D.wt[i - 1] : w]), refDist: 11, capOp: 0 });
    D.wt.forEach((_, k) => K.set(k, { x: CR[k][0], z: CR[k][1], fade: D.take.includes(k) ? 0 : 1, labelOp: 0 }));
    ta.set({ x: TARA[0], y: 0, z: TARA[1], scale: 1.5, face: 1, refDist: 10, nameOp: 0 });
    bag.set({ x: TARA[0] + 0.32, y: 0.45, z: TARA[1] + 0.2, scale: 1.7 });
    ar.set({ x: ARJ[0], y: 0, z: ARJ[1], scale: 1.5, face: -1, refDist: 10, nameOp: 0 });
    end(t);
  }
  return { W, frame };
}
