// s06 "Your turn": dusk in the courtyard, the stones still carrying their numbers, behind the end
// card: "Step through it yourself" with the Stage track named exactly as on the site (Two dimensions: grid paths).
import { camRig } from "./lib.js";
import { setup, cast, lantern, ctX, ctZ } from "./fort.js";
import { grid, E, ramp, lerp } from "./run.js";
import { endCard } from "./hudkit.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, brow, back, DUR, mood } = setup(ctx);
  const G = grid(W);
  const { ta, ar } = cast(W); lantern(ta, true); lantern(ar, true);
  const end = endCard(W, D.label);
  const cam = camRig([{ t: 0, pos: [1.2, 10.4, 9.4], look: [1.0, 0, -0.4] }, { t: 0.2, pos: [0.6, 11.4, 11.0], look: [0.6, 0, -0.6], d: 4 }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    mood({ sun: 0.55, dusk: lerp(0.4, 1, dusk), aperture: 0.0008, bloom: 0.5 });
    back.set(t, { glow: 0.6 * dusk, cloudFade: 0.6 });
    G.set(t, D.frames.length - 1, 1, { refDist: 10.5, wave: () => 1 });
    ar.set({ x: ctX(3) + 1.25, y: 0, z: ctZ(2) + 0.1, scale: 1.45, face: 1, refDist: 10, nameOp: 0 });
    ta.set({ x: ctX(3) + 2.05, y: 0, z: ctZ(2) - 0.95, scale: 1.45, face: -1, refDist: 10, nameOp: 0 });
    end(t);
  }
  return { W, frame };
}
