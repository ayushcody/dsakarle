// s02 "Three moves" (frame 0): the ropes fade and the lanterns become the Stage's tree (links draw, null stubs appear,
// values read 7; 2, 9; 5, 1, 4). The three moves land as named, in the Stage's own words (anchors visit, left, right).
import { setup, rig, member, card2, mono, moodOf, camRig, E, ramp, win, lerp, tag, text, hud } from "./tk.js";
import D from "./data.js";

const RULES = [["visit", "visit"], ["left", "left"], ["right", "right"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, fo } = setup(ctx);
  const r = rig(W);
  const tara = member(W, "Tara");
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const cam = camRig([
    { t: 0, pos: [-2.4, 3.8, 15.6], look: [-2.2, 3.4, 0.4] },
    { t: 0.3, pos: [-0.4, 3.4, 15.0], look: [-0.6, 2.6, 0], d: 3.2 },
    { t: c("pre", 6) - 0.3, pos: [-0.2, 3.1, 15.8], look: [-0.4, 2.1, 0], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.22);
    fo.set(t, {});
    const m = ramp(t, c("stage", 0.5), 1.2, E.inOut);
    const ts = [c("seven"), c("two"), c("five")];
    r.set(t, 0, { lantern: 1 - m, ptr: ramp(t, c("pre"), 0.4) * 0, nullOp: ramp(t, c("five") + 0.6, 0.5),
      linkK: (i) => ramp(t, c("two") + 0.15 * D.layout[i].d, 0.6),
      roleOf: (F, i) => { const d = D.layout[i].d; return t >= ts[d] && t < ts[d] + 1.1 ? "focus" : null; },
      lit: () => 0 });
    tara.set({ x: -5.6, z: 1.6, face: 1, nameOp: 1 - ramp(t, 1.0, 0.4) });
    RULES.forEach(([cueName, anchor], i) => {
      const a = D.anchors[anchor], k = a.indexOf(": "), name = k > 0 ? a.slice(0, k) : a, code = k > 0 ? a.slice(k + 2) : "";
      text(chips[i], `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:10px 22px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:44px;text-align:left;font-weight:650;color:${P.ink}">
        <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${name}${code ? `<div style="font-family:'JetBrains Mono',monospace;font-size:36px;color:${P.ink2};margin-top:2px">${code}</div>` : ""}</div>`);
      const kk = ramp(t, c(cueName) - 0.1, 0.45, E.out);
      hud(chips[i], 1860, [200, 330, 440][i], kk, { ax: -100, ay: -50, scale: 0.96 + 0.04 * kk });
    });
    void mono; void win; void lerp; void card2;
  }
  return { W, frame };
}
