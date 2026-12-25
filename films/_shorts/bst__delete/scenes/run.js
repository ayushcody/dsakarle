// run.js: the Delete short's running picture (s02-s06): the garden as the site's node tiles at a fractional trace frame;
// Arjun walks as curr, Tara as parent, a coral "succ" pill over the successor (the trace's pointers); the vars card (the
// trace's key, curr, parent and succ).
import { doors, member, card2, mono, pill, pin, frameAt, clamp } from "./bk.js";
import D from "./data.js";

export function run(W) {
  const P = W.P, R = doors(W), arjun = member(W, "Arjun", "curr"), tara = member(W, "Tara", "parent"), card = card2(W);
  const succ = pill(W, `<span style="font-family:'JetBrains Mono',monospace">succ</span>`, { size: 44, weight: 700, color: "#fff", style: `background:${P.coral};border:3px solid ${P.coral}` });
  return {
    R, arjun, tara,
    set(t, fp, s = {}) {
      const Fr = R.set(t, fp, { cast: { arjun, tara }, ...s });
      const F = frameAt(fp), v = F.vars, sh = (x) => (x === null || x === undefined ? "null" : String(x));
      if (F.succ && (s.ptrs ?? 1) > 0) { const [x, z] = R.spot(F.succ); pin(W, succ, [x + 1.05, 0.5, z - 0.2], s.ptrs ?? 1, { refDist: 14, ax: 0 }); } else pin(W, succ, [0, 0, 0], 0);
      const row = (k, col, val) => `<div style="display:flex;justify-content:space-between;gap:28px;align-items:baseline">${mono(k, col, 42, 650)}${mono(val, val === "null" ? P.ink3 : P.ink, 60)}</div>`;
      card.set(row("key", P.coralInk, sh(v.key)) + row("curr", P.indigo, sh(v.curr)) + row("parent", P.teal, sh(v.parent)) + ("succ" in v ? row("succ", P.coralInk, sh(v.succ)) : ""), 1860, 470, s.cardOp ?? 1, { ax: -100, pad: "14px 30px" });
      void clamp;
      return Fr;
    },
  };
}
