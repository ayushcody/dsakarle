// pp.js: the Push & pop short's stage: the stack picture in front of the canteen (slot 0 at the bottom, the waiting value
// beside it on the right), Tara beside the pile, and the HUD it shares across scenes: the rule card (the Stage's words for
// the frame's step), the counter card (the trace's vars: items, top item, last pop / peek) and the reads so far.
import { stackRig, member, F, counterCard, ruleCard, line1, mono, tag, hud, text } from "./stk.js";
import D from "./data.js";

export const SX = 0, SZ = 4.4;
export const rigOf = (W) => stackRig(W, { x: SX, z: SZ, cap: 4, w: 2.0, h: 0.62, gap: 0.08, size: 80, side: 1 });
export const taraOf = (W) => member(W, "Tara", "");
export const TARA = { x: SX - 2.35, z: SZ + 0.2 };
export const BASE = { pos: [1.5, 3.4, 14.0], look: [1.2, 1.45, SZ] };
const dash = "–";
/** The reads so far at frame f: every pop and peek, and the underflow's nothing (the trace's last var). */
export const readsAt = (f) => F.slice(1, f.i + 1).filter((g) => ["pop", "peek", "underflow"].includes(g.at)).map((g) => (g.vars.last === null ? "nothing" : String(g.vars.last)));
export function hudOf(W) {
  const P = W.P, rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), reads = tag(W, "", { size: 40 });
  return {
    rule: (f, op) => { text(rule, ruleCard(P, f.at)); hud(rule, 960, 120, op, { ax: -50 }); },
    counter: (f, op, o = {}) => {
      const v = f.vars, L = D.varLabels;
      text(cnt, counterCard(P, [[L.size, String(v.size), P.ink], [L.top, v.top === null ? dash : String(v.top), P.coralInk], [L.last, v.last === null ? dash : String(v.last), P.foundInk]], { minW: 300 }));
      hud(cnt, 1840, 150, op, { ax: -100, scale: o.scale ?? 1 });
    },
    reads: (f, op, o = {}) => {
      const r = readsAt(f);
      text(reads, line1(P, `<span style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3};margin-right:20px">reads</span>${r.map((v) => mono(v, v === "nothing" ? P.error : P.ink)).join(`<span style="color:${P.ink3}">, </span>`)}`, { size: 60, weight: 700, edge: o.edge ?? P.rule }));
      hud(reads, 960, 1000, r.length ? op : 0, { ax: -50, ay: -100, scale: o.scale ?? 1 });
    },
  };
}
