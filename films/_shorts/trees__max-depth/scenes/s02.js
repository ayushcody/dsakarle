// s02 "Ask both sides" (frame 0): the ropes fade and the lanterns become the Stage's tree (links, null stubs). The rules
// land as named, in the Stage's own words (anchors left, right, base, combine).
import { setup, member, moodOf, camRig, E, ramp, tag, text, hud } from "./tk.js";
import { run } from "./run.js";
import D from "./data.js";

const RULES = [["ask", "left"], ["ask", "right"], ["none", "base"], ["plus", "combine"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, fo } = setup(ctx);
  const R = run(W);
  const tara = member(W, "Tara");
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const cam = camRig([
    { t: 0, pos: [0.6, 3.9, 17.2], look: [0.2, 3.1, 0.4] },
    { t: 0.3, pos: [-0.2, 3.3, 15.4], look: [-0.4, 2.5, 0], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.22);
    fo.set(t, {});
    const m = ramp(t, c("stage", 0.5), 1.2, E.inOut);
    const ts = [c("three"), c("nine"), c("fifteen")];
    R.set(t, 0, { lantern: 1 - m, ptr: 0, nullOp: 0.9 * ramp(t, c("none"), 0.5), stackOp: 0, sidesOp: 0, lit: () => 0,
      linkK: (i) => ramp(t, c("nine") + 0.15 * D.layout[i].d, 0.6),
      roleOf: (F, i) => { const d = D.layout[i].d; return t >= ts[d] && t < ts[d] + 1.1 ? "focus" : null; },
      nullHot: () => null });
    tara.set({ x: -5.6, z: 1.6, face: 1, nameOp: 0 });
    RULES.forEach(([cueName, anchor], i) => {
      const a = D.anchors[anchor];
      text(chips[i], `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:10px 22px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:44px;text-align:left;font-weight:650;color:${P.ink}">
        <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${a}</div>`);
      const kk = ramp(t, c(cueName) - 0.1 + (i === 1 ? 0.35 : 0), 0.45, E.out);
      hud(chips[i], 1860, 280 + i * 112, kk, { ax: -100, ay: -50, scale: 0.96 + 0.04 * kk });
    });
  }
  return { W, frame };
}
