// run.js: the HUD shared by the 'watch it run' scenes: the rule card (the Stage's anchor for the frame on screen) top
// centre, one counter top right (the trace's gauge 'Letters matched', or the words found), the query's letters bottom
// centre (matched ones teal), and the predict card in the rule card's place.
import { tag, hud, text } from "./lib.js";
import { counter, ruleCard, predictCard, line1, mono } from "./cards.js";
import { chipL } from "./world.js";
import D from "./data.js";

export function hudRun(W) {
  const P = W.P;
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), q = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  return (t, f, o = {}) => {
    text(rule, ruleCard(P, D.anchors[f.at], { size: 48, code: 44, maxW: 900 }));
    hud(rule, 960, 110, o.ruleOp ?? 1, { ax: -50 });
    if (o.found) {
      const ws = f.vars.words;
      text(cnt, counter(P, "words found", ws.length ? ws.join(" ") : "&nbsp;", { size: 72, color: P.foundInk, edge: ws.length ? P.found : P.rule }));
    } else {
      const full = f.matched === D.gaugeMax;
      text(cnt, counter(P, "letters<br>matched", `${f.matched} <span style="color:${P.ink3};font-size:52px">/ ${D.gaugeMax}</span>`, { size: 72, color: full ? P.teal : P.ink, edge: full ? P.teal : P.rule }));
    }
    hud(cnt, 1850, 110, o.cntOp ?? 1, { ax: -100 });
    const m = f.vars.matched.length;
    text(q, line1(P, `<span style="font-size:44px;color:${P.ink2}">query</span>&nbsp; ${[...D.query].map((ch, i) => chipL(P, ch, i < m ? P.teal : null)).join("")}`, { size: 48 }));
    hud(q, 960, 1010, o.qOp ?? 0, { ax: -50, ay: -100 });
    if (o.predict) {
      const p = D.predicts.find((x) => x.frame === o.predict.frame);
      text(pred, predictCard(P, p.prompt, `${p.answer} · <span style="color:${P.foundInk}">${p.why.split(", so")[0]}</span>`, o.predict.answered, 1100));
      hud(pred, 960, 110, o.predict.op, { ax: -50 });
    } else hud(pred, 960, 110, 0);
  };
}
