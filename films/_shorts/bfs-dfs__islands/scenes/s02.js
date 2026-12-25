// s02 "Scan, then fill" (frame 0): the water and land fold into the Stage's grid (1 land, 0 water) as the camera rises;
// the stack's place appears at the right; three rules land as named, in the Stage's words (anchors scan, island, push).
import { setup, member, chips, counterHtml, dock, camRig, ramp, lerp, E } from "./tk.js";
import { rig, field, CAM_RUN, TX, TZ } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx, { seed: 44, laneZ: 6.6 });
  const fl = field(W), R = rig(W);
  const tara = member(W, "Tara");
  const ch = chips(W, 3), cnt = dock(W);
  const cam = camRig([
    { t: 0, pos: [-4.6, 3.6, 7.4], look: [-3.4, 0.6, -0.6] },
    { t: 0.2, pos: [0.4, 11.2, 11.8], look: [0.4, -0.3, -4.0], d: 3.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.35);
    const m = ramp(t, c("stage", 0.6), 1.2, E.inOut);
    fl.set(t, { fade: 1 - m });
    R.set(t, 0, { fade: m, stackOp: m });
    tara.set({ x: lerp(TX + 1.4, TX, m), z: lerp(TZ + 0.8, TZ, m), face: 1, nameOp: 1 - m });
    ch(t, [[c("scan", 3), "scan"], [c("island", 5), "island"], [c("push", 8), "push"]], { x: 1010, y: 128, dy: 90 });
    cnt.set(counterHtml(P, "islands", "0"), 1880, 280, ramp(t, c("island", 5) + 0.6, 0.4), { ax: -100, ay: 0 });
    void D; void CAM_RUN;
  }
  return { W, frame };
}
