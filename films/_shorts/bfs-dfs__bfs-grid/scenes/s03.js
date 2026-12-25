// s03 "The first ring" (frames 0-8), full pace: S stamped 0 and queued (0); S pops (1); right (0,1) is new: 1, queued (2);
// down (1,0): 1, queued (3); (0,1) pops (4); (0,2) gets 2 (5); below is a wall: skip (6); S already stamped: skip (7);
// (1,0) pops (8). Rule card in the Stage's words (top), cells reached (the trace's gauge, top right).
import { setup, member, ruleHtml, counterHtml, dock, camRig, fposAt, cueKeys, win, ramp, talk } from "./tk.js";
import { rig, CAM_RUN } from "./run.js";
import { TX, TZ } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx, { seed: 33 });
  const R = rig(W);
  const tara = member(W, "Tara");
  const rule = dock(W), cnt = dock(W);
  const cam = camRig([
    { t: 0, ...CAM_RUN },
    { t: 0.2, pos: [-0.4, 11.0, 10.2], look: [-0.4, -0.4, -2.9], d: c("f4", 8) },
    { t: c("f4", 8), pos: [0.2, 11.4, 10.6], look: [0.2, -0.4, -2.9], d: 4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.5);
    const fp = fposAt(t, cueKeys(c, 0, 8));
    const F = R.set(t, fp, {});
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, 0.2, 1e9, 0.3), { ay: 0 });
    cnt.set(counterHtml(P, D.gaugeLabel, `${F.gauge}`, {}), 1880, 330, win(t, 0.3, 1e9, 0.3), { ax: -100, ay: 0 });
    tara.set({ x: TX, z: TZ, face: 1, nameOp: 0, hop: talk(t, -1, -1) });
    void ramp;
  }
  return { W, frame };
}
