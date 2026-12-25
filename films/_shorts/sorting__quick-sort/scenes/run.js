// run.js: the HUD shared by the 'watch it run' scenes: the rule card (the Stage's anchor for the frame on screen),
// the trace's gauge ('Numbers in their final place') top right, the fast-forward step counter, and the predict card.
import { tag, hud, text } from "./lib.js";
import { counter, ruleCard, stepPill, predictCard, mono } from "./cards.js";
import D from "./data.js";

export function hudRun(W) {
  const P = W.P;
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  return (t, f, o = {}) => {
    text(rule, ruleCard(P, D.anchors[f.at], { size: 46, maxW: 1060 }));
    hud(rule, 960, 120, o.ruleOp ?? 1, { ax: -50 });
    const fin = f.placed === D.gaugeMax, hot = f.at === "place";
    text(cnt, counter(P, "in final place", `${f.placed} <span style="color:${P.ink3};font-size:52px">/ ${D.gaugeMax}</span>`, { size: 72, color: fin || hot ? P.foundInk : P.ink, edge: fin || hot ? P.found : P.rule }));
    hud(cnt, 1850, 120, o.cntOp ?? 1, { ax: -100 });
    text(step, stepPill(P, f.i, D.frames.length - 1));
    hud(step, 960, 1010, o.stepOp ?? 0, { ax: -50, ay: -100 });
    if (o.predict) {
      const q = D.predicts.find((p) => p.frame === o.predict.frame);
      text(pred, predictCard(P, q.prompt, `${q.answer} · ${mono(q.why.split(", so")[0] + ".", P.foundInk)}`, o.predict.answered, 1000));
      hud(pred, 960, 120, o.predict.op, { ax: -50 });
    } else hud(pred, 960, 120, 0);
  };
}
