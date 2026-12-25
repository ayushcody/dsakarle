// s03 "The first dive" (frames 0-10), full pace: nothing visited (0); 0 gets #1 (1); 1 is new: dfs(1) (2); 1 gets #2 (3);
// 0 is visited: skip (4); 3 is new (5); #3 (6); 1: skip (7); 2 is new (8); #4 (9); 0 is visited: skip (10).
// Rule card in the Stage's words (top), visit order (the trace's vars.order, top right).
import { setup, ruleHtml, counterHtml, dock, camRig, fposAt, cueKeys, win } from "./tk.js";
import { rig, CAM_RUN } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx, { seed: 36, laneZ: 6.6 });
  const R = rig(W);
  const rule = dock(W), cnt = dock(W);
  const cam = camRig([
    { t: 0, pos: [0.2, 10.4, 12.0], look: [0.2, 0.2, -2.0] },
    { t: 0.2, pos: [-0.8, 10.0, 12.2], look: [-0.8, 0.2, -0.5], d: c("f6", 9) },
    { t: c("f6", 9), pos: [0.0, 10.4, 12.6], look: [0.0, 0.2, -0.4], d: 5 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.82, { bloom: 0.5 });
    const fp = fposAt(t, cueKeys(c, 0, 10));
    const { Fr } = R.set(t, fp, {});
    rule.set(ruleHtml(P, Fr.at), 960, 130, win(t, 0.2, 1e9, 0.3), { ay: 0 });
    const ord = Fr.vars.order ? Fr.vars.order.replace(/, /g, " ") : "–";
    cnt.set(counterHtml(P, "visit order", ord, { size: 64 }), 1880, 280, win(t, 0.3, 1e9, 0.3), { ax: -100, ay: 0 });
    void D;
  }
  return { W, frame };
}
