// s03 "Island A" (frames 0-8), full pace: the scan lands on (0,0), land, no label (1); new island: count 1, A, pushed (2);
// pop (0,0) (3); label (0,1) and (1,0) A and push both (4); pop (1,0), the newest (5); label (1,1) (6); pop (1,1) (7),
// pop (0,1) (8): the stack is empty. Rule card in the Stage's words, islands counter (the trace's vars.count).
import { setup, member, ruleHtml, counterHtml, dock, camRig, fposAt, cueKeys, win, clamp, bump } from "./tk.js";
import { rig, CAM_RUN, TX, TZ } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx, { seed: 44, laneZ: 6.6 });
  const R = rig(W);
  const tara = member(W, "Tara");
  const rule = dock(W), cnt = dock(W);
  const cam = camRig([
    { t: 0, pos: [0.4, 11.2, 11.8], look: [0.4, -0.3, -4.0] },
    { t: 0.2, pos: [-1.2, 9.8, 10.4], look: [-1.2, -0.3, -2.8], d: c("f5", 8) },
    { t: c("f5", 8), ...CAM_RUN, d: 4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.4);
    const fp = fposAt(t, cueKeys(c, 0, 8));
    const F = R.set(t, fp, {});
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, 0.2, 1e9, 0.3), { ay: 0 });
    cnt.set(counterHtml(P, "islands", String(F.vars.count), { color: F.vars.count ? P.foundInk : P.ink }), 1880, 280, 1, { ax: -100, ay: 0, scale: 1 + 0.1 * bump(t, c("f2"), 0.5) });
    tara.set({ x: TX, z: TZ, face: 1, nameOp: 0 });
    void D; void clamp;
  }
  return { W, frame };
}
