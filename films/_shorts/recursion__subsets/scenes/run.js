// run.js: the HUD shared by the 'watch it run' scenes: the rule card (the Stage's anchor for the frame on screen),
// the trace's gauge ('Subsets saved') top right, the fast-forward step counter, and the predict card.
import { tag, hud, text } from "./lib.js";
import { counter, ruleCard, stepPill, mono } from "./cards.js";
import D from "./data.js";

export function hudRun(W) {
  const P = W.P;
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  return (t, f, o = {}) => {
    text(rule, ruleCard(P, D.anchors[f.at], { size: 46, maxW: 1060, code: 36 }));
    hud(rule, 960, 110, o.ruleOp ?? 1, { ax: -50 });
    const all = f.gauge === D.gaugeMax, hot = f.at === "found";
    text(cnt, counter(P, "subsets saved", `${f.gauge} <span style="color:${P.ink3};font-size:52px">/ ${D.gaugeMax}</span>`, { size: 72, color: all || hot ? P.foundInk : P.ink, edge: all || hot ? P.found : P.rule }));
    hud(cnt, 1850, 110, o.cntOp ?? 1, { ax: -100 });
    text(step, stepPill(P, f.i, D.frames.length - 1));
    hud(step, 960, 1010, o.stepOp ?? 0, { ax: -50, ay: -100 });
    if (o.predict) {
      const q = D.predicts.find((p) => p.frame === o.predict.frame);
      // the trace's own question (its last sentence: the path is already on screen) and its three options; then the answer
      const ask = q.prompt.slice(q.prompt.lastIndexOf(". ") + 2), ans = o.predict.answered;
      const opt = (s) => { const right = s === q.answer; return `<span style="display:inline-block;margin:6px 8px 0;padding:6px 20px;border-radius:12px;border:3px solid ${ans && right ? P.found : P.rule};background:${ans && right ? P.found : P.raised};color:${ans && right ? "#fff" : ans ? P.ink3 : P.ink};font-size:38px;font-weight:650">${s}</span>`; };
      const after = D.frames[o.predict.frame + 1].path;
      text(pred, `<div style="background:${P.raised};border:3px solid ${ans ? P.found : P.coral};border-radius:18px;padding:14px 36px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center;white-space:normal;max-width:1040px">
        <div style="font-size:34px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans ? P.foundInk : P.coralInk}">${ans ? "✓ Answer · path " + mono("[" + after.join(", ") + "]", P.foundInk) : "Pause · what happens next?"}</div>
        <div style="font-size:52px;font-weight:650;color:${P.ink};margin-top:4px">${ask}</div><div>${q.options.map(opt).join("")}</div></div>`);
      hud(pred, 960, 110, o.predict.op, { ax: -50 });
    } else hud(pred, 960, 110, 0);
  };
}
