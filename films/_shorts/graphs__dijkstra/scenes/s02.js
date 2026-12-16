// s02 "Settle the closest" (frame 0): the houses sink away: nodes, edges and lengths; the distance badges from frame 0
// (0 at the source, ∞ elsewhere) on "infinity"; the dist row docks top right, beside
// the rules card (it moves to the bottom in s03); the Stage's five rules land as named.
import { setup, member, camRig, ramp, E, D, dock, cardHtml, cap, mono, clamp } from "./gk.js";
import { pic, POS, CAM_RULES, ROW_RULES } from "./dj.js";

const RULES = [["init", "init"], ["pick", "pick"], ["settle", "settle"], ["relax", "relax"], ["update", "update"]];
export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 31 });
  const X = pic(W), tara = member(W, "Tara"), rules = dock(W);
  const [sx, sz] = POS[D.input.src];
  const cam = camRig([
    { t: 0, pos: [sx + 1.6, 7.0, sz + 10.4], look: [sx + 2.0, 0.4, sz - 0.8] },
    { t: 0.2, ...CAM_RULES, d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.6, aperture: 0.0003, bloom: 0.45 }); bd.set(t, { cloudFade: 0.7 });
    const m = ramp(t, c("stage"), 1.0, E.inOut);
    X.set(t, 0, { world: 1, houses: m > 0.5 ? 0 : 1, glow: 0.12, badgeOp: ramp(t, c("init") + 0.4, 0.5), row: ROW_RULES, rowOp: ramp(t, c("inf"), 0.5) });
    tara.set({ x: sx + 0.3, z: sz + 2.1, face: 1, nameOp: 1 - ramp(t, 0.4, 0.4), fade: 1 - ramp(t, 0.6, 0.6) });
    const ks = RULES.map(([cue]) => ramp(t, c(cue) - 0.1, 0.45, E.out));
    rules.set(cardHtml(P, `${cap(P, "the Stage's rules")}${RULES.filter((_, i) => ks[i] > 0.01).map(([, a], i) => `<div style="font-size:44px;font-weight:650;color:${P.ink};margin-top:6px;white-space:nowrap;opacity:${ks[i].toFixed(3)}">${mono(String(i + 1), P.coralInk, 44)}&nbsp; ${D.anchors[a]}</div>`).join("")}`, { align: "left", edge: P.coral, bw: 3, pad: "12px 28px" }),
      60, 120, clamp(ks[0] * 2), { ax: 0, ay: 0 });
  }
  return { W, frame };
}
