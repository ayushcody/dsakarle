// run.js: the HUD shared by the 'watch it run' scenes: the rule card (the Stage's anchor for the frame on screen, top
// centre), the trace's gauge ('Calls made', plain recursion: 15) top right, and the predict card in the rule card's place.
import { tag, hud, text } from "./lib.js";
import { counter, ruleCard, predictCard, mono } from "./cards.js";
import D from "./data.js";

export function hudRun(W) {
  const P = W.P;
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  return (t, f, o = {}) => {
    const hit = f.at === "hit";
    text(rule, ruleCard(P, D.anchors[f.at], { size: 46, maxW: 1100, color: hit ? P.found : P.coral, ink: hit ? P.foundInk : P.coralInk }));
    hud(rule, 960, 110, o.ruleOp ?? 1, { ax: -50 });
    const done = f.i === D.frames.length - 1;
    text(cnt, counter(P, "calls made", `${f.calls_made}`, { size: 80, color: done ? P.foundInk : P.ink, edge: done ? P.found : P.rule,
      extra: `<div style="font-size:36px;font-weight:600;color:${P.ink3}">plain recursion: ${mono(String(D.plainCalls), P.error)}</div>` }));
    hud(cnt, 1860, 110, o.cntOp ?? 1, { ax: -100 });
    if (o.predict) {
      const q = D.predicts.find((p) => p.frame === o.predict.frame);
      text(pred, predictCard(P, q.prompt, `${q.answer} · ${mono(q.why.split(", so")[0] + ".", P.foundInk)}`, o.predict.answered, 1080));
      hud(pred, 900, 110, o.predict.op, { ax: -50 });
    } else hud(pred, 960, 110, 0);
  };
}
