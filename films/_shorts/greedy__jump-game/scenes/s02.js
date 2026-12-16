// s02 "Keep one number" (frame 0): the index pills land under the stones and the Stage's amber reach window sits on
// index 0; one rules card grows as they are named, in the Stage's words (anchors check, extend, stuck); the reach card docks.
import { setup, box, mono, E, counterHtml, dock, camRig, ramp } from "./tk.js";
import { rig, CAM_RUN, JX, TOP } from "./run.js";
import D from "./data.js";

/** One rules card that grows as the rules are named (the Stage's own words): a question, with its Yes / No answers under it. */
function rulesHtml(P, rows) {
  const line = ([k, n, at]) => { const a = D.anchors[at], i = a.search(/^(Yes|No): /) === 0 ? a.indexOf(": ") : -1;
    return k > 0.01 ? `<div style="font-size:44px;font-weight:650;line-height:1.3;color:${P.ink};white-space:nowrap;opacity:${k.toFixed(3)}">${n ? `${mono(n, P.coralInk, 44)}&nbsp; ` : ""}${i > 0 ? `<span style="display:inline-block;width:0px"></span><span style="color:${P.coralInk}">${a.slice(0, i)}:</span>${a.slice(i + 1)}` : a}</div>` : ""; };
  return box(P, `<div style="text-align:left">${rows.map(line).join("")}</div>`, P.coral, "12px 34px");
}
export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx);
  const R = rig(W);
  const rules = dock(W), vars = dock(W);
  const cam = camRig([
    { t: 0, pos: [-9.8, 3.0, 8.4], look: [-4.6, 1.0, -0.4] },
    { t: 0.2, pos: [0.0, 5.0, 14.6], look: [0.0, 2.0, -0.6], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.58);
    R.set(t, 0, { winOp: ramp(t, c("reach", 1), 0.5), idxOp: ramp(t, 0.6, 0.5), arjun: { x: JX(0) + (JX(0) - 1.5 - JX(0)) * (1 - ramp(t, 0.6, 0.9)), y: TOP * ramp(t, 0.6, 0.9) + 0.9 * Math.sin(Math.PI * ramp(t, 0.6, 0.9)), nameOp: 1 - ramp(t, 0.3, 0.4) } });
    const k = (t0) => ramp(t, t0 - 0.1, 0.45, E.out);
    rules.set(rulesHtml(P, [[k(c("check", 4)), "", "check"], [k(c("extend", 6)), "", "extend"], [k(c("stuck", 9)), "", "stuck"]]), 960, 130, k(c("check", 4)), { ay: 0 });
    vars.set(counterHtml(P, "reach", "0", { color: P.amberInk }), 1880, 300, ramp(t, c("reach", 1) + 0.4, 0.4), { ax: -100, ay: 0 });
    void CAM_RUN;
  }
  return { W, frame };
}
