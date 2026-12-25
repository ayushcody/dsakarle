// s06 "Your turn": dusk on the signpost trail, the C, A, R lanterns and the car and card posts still lit (frame 10),
// behind the end card: "Step through it yourself" with the Stage track named exactly as on the site (Autocomplete).
import { camRig } from "./lib.js";
import { setup, world, rig, E, ramp } from "./ac.js";
import { endCard } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow } = setup(ctx);
  const wd = world(W, { seed: 21 }), r = rig(W, wd.T), end = endCard(W, D.label);
  const cam = camRig([
    { t: 0, pos: [-8.0, 5.4, 11.6], look: [-0.8, 0.5, -0.2] },
    { t: 0.2, pos: [-6.0, 7.0, 14.0], look: [-0.8, 0.4, -0.6], d: 3.4 },
  ]);
  const on = new Set([...D.path, ...D.below]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOut);
    wd.set(t, { mood: 0.72 + 0.12 * dusk, board: 0, fire: 0.6 });
    r.set(t, D.frames.length - 1, { mode: 0, ptrOp: 0, nameOp: 0,
      role: (id) => (D.below.includes(id) ? "found" : on.has(id) ? "path" : "dim"),
      edge: (id) => (id === "t-card" ? "found" : D.path.includes(id) ? "path" : "live"),
      lit: (id) => (on.has(id) ? 1 : 0), text: () => null, arjun: 1, arjunX: -3.2, arjunZ: -2.2 });
    end(t);
  }
  return { W, frame };
}
