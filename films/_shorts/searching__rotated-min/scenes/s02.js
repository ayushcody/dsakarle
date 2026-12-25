// s02 "Look at the end" (frame 0): the books fold away and the tiles rise in their place, the site's nums row
// (indexes 0..n-1). lo under index 0 (Tara's end), hi under the last (Arjun's end). The rule card shows the Stage's
// rules as they are named: init, compare, go-right, go-left. The counter: the last cell (the yardstick) and candidates.
import { camRig } from "./lib.js";
import { bookShelf } from "./home.js";
import { setup, rig, F, N, win, ramp, clamp, tag, hud, text, E } from "./ss.js";
import { ruleCard, counter } from "./hud.js";
import D from "./data.js";

const RULES = [["nums", "init"], ["compare", "compare"], ["bigger", "go-right"], ["smaller", "go-left"]];
const SC = 2.0, SZ = -1.6;
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W, { cmpFocus: true });
  const sh = bookShelf(W, { n: N, seed: 3 }); sh.group.scale.setScalar(SC);
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 });
  const tRise = c("tiles", 1.5);
  const cam = camRig([
    { t: 0, pos: [0.6, 2.9, 9.2], look: [0.4, 1.7, SZ] },
    { t: 0.2, pos: [0, 4.6, 13.4], look: [0, 0.6, 0.8], d: Math.max(3.5, c("nums", 4) + 0.5) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.1 });
    sh.set({ x: 0, z: SZ, fade: 1 - ramp(t, tRise, 1.0) });
    r.set(t, 0, { rise: ramp(t, tRise + 0.2, 0.9, E.outBack), cast: 1, idxOp: ramp(t, c("nums"), 0.5), ptrOp: ramp(t, c("nums") + 0.3, 0.5) });
    let at = null;
    RULES.forEach(([cue, a]) => { if (t >= c(cue) - 0.1) at = a; });
    if (at) text(rule, ruleCard(P, at));
    hud(rule, 960, 110, at ? win(t, c("nums") - 0.1, 1e9, 0.3) : 0, { ax: -50, scale: 1 + 0.04 * RULES.reduce((m, [q]) => Math.max(m, Math.sin(Math.PI * clamp((t - c(q) + 0.1) / 0.35))), 0) });
    text(cnt, counter(P, [["nums[hi]", String(D.nums[F[0].hi]), P.indigo], [D.gaugeLabel.toLowerCase(), String(F[0].gauge)]]));
    hud(cnt, 1860, 150, 1, { ax: -100 });
  }
  return { W, frame };
}
