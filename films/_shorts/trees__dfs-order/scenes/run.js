// run.js: the Depth-first short's running picture, shared by s03-s06: the lantern tree at a fractional trace frame,
// the call stack as sticky notes (from the trace's "stack"), the output row (the trace's "out"), written lanterns lit.
import { rig, notes, cells, mono, card2, clamp, ramp, E, frameAt, N } from "./tk.js";
import D from "./data.js";

export const written = (F, i) => (F.vars.out.includes(D.layout[i].v) ? 1 : 0);
/** [node, side] of a null child being checked on this frame (the trace's "left is null" / "right is null"). */
export const nullHot = (F) => { if (F.at !== "base" || !F.ann.length) return null; const a = F.ann[F.ann.length - 1]; return [a.i, a.text.startsWith("left") ? "left" : "right"]; };
/** a right leaf with a left sibling beside it: curr goes on its right, off the sibling's number */
export const crowded = (i) => D.layout[i].side === "right" && !D.layout.some((n) => n.parent === i) && D.layout.some((n) => n.parent === D.layout[i].parent && n.side === "left");
export function run(W) {
  const P = W.P, r = rig(W), st = notes(W, 4), out = card2(W);
  return {
    r,
    set(t, fp, s = {}) {
      const Fr = r.set(t, fp, { nullOp: 1, lit: written, nullHot, ptrRight: crowded, ...s });
      const F = frameAt(fp), k = Math.floor(fp + 1e-6), u = clamp(fp - k), prev = D.frames[Math.max(0, Math.round(fp) - 1)];
      const items = F.vars.stack === "empty" ? [] : F.vars.stack.split(" > ").map((v) => `dfs(${v})`);
      const pushed = prev && F.vars.depth > prev.vars.depth;
      st.set(t, { items, x: 4.2, y: 0.3, z: 0.8, refDist: 13, fade: s.stackOp ?? 1, hot: F.at !== "done",
        k: (i) => (pushed && i === items.length - 1 ? clamp((fp - Math.round(fp) + 0.5) * 2) : 1),
        capText: items.length ? `call stack · ${items.length} deep` : "call stack · empty" });
      const done = s.green > 0.5, o = F.vars.out;
      out.set(`<div style="display:flex;align-items:center;gap:18px">${mono("out", P.ink3, 44, 650)}${cells(P, o, D.result.length, { px: 64, w: 88,
        bg: (i) => (done ? P.found : i === o.length - 1 && F.at === "visit" ? P.amber : P.sunken), color: (i) => (done ? "#fff" : P.ink) })}</div>`,
        960, 985, s.outOp ?? 1, { pad: "10px 24px", edge: done ? P.found : P.rule });
      void u; void N; void E; void ramp;
      return F;
    },
  };
}
