// run.js: the HUD shared by the 'watch it run' scenes: the rule card (the Stage's anchor for the frame on screen),
// the trace's gauge ('Heap size') top right, the fast-forward step counter, and the predict card.
import { tag, hud, text } from "./lib.js";
import { counter, ruleCard, stepPill, predictCard, mono } from "./cards.js";
import D from "./data.js";

export function hudRun(W) {
  const P = W.P;
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  return (t, f, o = {}) => {
    text(rule, ruleCard(P, D.anchors[f.at], { size: 46, maxW: 1500 }));
    hud(rule, 960, 110, o.ruleOp ?? 1, { ax: -50 });
    const size = o.size ?? f.size, hot = size < D.gaugeMax;
    text(cnt, counter(P, "heap size", `${size}`, { size: 80, color: P.ink, edge: hot ? P.coral : P.rule }));
    hud(cnt, 1850, 110, o.cntOp ?? 1, { ax: -100, scale: o.cntScale ?? 1 });
    text(step, stepPill(P, f.i, D.frames.length - 1));
    hud(step, 960, 1062, o.stepOp ?? 0, { ax: -50, ay: -100 });
    if (o.predict) {
      const q = D.predicts.find((p) => p.frame === o.predict.frame), g = D.frames[o.predict.frame];
      const ch = g.cells[g.vars.child], me = g.cells[g.vars.i];
      text(pred, predictCard(P, q.prompt.replace(" What happens next?", " Swap, or stop?"), `${q.answer} · ${mono(`${ch} &lt; ${me}`, P.foundInk)}`, o.predict.answered, 1240));
      hud(pred, 960, 110, o.predict.op, { ax: -50 });
    } else hud(pred, 960, 110, 0);
  };
}
