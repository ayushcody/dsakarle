// s01 "Count the islands" (frame 0): after the rains the paddy field in the trace's shape floods as we watch, paddy by
// paddy; earth-brown land blocks (the 1s of the preset) poke out of the water. Tara at the edge; "how many islands?".
import { setup, member, talk, dock, lineHtml, mono, camRig, win, ramp, E } from "./tk.js";
import { field, TX, TZ } from "./run.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx, { seed: 44, laneZ: 6.6 });
  const fl = field(W);
  const tara = member(W, "Tara");
  const q = dock(W);
  const cam = camRig([
    { t: 0, pos: [-3.4, 4.0, 9.0], look: [-1.4, 0.3, -1.6] },
    { t: 0.1, pos: [-1.6, 6.4, 11.2], look: [-0.8, 0.2, -1.4], d: c("tara", 7) },
    { t: c("tara", 7) - 0.2, pos: [-4.6, 3.6, 7.4], look: [-3.4, 0.6, -0.6], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.3);
    fl.set(t, { flood: 0.1 });
    tara.set({ x: TX + 2.6, z: TZ - 0.2, face: 1, hop: talk(t, c("tara"), c("tara") + 1.6), nameOp: ramp(t, 0.5, 0.4) });
    q.set(lineHtml(P, `how many ${mono("islands", P.coralInk, 56)}?`, P.coral), 960, 150, win(t, c("count", 4), 1e9, 0.35), { ay: 0 });
    void E;
  }
  return { W, frame };
}
