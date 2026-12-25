// s02 "Three moves" (frame 0): on "As a list" the carriages fold into the site's node boxes and the buffer stops into
// null boxes. Tara walks to the left null (prev = null), Arjun hops onto 1 (curr = head). The Stage's three rules
// appear as they are named, in the Stage's own words (trace anchors save / flip / advance).
import { tag, hud, text, camRig } from "./lib.js";
import { fair, mono } from "./fair.js";
import { setup, rig, X, NXL, NULY, TOPY, E, ramp, lerp } from "./rev.js";
import D from "./data.js";

const RULES = [["save", "save"], ["turn", "flip"], ["slide", "advance"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const cam = camRig([
    { t: 0, pos: [-0.6, 4.6, 15.8], look: [-0.4, 1.0, 0] },
    { t: 0.2, pos: [-0.8, 5.4, 17.6], look: [-0.6, 0.2, 0], d: c("list", 2) + 1.5 },
    { t: c("each", 9) - 0.4, pos: [-0.3, 5.4, 16.6], look: [-0.2, -0.2, 0], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.75, storm: 0.1, aperture: 0.0005, bloom: 0.45 }); fr.set(t, { glow: 0.4, dark: 0.12 });
    const m = ramp(t, c("list", 1e9), 1.0, E.inOut);
    const tk = ramp(t, c("tp", 1e9) - 0.2, 1.1, E.inOut), ak = ramp(t, c("curr", 1e9) - 0.2, 0.8, E.inOut);
    r.set(t, 0, { car: 1 - m, flagOp: 0,
      taraAt: { x: lerp(X(0) - 2.0, NXL - 0.15, tk), y: lerp(0, NULY, tk) + Math.sin(Math.PI * tk) * 0.9, z: lerp(2.3, 0, tk), face: tk > 0 ? -1 : 1, nameOp: ramp(t, c("tp", 1e9) + 0.6, 0.4) },
      arjunAt: { x: lerp(X(0) - 1.0, X(0) + 0.15, ak), y: lerp(0, TOPY, ak) + Math.sin(Math.PI * ak) * 0.9, z: lerp(2.6, 0, ak), face: ak > 0.5 ? 1 : -1, nameOp: ramp(t, c("curr", 1e9) + 0.5, 0.4) } });
    RULES.forEach(([cueName, anchor], i) => {
      const [name, code] = D.anchors[anchor].split(": ");
      text(chips[i], `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:10px 22px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:44px;width:590px;text-align:center;font-weight:650;color:${P.ink}">
        <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${name}<div style="font-family:'JetBrains Mono',monospace;font-size:38px;color:${P.ink2};margin-top:2px">${code}</div></div>`);
      const k = ramp(t, c(cueName, 1e9) - 0.1, 0.45, E.out);
      hud(chips[i], 960 + (i - 1) * 612, 1000, k, { ax: -50, ay: -100, scale: 0.96 + 0.04 * k });
    });
    void mono;
  }
  return { W, frame };
}
