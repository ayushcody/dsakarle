// s03 "Round one" (frames 1-3), full pace: mid on index 3 (1); mid and the last cell ring coral, 7 > 2 (2); the drop is
// right of mid: the left part sinks, lo = mid + 1 = 4, candidates 7 -> 3 (3).
import { camRig } from "./lib.js";
import { setup, rig, fposAt, F, win, ramp, clamp, tag, hud, text } from "./ss.js";
import { ruleCard, counter, codeLine } from "./hud.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W, { cmpFocus: true });
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), code = tag(W, "", { size: 40 });
  const K = [[0, 0], ...[1, 2, 3].map((n) => [c("f" + n), n])];
  const cam = camRig([
    { t: 0, pos: [0, 4.6, 13.4], look: [0, 0.6, 0.8] },
    { t: 0.2, pos: [0.5, 4.4, 12.8], look: [0.4, 0.6, 0.8], d: c("f3", 10) },
    { t: c("f3", 10), pos: [1.4, 4.4, 12.8], look: [1.4, 0.6, 0.8], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.12 });
    const fp = fposAt(t, K, 0.7);
    r.set(t, fp, { nameOp: 1 - ramp(t, c("f1"), 0.5) });
    const k = Math.min(3, Math.round(fp)), f = F[k];
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 110, 1, { ax: -50 });
    text(cnt, counter(P, [["nums[hi]", String(D.nums[f.vars.hi]), P.indigo], [D.gaugeLabel.toLowerCase(), String(f.gauge)]]));
    hud(cnt, 1860, 150, 1, { ax: -100, scale: 1 + 0.06 * Math.sin(Math.PI * clamp((t - c("f3") - 0.3) / 0.4)) });
    text(code, codeLine(P, f));
    hud(code, 960, 950, win(t, c("f1") - 0.1, 1e9, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
