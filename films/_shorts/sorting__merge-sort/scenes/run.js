// run.js: the HUD shared by the 'watch it run' scenes: the rule card (the Stage's anchor for the frame on screen),
// the 'merges done' counter top right, the fast-forward step counter bottom centre, and the predict card.
import { tag, hud, text } from "./lib.js";
import { counter, ruleCard, stepPill, predictCard, mono } from "./cards.js";
import D from "./data.js";

export function hudRun(W) {
  const P = W.P;
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  return (t, f, o = {}) => {
    text(rule, ruleCard(P, D.anchors[f.at], { size: 48 }));
    hud(rule, 960, 120, o.ruleOp ?? 1, { ax: -50 });
    const fin = f.runs === D.runsTotal;
    text(cnt, counter(P, "merges done", `${f.runs} <span style="color:${P.ink3};font-size:52px">/ ${D.runsTotal}</span>`, { size: 72, color: fin ? P.foundInk : P.ink, edge: fin ? P.found : P.rule }));
    hud(cnt, 1850, 120, o.cntOp ?? 1, { ax: -100 });
    text(step, stepPill(P, f.i, D.frames.length - 1));
    hud(step, 960, 1010, o.stepOp ?? 0, { ax: -50, ay: -100 });
    if (o.predict) {
      const q = D.predicts.find((p) => p.frame === o.predict.frame);
      text(pred, predictCard(P, q.prompt, `${q.answer} · ${mono(q.why.split(". ")[0] + ".", P.foundInk)}`, o.predict.answered));
      hud(pred, 960, 120, o.predict.op, { ax: -50 });
    } else hud(pred, 960, 120, 0);
  };
}
