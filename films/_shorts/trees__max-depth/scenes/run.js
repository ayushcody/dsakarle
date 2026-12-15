// run.js: the Maximum-depth short's running picture (s02-s06): the lantern tree at a fractional trace frame, answered
// lanterns lit with their "depth N" tag (the trace's annotations), the null side being checked as a hot stub reading
// "null: 0", the call stack as sticky notes (curr and its ancestors: the calls still open), and the sides card (the
// trace's left / right / returns).
import { rig, notes, card2, mono, cap, clamp, frameAt, text } from "./tk.js";
import D from "./data.js";

const L = D.layout;
export const answered = (F, i) => (F.ann.some((a) => a.i === i && a.text.startsWith("depth")) ? 1 : 0);
/** [node, side] of the null side checked on this frame: the left first (its answer not in yet), then the right. */
export const nullHot = (F) => (F.at !== "base" ? null : [F.curr, F.vars.left == null ? "left" : "right"]);
export const leaf = (i) => !L.some((n) => n.parent === i);
export const chain = (F) => { const out = []; for (let i = F.curr; i !== null && i !== undefined; i = L[i].parent) out.unshift(i); return out; };
export function run(W) {
  const P = W.P, r = rig(W), st = notes(W, 4), sides = card2(W);
  r.T.stubs.forEach((s) => text(s.lab, D.anchors.base.includes("None") ? "None: 0" : "null: 0"));
  return {
    r,
    set(t, fp, s = {}) {
      const Fr = r.set(t, fp, { nullOp: 0.9, lit: answered, nullHot, ann: (x) => x.startsWith("depth"), annBelow: leaf, ptrRight: (i) => leaf(i) && L[i].side === "right", ...s });
      const F = frameAt(fp), open = F.at === "done" ? [] : chain(F);
      const items = open.map((i) => `depth(${L[i].v})`);
      st.set(t, { items, x: 5.25, y: 0.3, z: 0.8, refDist: 13, fade: s.stackOp ?? 1, hot: F.at !== "done",
        capText: items.length ? `call stack · ${items.length} deep` : "call stack · empty" });
      const v = F.vars, sh = (x) => (x == null ? "–" : String(x));
      const cell = (label, val, hot) => `<span style="display:inline-flex;align-items:baseline;gap:10px;margin:0 16px">${cap(label, P.ink3, 30)}${mono(val, hot ? P.coralInk : P.ink, 60)}</span>`;
      sides.set(`<div style="white-space:nowrap">${mono(`depth(${L[F.curr]?.v ?? ""})`, P.ink2, 44, 650)}${cell("left", sh(v.left), F.at === "base" && v.left == null)}${cell("right", sh(v.right), F.at === "base" && v.left != null)}<span style="color:${P.ink3};font-size:44px">→</span>${cell("returns", F.at === "combine" || F.at === "done" ? sh(v.ret) : "?", F.at === "combine")}</div>`,
        960, 985, (s.sidesOp ?? 1), { pad: "10px 24px", edge: F.at === "combine" ? P.amber : P.rule });
      void clamp;
      return F;
    },
  };
}
