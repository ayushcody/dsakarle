// run.js: one 'watch it run' scene body shared by s03, s04 and s05: rule card (the Stage's anchor for the frame on screen),
// the maxima-so-far counter top right, the step counter bottom centre while fast-forwarding.
import { tag, hud, text } from "./lib.js";
import { LAST } from "./wm.js";
import { counter, ruleCard, stepPill, mono, win, clamp } from "./cards.js";
import D from "./data.js";

export function hudRun(W) {
  const P = W.P;
  const rule = tag(W, "", { size: 40 }), outC = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 });
  return (t, f, o = {}) => {
    text(rule, ruleCard(P, D.anchors[f.at], { size: 48 }));
    hud(rule, 960, 110, o.ruleOp ?? 1, { ax: -50 });
    const cells = D.result.map((v, i) => `<span style="display:inline-block;min-width:58px;text-align:center;color:${i < f.out.length ? (o.allGreen || i === f.out.length - 1 && f.at === "record" ? P.foundInk : P.ink) : P.ink3};opacity:${i < f.out.length ? 1 : 0.35}">${i < f.out.length ? v : "·"}</span>`).join("");
    text(outC, counter(P, "maxima so far", cells, { size: 66, edge: f.at === "record" || o.allGreen ? P.found : P.rule }));
    hud(outC, 1850, 420, o.outOp ?? 1, { ax: -100, ay: -50 });
    text(step, stepPill(P, f.i, LAST));
    hud(step, 960, 1010, o.stepOp ?? 0, { ax: -50, ay: -100 });
  };
}
export { mono, win, clamp };
