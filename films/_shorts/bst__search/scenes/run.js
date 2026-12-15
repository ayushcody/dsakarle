// run.js: the Search short's running picture (s02-s06): the door garden as the site's node tiles at a fractional trace
// frame, Arjun walking as curr, and the key card (the trace's key, curr and its gauge, "nodes still possible").
import { doors, member, card2, mono, cap, frameAt, clamp } from "./bk.js";
import D from "./data.js";

export function run(W) {
  const P = W.P, R = doors(W), arjun = member(W, "Arjun", "curr"), card = card2(W);
  return {
    R, arjun,
    set(t, fp, s = {}) {
      const Fr = R.set(t, fp, { cast: { arjun }, ...s });
      const F = frameAt(fp), g = F.gauge;
      card.set(`<div style="display:flex;justify-content:space-between;gap:28px;align-items:baseline">${mono("key", P.coralInk, 44, 650)}${mono(String(F.vars.key), P.ink, 64)}</div>` +
        `<div style="display:flex;justify-content:space-between;gap:28px;align-items:baseline">${mono("curr", P.indigo, 44, 650)}${mono(String(F.vars.curr), P.ink, 64)}</div>` +
        `<div style="margin-top:8px;border-top:2px solid ${P.rule};padding-top:8px">${cap(D.gaugeLabel, P.ink3, 26)}${mono(String(g), g === 1 ? P.foundInk : P.ink, 80)}</div>`,
        1860, 470, s.cardOp ?? 1, { ax: -100, pad: "14px 30px", edge: g === 1 ? P.found : P.rule });
      void clamp;
      return Fr;
    },
  };
}
