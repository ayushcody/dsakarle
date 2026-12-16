// s02 "Follow the pointers" (frame 0): the houses sink away: six node circles, each its own root; the parent row
// 0 1 2 3 4 5 and the groups counter (6) dock; the Stage's four rules land as named, in its words.
import { setup, member, camRig, ramp, E, D, dock, cardHtml, cap, mono, clamp } from "./gk.js";
import { pic, CAM_RULES } from "./uf.js";

const RULES = ["init", "find", "union", "same"];
export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 41 });
  const X = pic(W), tara = member(W, "Tara"), rules = dock(W);
  const cam = camRig([{ t: 0, pos: [0.3, 8.6, 13.4], look: [0.3, 0.3, -0.2] }, { t: 0.2, ...CAM_RULES, d: 3.4 }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.6, aperture: 0.0003, bloom: 0.45 }); bd.set(t, { cloudFade: 0.7 });
    const m = ramp(t, c("stage"), 1.0, E.inOut);
    X.set(t, 0, { houses: m > 0.5 ? 0 : 1, glow: 0.12, marks: 0, rowOp: ramp(t, c("init") + 0.3, 0.5), cntOp: ramp(t, c("init") + 0.6, 0.5) });
    tara.set({ x: 1.0, z: 3.0, face: 1, nameOp: 1 - ramp(t, 0.4, 0.4), fade: 1 - ramp(t, 0.6, 0.6) });
    const ks = RULES.map((cue) => ramp(t, c(cue) - 0.1, 0.45, E.out));
    rules.set(cardHtml(P, `${cap(P, "the Stage's rules")}${RULES.filter((_, i) => ks[i] > 0.01).map((a, i) => `<div style="font-size:44px;font-weight:650;color:${P.ink};margin-top:6px;white-space:nowrap;opacity:${ks[i].toFixed(3)}">${mono(String(i + 1), P.coralInk, 44)}&nbsp; ${D.anchors[a]}</div>`).join("")}`, { align: "left", edge: P.coral, bw: 3, pad: "12px 28px" }),
      60, 120, clamp(ks[0] * 2), { ax: 0, ay: 0 });
  }
  return { W, frame };
}
