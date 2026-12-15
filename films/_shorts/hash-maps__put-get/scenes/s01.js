// s01 "Five shelves" (frame 0): morning in the village library; the camera drifts down the aisle to one bookcase with five
// shelves and the brass machine beside it; Tara at the machine. Tara asks (s01b).
import { tag, hud, text, camRig } from "./lib.js";
import { setup, rig, track, BX, MX } from "./hm.js";
import { line1, mono, speakHop, ramp, win, E } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, field, bd, c } = setup(ctx);
  const r = rig(W), tr = track([[0, 0]]);
  const q = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [4.0, 5.6, 19.5], look: [-0.6, 2.0, -2.0] },
    { t: 0.2, pos: [1.0, 3.8, 17.0], look: [-0.6, 2.5, 0], d: c("put", 5) },
    { t: c("tara", 8) - 0.4, pos: [-3.0, 3.0, 13.0], look: [-3.0, 2.2, 0.5], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.1, aperture: 0.0006, bloom: 0.42 }); bd.set(t, { cloudFade: 0.75 }); field.set({ dim: 0.2 });
    r.set(t, tr(t), { idxOp: 0, taraHop: speakHop(t, c("tara")), nameOp: 1 });
    text(q, line1(P, `${mono(String(D.NB), P.coralInk)} shelves · put it away, get it back`, { size: 52, edge: P.coral }));
    hud(q, 960, 110, win(t, c("five") - 0.1, 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
