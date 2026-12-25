// s01 "Six spots" (frame 0): the sushi stall's six-spot belt at the fair, as a ring; the teal front flag on slot 0 and the
// indigo back flag on slot 5. On "join at the back" a plate drops in by the back flag; on "leaves from the front" one lifts
// off by the front flag (blank plates: the world, not the trace). Tara asks why anyone would slide plates (s01b).
import { tile, tag, hud, camRig } from "./lib.js";
import { setup, rig } from "./cq.js";
import { line1, mono, speakHop, ramp, win, E } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, bd, fr, c } = setup(ctx);
  const r = rig(W);
  const pa = tile(W, "", { w: 1.06, h: 0.42, d: 1.06 }), pb = tile(W, "", { w: 1.06, h: 0.42, d: 1.06 });
  const fifo = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [4.6, 7.6, 14.6], look: [0, 0.4, 2.2] },
    { t: 0.2, pos: [2.6, 8.4, 14.4], look: [0, 0.2, 2.2], d: c("front", 6) },
    { t: c("tara", 9) - 0.4, pos: [-1.6, 9.6, 14.4], look: [-0.6, 0.0, 2.4], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.15, aperture: 0.0007, bloom: 0.45 }); bd.set(t, { glow: 0 }); fr.set(t, { glow: 0.1 });
    r.set(t, 0, { curl: 1, notes: 0, flags: ramp(t, 0.3, 0.6, E.outBack), idxOp: 0.9,
      taraAt: { x: -5.0, z: 4.6, face: 1, hop: speakHop(t, c("tara")), nameOp: 1 }, arjunAt: { x: 5.0, z: 4.6, face: -1, nameOp: 1 } });
    const B = r.B, q5 = B.pos(5, 1), q0 = B.pos(0, 1);
    const kb = ramp(t, c("back") - 0.2, 0.6, E.out), kf = ramp(t, c("front") - 0.1, 0.9, E.in);
    pb.set({ x: q5.x, y: 0.16 + (1 - kb) * 1.8, z: q5.z, fade: kb * win(t, 0, c("tara") + 0.2, 0.3), tint: P.amber, tintK: 0.35, refDist: 13 });
    pa.set({ x: q0.x, y: 0.16 + kf * 1.6, z: q0.z, fade: (1 - kf) * (t < c("front") + 1 ? 1 : 0), tint: P.amber, tintK: 0.35, refDist: 13 });
    hud(fifo, 960, 900, win(t, c("fifo") - 0.1, c("tara") - 0.2, 0.35), { ax: -50, ay: -50 });
    fifo.innerHTML = line1(P, `first in, first out · ${mono(String(D.K))} spots`, { size: 52, edge: P.coral });
  }
  return { W, frame };
}
