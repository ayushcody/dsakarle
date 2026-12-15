// run.js: the HUD of the 'watch it run' scenes (approved short layout): the rule card top centre (the Stage's anchor for
// the frame on screen), the counter top right ('nodes', the trace's vars.nodes), and bottom centre either the word strip
// (the word being inserted, its letters walked so far teal, the letter being checked coral) or the fast-forward step
// counter. The predict card takes the rule card's place.
import { tag, hud, text } from "./lib.js";
import { counter, stepPill, predictCard, mono, line1 } from "./cards.js";
import D from "./data.js";

const LAST = D.frames.length - 1;
export function ruleHtml(P, s, col) {
  return `<div style="background:${P.raised};border:3px solid ${col ?? P.coral};border-radius:18px;padding:14px 38px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:center;font-size:52px;font-weight:650;color:${P.ink}">${s}</div>`;
}
export function hudRun(W) {
  const P = W.P;
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), low = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  return (t, Fr, f, o = {}) => {
    const col = { create: P.amber, check: P.coral, step: P.teal, mark: P.amber, start: P.indigo, done: P.found }[Fr.at] ?? P.coral;
    text(rule, ruleHtml(P, D.anchors[Fr.at], col));
    hud(rule, 960, 110, o.ruleOp ?? 1, { ax: -50 });
    const fin = Fr.at === "done", hot = Fr.at === "create";
    text(cnt, counter(P, "nodes", String(Fr.vars.nodes), { size: 80, color: fin ? P.foundInk : hot ? P.amberInk : P.ink, edge: fin ? P.found : hot ? P.amber : P.rule }));
    hud(cnt, 1850, 110, o.cntOp ?? 1, { ax: -100, scale: o.cntScale ?? 1 });
    if (o.step) text(low, stepPill(P, f, LAST));
    else {
      const w = Fr.vars.word || "", typed = Fr.vars.typed || "";
      const chips = [...w].map((ch, i) => {
        const done = i < typed.length, next = i === typed.length && Fr.at === "check";
        const bg = done ? P.teal : next ? P.coral : P.sunken, fg = done || next ? "#fff" : P.ink;
        return `<span style="display:inline-block;min-width:1.1em;text-align:center;font-family:'JetBrains Mono',monospace;font-size:64px;font-weight:700;padding:0 14px;margin:0 5px;border-radius:12px;background:${bg};color:${fg};border:3px solid ${done ? P.teal : next ? P.coral : P.rule}">${ch}</span>`;
      }).join("");
      text(low, line1(P, `<span style="font-size:44px;color:${P.ink3};font-weight:650;vertical-align:middle;margin-right:14px">insert</span>${chips}`, { size: 48 }));
    }
    hud(low, 960, 1010, o.lowOp ?? 0, { ax: -50, ay: -100 });
    if (o.predict) {
      const q = D.predict;
      const why = q.why.split(", so")[0].replace("The earlier word ", "") + ".";
      text(pred, predictCard(P, q.prompt.replace(/'(\w)'/g, (_, c) => mono(c, P.coralInk)), `${q.answer} · <span style="color:${P.foundInk}">${why}</span>`, o.predict.answered, 1300));
      hud(pred, 960, 110, o.predict.op, { ax: -50 });
    } else hud(pred, 960, 110, 0);
  };
}
