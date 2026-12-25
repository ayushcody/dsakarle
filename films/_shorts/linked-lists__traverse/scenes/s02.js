// s02 "Walk and add" (frame 0): on "As a list" the carriages fold into the site's node boxes and the buffer stop into
// null. Tara (head) steps up by the first node; Arjun (curr) hops onto 3; the total counter appears at 0 (the trace's
// vars). The Stage's rules appear as they are named, in the Stage's own words (anchors visit / advance / check).
import { tag, hud, text, camRig } from "./lib.js";
import { fair, counter } from "./fair.js";
import { setup, rig, ruleParts, X, TARA, TOPY, E, ramp, lerp } from "./trav.js";
import D from "./data.js";

const RULES = [["visit", "visit"], ["follow", "advance"], ["stop", "check"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const total = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-0.2, 4.6, 16.4], look: [0.2, 1.3, 0] },
    { t: 0.2, pos: [-0.4, 5.4, 17.6], look: [-0.2, 0.3, 0], d: c("list", 2) + 1.5 },
    { t: c("rules", 9) - 0.4, pos: [0.0, 5.6, 17.4], look: [0.2, -0.1, 0], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.85, storm: 0.05, aperture: 0.0005, bloom: 0.42 }); fr.set(t, { glow: 0.15, dark: 0.04 });
    const m = ramp(t, c("list"), 1.0, E.inOut);
    const tk = ramp(t, c("head") - 0.2, 1.0, E.inOut), ak = ramp(t, c("curr") - 0.2, 0.8, E.inOut);
    r.set(t, 0, { car: 1 - m, chipOp: 0,
      taraAt: { x: lerp(X(0) - 2.4, TARA.x, tk), z: lerp(2.2, TARA.z, tk), y: Math.sin(Math.PI * tk) * 0.25, face: 1, nameOp: ramp(t, c("head") + 0.5, 0.4) },
      arjunAt: { x: lerp(X(0) - 1.3, X(0) + 0.15, ak), y: lerp(0, TOPY, ak) + Math.sin(Math.PI * ak) * 0.9, z: lerp(2.5, 0, ak), face: ak > 0.5 ? 1 : -1, nameOp: ramp(t, c("curr") + 0.5, 0.4) } });
    text(total, counter(P, "total", String(D.frames[0].vars.total), { size: 80 }));
    hud(total, 1700, 300, ramp(t, c("zero") - 0.1, 0.4), { ax: -50, ay: -50 });
    RULES.forEach(([cueName, anchor], i) => {
      const [name, sub] = ruleParts(anchor);
      const subHtml = sub ? `<div style="font-family:${sub.includes("=") ? "'JetBrains Mono',monospace" : "Inter,sans-serif"};font-size:38px;color:${P.ink2};margin-top:2px">${sub}</div>` : `<div style="font-size:38px;margin-top:2px">&nbsp;</div>`;
      text(chips[i], `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:10px 22px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:44px;width:590px;text-align:center;font-weight:650;color:${P.ink}">
        <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${name}${subHtml}</div>`);
      const k = ramp(t, c(cueName) - 0.1, 0.45, E.out);
      hud(chips[i], 960 + (i - 1) * 612, 1000, k, { ax: -50, ay: -100, scale: 0.96 + 0.04 * k });
    });
  }
  return { W, frame };
}
