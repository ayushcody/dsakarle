// s03 "Stretch the reach" (frames 0-4), full pace: start on index 0, reach 0 (0); 0 ≤ 0 (1); 0 + 3 = 3, the window
// stretches to 3 (2); Arjun hops to index 1, 1 ≤ 3 (3); 1 + 2 = 3, no better (4). Rule card, reach card (the trace's vars).
import { setup, ruleHtml, counterHtml, dock, camRig, fposAt, cueKeys, win, bump } from "./tk.js";
import { rig, CAM_RUN } from "./run.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx);
  const R = rig(W);
  const rule = dock(W), vars = dock(W);
  const cam = camRig([
    { t: 0, pos: [0.0, 5.0, 14.6], look: [0.0, 2.0, -0.6] },
    { t: 0.2, ...CAM_RUN, d: 4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.6);
    const fp = fposAt(t, cueKeys(c, 0, 4), 0.6);
    const F = R.set(t, fp, {});
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, 0.2, 1e9, 0.3), { ay: 0 });
    vars.set(counterHtml(P, "reach", String(F.vars.reach), { color: P.amberInk, sub: `i = ${F.vars.i}` }), 1880, 300, 1, { ax: -100, ay: 0, scale: 1 + 0.1 * bump(t, c("f2"), 0.5) });
  }
  return { W, frame };
}
