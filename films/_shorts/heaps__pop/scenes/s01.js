// s01 "Who goes in next?" (frame 0): evening at the clinic; the doctor's door lamp lights ('now calling'); the trace's
// seven cards (2 4 3 6 5 9 7) drop onto the cork board as the heap tree, one by one; Tara asks (s01b) while the 2 lifts.
import { camRig } from "./lib.js";
import { setup, world, rig, bp, bl, E, ramp, clamp } from "./pop.js";
import { speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c, bd } = setup(ctx);
  const set = world(W, bd);
  const r = rig(W);
  const cam = camRig([
    { t: 0, pos: bp(1.2, 1.2), look: bl(1.2) },
    { t: 0.1, pos: bp(0, 0.8), look: bl(0) , d: c("tara", 8) },
  ]);
  const n = D.frames[0].cells.length;
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.5, door: ramp(t, 0.1, 0.6), sign: ramp(t, 0.3, 0.5) });
    const show = [...Array(n)].map((_, i) => clamp(ramp(t, 0.1 + i * 0.22, 0.4, E.outBack)));
    const lift = { 0: 0.35 * ramp(t, c("tara", 1e9), 0.5, E.outBack) };
    for (let i = 0; i < n; i++) lift[i] = (lift[i] ?? 0) + 1.2 * (1 - E.out(clamp((t - 0.1 - i * 0.22) / 0.45)));
    r.set(t, 0, { arr: 0, show, lift, ptrOp: 0, taraHop: speakHop(t, c("tara", 1e9)), arjunOp: 0, tint: t > c("tara", 1e9) ? { 0: W.P.coral } : {} });
  }
  return { W, frame };
}
