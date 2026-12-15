// s03 "First look" (frames 1-4), full pace: mid lands on index 4 (1); the compare rings coral, 16 < 23 (2); the left
// half sinks grey and lo jumps to mid + 1 = 5, candidates 9 -> 4 (3); the new mid lands on index 6 (4). The rule card
// follows the trace's step (anchors); the bottom line is the step's code, built from the frame's vars.
import { camRig } from "./lib.js";
import { setup, rig, fposAt, F, ruleCard, counter, codeLine, win, ramp, clamp, tag, hud, text } from "./bs.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), code = tag(W, "", { size: 40 });
  const K = [[0, 0], ...[1, 2, 3, 4].map((n) => [c("f" + n), n])];
  const cam = camRig([
    { t: 0, pos: [0.2, 6.2, 16.0], look: [0.2, 0.3, 2.6] },
    { t: 0.2, pos: [0.6, 5.8, 15.0], look: [0.4, 0.3, 2.6], d: c("f3", 8) },
    { t: c("f3", 8), pos: [1.4, 5.6, 14.6], look: [1.2, 0.3, 2.6], d: 4.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, 0.4, { top: `FIND ${D.target}`, big: "" });
    const fp = fposAt(t, K, 0.7);
    r.set(t, fp, { nameOp: 1 - ramp(t, c("f1"), 0.5) });
    const k = Math.min(4, Math.round(fp)), f = F[k];
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 110, 1, { ax: -50 });
    text(cnt, counter(P, [["target", String(D.target), P.coralInk], [D.gaugeLabel.toLowerCase(), String(f.gauge)]]));
    hud(cnt, 1860, 150, 1, { ax: -100, scale: 1 + 0.06 * Math.sin(Math.PI * clamp((t - c("f3") - 0.3) / 0.4)) });
    text(code, codeLine(P, f));
    hud(code, 960, 950, win(t, c("f1") - 0.1, 1e9, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
