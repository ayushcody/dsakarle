// run.js: the Insert short's running picture (s02-s06): the garden as the site's node tiles at a fractional trace frame;
// the new node (coral) rides beside curr while it floats; Arjun walks as curr, Tara as parent; the vars card (the
// trace's val, curr and parent).
import { doors, member, card2, mono, frameAt } from "./bk.js";
import D from "./data.js";

export const NEW = D.layout.find((n) => D.frames[0].floating.includes(n.id)).id;
export function run(W) {
  const P = W.P, R = doors(W), arjun = member(W, "Arjun", "curr"), tara = member(W, "Tara", "parent"), card = card2(W);
  /** where the floating node rides: beside curr, or beside the empty spot curr fell onto */
  const floatAt = (F) => {
    const at = F.curr ? R.spot(F.curr) : F.parent ? R.slot(F.parent, F.vars.val > F.vars.parent ? "right" : "left") : R.spot(D.layout.find((n) => n.p === null).id);
    return [at[0] + 0.95, at[1] - 1.3];
  };
  return {
    R, arjun, tara, floatAt,
    set(t, fp, s = {}) {
      const Fr = R.set(t, fp, { cast: { arjun, tara }, floatAt, lift: (id) => (D.frames[Math.round(fp)].floating.includes(id) ? 0.7 : 0), roleOf: (F, id) => (F.floating.includes(id) ? "new" : ({ compare: "cmp", visited: "visited", discarded: "gone", found: "found", changed: "new" })[F.marks[id]] ?? "live"), ...s });
      const F = frameAt(fp), v = F.vars, sh = (x) => (x === null || x === undefined ? "null" : String(x));
      const row = (k, col, val) => `<div style="display:flex;justify-content:space-between;gap:28px;align-items:baseline">${mono(k, col, 42, 650)}${mono(val, val === "null" ? P.ink3 : P.ink, 60)}</div>`;
      card.set(row("val", P.coralInk, sh(v.val)) + row("curr", P.indigo, sh(v.curr)) + row("parent", P.teal, sh(v.parent)), 1860, 470, s.cardOp ?? 1, { ax: -100, pad: "14px 30px" });
      return Fr;
    },
  };
}
