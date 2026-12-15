// s06 "Your turn": dusk on the fort, the stairs lit found-green with their numbers, behind the end card:
// "Step through it yourself" with the Stage track named exactly as on the site (One dimension: stairs).
import { camRig } from "./lib.js";
import { setup, cast, lantern, onStair } from "./fort.js";
import { row, E, ramp, lerp } from "./run.js";
import { endCard } from "./hudkit.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, brow, back, DUR, mood } = setup(ctx);
  const R = row(W);
  const { ta, ar } = cast(W); ar.set({ fade: 0 }); lantern(ta, true);
  const end = endCard(W, D.label);
  const cam = camRig([{ t: 0, pos: [3.4, 5.8, 12.4], look: [3.6, 4.0, 0] }, { t: 0.2, pos: [1.2, 5.2, 16.5], look: [1.0, 3.0, 0], d: 4 }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    mood({ sun: 0.5, dusk: lerp(0.4, 1, dusk), aperture: 0.0007, bloom: 0.5 });
    back.set(t, { glow: 0.6 * dusk, cloudFade: 0.6 });
    R.set(t, D.frames.length - 1, 1, { flat: 0, idxOp: 0, dpOp: 0, refDist: 12.5, wave: D.n });
    const s = onStair(D.n);
    ta.set({ x: s.x, y: s.y, z: 0.1, scale: 1.4, face: -1, refDist: 12, nameOp: 0 });
    end(t);
    void P;
  }
  return { W, frame };
}
