// s03 "Watch it run" (the first frames at full pace): each frame from its f<N> cue. The rule card names the step in
// the Stage's words; the counter (top right) counts from the trace. Same file in the three simple-sort shorts.
import { camRig } from "./lib.js";
import { setup, rig, fposAt, keysFor, varsCard, counterRows, ruleCard, RULEX, F, X, win, tag, hud, text } from "./srt.js";
import D from "./data.js";

const [A, B] = { "bubble-sort": [1, 9], "selection-sort": [1, 7], "insertion-sort": [1, 9] }[D.algo];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0, 4.2, 11.5], look: [0, 1.4, 0] },
    { t: 0.2, pos: [-0.2, 4.0, 11.0], look: [-0.2, 1.4, 0], d: c("f" + Math.round((A + B) / 2), 8) },
    { t: c("f" + Math.round((A + B) / 2), 8) + 0.2, pos: [0, 4.1, 11.3], look: [0, 1.4, 0], d: 6 },
  ]);
  const K = keysFor(c, A, B);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    const fp = fposAt(t, K, 0.7);
    r.set(t, fp);
    const f = F[Math.min(B, Math.round(fp))];
    text(rule, ruleCard(P, f.at));
    hud(rule, RULEX, 120, win(t, 0.1, 1e9, 0.3), { ax: -50 });
    text(vars, varsCard(P, counterRows(P, f)));
    hud(vars, 1860, 100, 1, { ax: -100 });
    void X;
  }
  return { W, frame };
}
