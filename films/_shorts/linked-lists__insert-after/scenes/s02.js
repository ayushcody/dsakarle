// s02 "Three rules" (frame 0): on "As a list" the carriages fold into the site's node boxes and the buffer stop into
// null; the late carriage rolls back off (it is made as a node on "create", frame 2). Tara (head) steps up by the first
// node; Arjun (curr) hops onto 10. The Stage's rules appear as named (anchors walk / link-new / link-curr).
import { tag, hud, text, camRig } from "./lib.js";
import { fair } from "./fair.js";
import { setup, rig, ruleParts, POS, SX, SZ, TARA, TOPY, E, ramp, lerp } from "./ins.js";

const RULES = [["walk", "walk"], ["linknew", "link-new"], ["linkcurr", "link-curr"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const cam = camRig([
    { t: 0, pos: [-1.2, 4.8, 16.4], look: [-1.2, 1.2, 0.8] },
    { t: 0.2, pos: [-0.6, 5.6, 18.0], look: [-0.4, 0.4, 0.6], d: c("list", 2) + 1.5 },
    { t: c("walk", 9) - 0.4, pos: [-0.2, 5.8, 17.8], look: [0.0, 0.0, 0.6], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.9, storm: 0.04, aperture: 0.0005, bloom: 0.42 }); fr.set(t, { glow: 0.05, dark: 0.02 });
    const m = ramp(t, c("list"), 1.0, E.inOut), away = ramp(t, c("list") + 0.3, 1.4, E.inOut);
    const tk = ramp(t, c("head") - 0.2, 1.0, E.inOut), ak = ramp(t, c("curr") - 0.2, 0.8, E.inOut);
    r.set(t, 0, { car: 1 - m, annOp: 0, sidingOp: 1 - away, newAt: { x: lerp(SX, SX - 9, away), z: SZ, fade: 1 - away },
      taraAt: { x: lerp(POS.n0 - 1.6, TARA.x, tk), z: lerp(2.9, TARA.z, tk), y: Math.sin(Math.PI * tk) * 0.25, face: 1, nameOp: ramp(t, c("head") + 0.5, 0.4) },
      arjunAt: { x: lerp(POS.n0 - 0.5, POS.n0 + 0.15, ak), y: lerp(0, TOPY, ak) + Math.sin(Math.PI * ak) * 0.9, z: lerp(3.2, 0, ak), face: ak > 0.5 ? 1 : -1, nameOp: ramp(t, c("curr") + 0.5, 0.4) } });
    RULES.forEach(([cueName, anchor], i) => {
      const [name, sub] = ruleParts(anchor);
      const subHtml = sub ? `<div style="font-family:'JetBrains Mono',monospace;font-size:38px;color:${P.ink2};margin-top:2px">${sub}</div>` : "";
      text(chips[i], `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:12px 20px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:44px;width:600px;white-space:normal;line-height:1.15;text-align:center;font-weight:650;color:${P.ink}">
        <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${name}${subHtml}</div>`);
      const k = ramp(t, c(cueName) - 0.1, 0.45, E.out);
      hud(chips[i], 960 + (i - 1) * 620, 1010, k, { ax: -50, ay: -100, scale: 0.96 + 0.04 * k });
    });
  }
  return { W, frame };
}
