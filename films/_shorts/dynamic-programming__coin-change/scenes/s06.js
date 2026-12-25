// s06 "Your turn": dusk at the fort gate, the solved row (dp[6] green) and the toll box behind the end card:
// "Step through it yourself" with the Stage track named exactly as on the site (Best of many: coin change).
import { camRig } from "./lib.js";
import { setup, fort, cast, lantern } from "./fort.js";
import { row, BOX, E, ramp, lerp } from "./run.js";
import { endCard } from "./hudkit.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, brow, back, DUR, mood } = setup(ctx, { backZ: -18 });
  const F = fort(W);
  const R = row(W);
  const { ta, ar } = cast(W); ar.set({ fade: 0 }); lantern(ta, true);
  const end = endCard(W, D.label);
  const cam = camRig([{ t: 0, pos: [8.6, 3.4, 9.4], look: [3.2, 1.2, 0] }, { t: 0.2, pos: [5.0, 4.2, 14.0], look: [1.6, 1.4, 0], d: 4 }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    mood({ sun: 0.5, dusk: lerp(0.45, 1, dusk), aperture: 0.0007, bloom: 0.5 });
    back.set(t, { glow: 0.6 * dusk, cloudFade: 0.7 });
    F.set(t, { stairs: false, towerFade: 0, torches: lerp(0.3, 1, dusk) });
    R.set(t, D.frames.length - 1, 1, { coinOp: 0 });
    ta.set({ x: BOX[0] + 1.0, y: 0, z: 1.5, scale: 1.5, face: 1, refDist: 10, nameOp: 0 });
    end(t);
  }
  return { W, frame };
}
