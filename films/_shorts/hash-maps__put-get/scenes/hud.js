// hud.js: the Put & get short's HUD: rule card top centre (the Stage's anchor for the frame on screen), 'entries stored'
// top right, the op line bottom centre: the preset's op and its hash, key % 5 = bucket (and what get returned).
import { tag, hud, text } from "./lib.js";
import { counter, ruleCard, line1, mono } from "./cards.js";
import D from "./data.js";

export function hudRun(W) {
  const P = W.P;
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), opl = tag(W, "", { size: 40 });
  return (t, f, o = {}) => {
    const bad = f.at === "missing", good = f.at === "found";
    text(rule, ruleCard(P, D.anchors[f.at], { size: 48, color: bad ? P.error : good ? P.found : P.coral, ink: bad ? P.error : good ? P.foundInk : P.coralInk }));
    hud(rule, 960, 110, o.ruleOp ?? 1, { ax: -50 });
    text(cnt, counter(P, "entries stored", String(f.vars.size), { size: 80 }));
    hud(cnt, 1850, 420, o.cntOp ?? 1, { ax: -100, ay: -50 });
    const op = f.op >= 0 ? D.ops[f.op] : null;
    if (op) {
      const h = f.hashing ?? { key: op.key, bucket: f.vars.bucket };
      const got = good ? ` <span style="color:${P.ink3}">→</span> ${mono(f.vars.result, P.foundInk)}` : bad ? ` <span style="color:${P.ink3}">→</span> <span style="color:${P.error}">nothing</span>` : "";
      text(opl, line1(P, `${mono(op.op, P.ink3)} ${mono(op.key)}${op.value ? `${mono(",", P.ink3)} ${mono(op.value)}` : ""} <span style="color:${P.ink3}">·</span> ${mono(`${h.key} % ${D.NB} =`)} ${mono(h.bucket, P.coralInk)}${got}`, { size: 56 }));
    }
    hud(opl, 960, 1010, op ? (o.opOp ?? 1) : 0, { ax: -50, ay: -100 });
  };
}
