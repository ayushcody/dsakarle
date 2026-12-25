// s02 "Two walkers" (frame 0): on "As a list" the carriages fold into node boxes and the buffer stop into null; on
// "add a dummy" the empty dummy box D appears in front of the head with the trace's annotation ("stand-in, holds no
// data"); Tara (prev) hops onto D, Arjun (curr) onto 10. The Stage's rules appear as named (search / advance / bypass).
import { tag, hud, text, camRig } from "./lib.js";
import { fair } from "./fair.js";
import { setup, rig, ruleParts, X, TOPY, E, ramp, lerp } from "./del.js";

const RULES = [["search", "search"], ["advance", "advance"], ["bypass", "bypass"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const cam = camRig([
    { t: 0, pos: [-0.6, 4.6, 16.4], look: [-0.4, 1.2, 0.4] },
    { t: 0.2, pos: [-0.6, 5.6, 18.4], look: [-0.4, 0.4, 0.4], d: c("list", 2) + 1.5 },
    { t: c("search", 9) - 0.4, pos: [-0.2, 5.8, 18.2], look: [0.0, 0.0, 0.4], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.75, storm: 0.08, aperture: 0.0005, bloom: 0.44 }); fr.set(t, { glow: 0.3, dark: 0.08 });
    const m = ramp(t, c("list"), 1.0, E.inOut);
    const dk = ramp(t, c("dummy") - 0.1, 0.6, E.out);
    const tk = ramp(t, c("prev") - 0.2, 1.0, E.inOut), ak = ramp(t, c("curr") - 0.2, 0.8, E.inOut);
    r.set(t, 0, { car: 1 - m, cmpOp: 0, dummyOp: dk, annOp: ramp(t, c("dummy") + 0.4, 0.4) * (1 - ramp(t, c("prev") - 0.5, 0.4)),
      taraAt: { x: lerp(X("n0") - 2.2, X("dummy") - 0.15, tk), y: lerp(0, TOPY, tk) + Math.sin(Math.PI * tk) * 1.0, z: lerp(lerp(2.4, 3.8, m), 0, tk), face: 1, nameOp: ramp(t, c("prev") + 0.6, 0.4) },
      arjunAt: { x: lerp(X("n0") - 1.1, X("n0") + 0.15, ak), y: lerp(0, TOPY, ak) + Math.sin(Math.PI * ak) * 0.9, z: lerp(lerp(2.7, 4.1, m), 0, ak), face: ak > 0.5 ? 1 : -1, nameOp: ramp(t, c("curr") + 0.5, 0.4) } });
    RULES.forEach(([cueName, anchor], i) => {
      const [name, sub] = ruleParts(anchor);
      const subHtml = sub ? `<div style="font-family:${sub.includes("=") ? "'JetBrains Mono',monospace" : "Inter,sans-serif"};font-size:36px;color:${P.ink2};margin-top:2px">${sub}</div>` : "";
      text(chips[i], `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:10px 18px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:44px;width:600px;white-space:normal;line-height:1.15;text-align:center;font-weight:650;color:${P.ink}">
        <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${name}${subHtml}</div>`);
      const k = ramp(t, c(cueName) - 0.1, 0.45, E.out);
      hud(chips[i], 960 + (i - 1) * 620, 1010, k, { ax: -50, ay: -100, scale: 0.96 + 0.04 * k });
    });
  }
  return { W, frame };
}
