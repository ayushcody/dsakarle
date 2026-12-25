// s02 "Cheapest first" (frame 0): the houses sink away: nodes and weighted edges; the sorted edge chips dock at the
// bottom on "sort"; the Stage's five rules land as named, in its words.
import { setup, member, camRig, ramp, E, D, dock, cardHtml, cap, mono, clamp } from "./gk.js";
import { pic, POS, CAMS } from "./kr.js";

const RULES = ["init", "consider", "find", "take", "skip"];
export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 51 });
  const X = pic(W), tara = member(W, "Tara"), rules = dock(W);
  const [sx, sz] = POS[0];
  const cam = camRig([{ t: 0, pos: [sx + 2.6, 7.2, sz + 10.2], look: [sx + 3.0, 0.4, sz - 0.6] }, { t: 0.2, pos: [0.8, 16.6, 17.8], look: [0.8, 0, -1.3], d: 3.4 }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.6, aperture: 0.0003, bloom: 0.45 }); bd.set(t, { cloudFade: 0.7 });
    const m = ramp(t, c("stage"), 1.0, E.inOut);
    X.set(t, 0, { world: 1, houses: m > 0.5 ? 0 : 1, glow: 0.12, chipOp: ramp(t, c("init") + 0.3, 0.5), cntOp: ramp(t, c("init") + 0.6, 0.5) });
    tara.set({ x: sx + 0.2, z: sz + 2.2, face: 1, nameOp: 1 - ramp(t, 0.4, 0.4), fade: 1 - ramp(t, 0.6, 0.6) });
    const ks = RULES.map((cue) => ramp(t, c(cue) - 0.1, 0.45, E.out));
    rules.set(cardHtml(P, `${cap(P, "the Stage's rules")}${RULES.filter((_, i) => ks[i] > 0.01).map((a, i) => `<div style="font-size:40px;font-weight:650;color:${P.ink};margin-top:6px;white-space:nowrap;opacity:${ks[i].toFixed(3)}">${mono(String(i + 1), P.coralInk, 40)}&nbsp; ${D.anchors[a]}</div>`).join("")}`, { align: "left", edge: P.coral, bw: 3, pad: "12px 28px" }),
      60, 120, clamp(ks[0] * 2), { ax: 0, ay: 0 });
    void CAMS;
  }
  return { W, frame };
}
