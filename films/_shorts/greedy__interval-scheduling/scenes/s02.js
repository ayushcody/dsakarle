// s02 "Earliest end first" (frame 0): the paper tiles of the Stage's "intervals" row rise in front of the lane; one rules card grows
// as they are named, in the Stage's words (anchors sort, keep, drop); the "last end / removed" card docks.
import { setup, member, box, mono, E, counterHtml, dock, camRig, ramp } from "./tk.js";
import { rig, CAM_RUN } from "./run.js";
import D from "./data.js";

/** One rules card that grows as the rules are named (the Stage's own words): a question, with its Yes / No answers under it. */
function rulesHtml(P, rows) {
  const line = ([k, n, at]) => { const a = D.anchors[at], i = a.search(/^(Yes|No): /) === 0 ? a.indexOf(": ") : -1;
    return k > 0.01 ? `<div style="font-size:44px;font-weight:650;line-height:1.3;color:${P.ink};white-space:nowrap;opacity:${k.toFixed(3)}">${n ? `${mono(n, P.coralInk, 44)}&nbsp; ` : ""}${i > 0 ? `<span style="display:inline-block;width:48px"></span><span style="color:${P.coralInk}">${a.slice(0, i)}:</span>${a.slice(i + 1)}` : a}</div>` : ""; };
  return box(P, `<div style="text-align:left">${rows.map(line).join("")}</div>`, P.coral, "12px 34px");
}
export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx);
  const R = rig(W);
  const tara = member(W, "Tara");
  const rules = dock(W), vars = dock(W);
  const cam = camRig([
    { t: 0, pos: [-4.2, 3.4, 9.6], look: [-3.6, 1.2, -1.6] },
    { t: 0.2, pos: [0.2, 7.6, 16.4], look: [0.2, 2.6, -0.6], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.25);
    R.set(t, 0, { rowOp: ramp(t, 0.6, 0.8) });
    tara.set({ x: -5.4, z: 0.2, face: 1, nameOp: 1 - ramp(t, 1, 0.5) });
    const k = (t0) => ramp(t, t0 - 0.1, 0.45, E.out);
    rules.set(rulesHtml(P, [[k(c("sort", 2)), "1", "sort"], [k(c("keep", 5)), "2", "check"], [k(c("keep", 5) + 0.6), "", "keep"], [k(c("drop", 8)), "", "drop"]]), 960, 130, k(c("sort", 2)), { ay: 0 });
    vars.set(counterHtml(P, "last end", "−∞", { color: P.amberInk ?? P.ink, sub: "removed 0" }), 1880, 300, ramp(t, c("drop", 8) + 0.8, 0.4), { ax: -100, ay: 0 });
    void CAM_RUN;
  }
  return { W, frame };
}
