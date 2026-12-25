// s02 "A dummy and a tail" (frame 0): on "As lists" the carriages fold into node boxes and the buffer stops into null;
// the name pills (Tara · a, Arjun · b) light as they are named; the grey dummy box appears on the main line and the
// coral tail pill in front of it. The Stage's three loop rules appear as named (compare / attach / advance).
import { tag, hud, text, camRig } from "./lib.js";
import { fair } from "./fair.js";
import { setup, rig, ruleParts, E, ramp } from "./merge.js";

const RULES = ["compare", "attach", "advance"];
export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -10, tents: 5 });
  const r = rig(W);
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const cam = camRig([
    { t: 0, pos: [-3.2, 10.6, 17.0], look: [-3.2, 0.2, -0.8] },
    { t: 0.2, pos: [-3.4, 11.5, 16.8], look: [-3.4, 0.0, -0.8], d: c("dummy", 5) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.72, storm: 0.08, aperture: 0.0005, bloom: 0.44 }); fr.set(t, { glow: 0.38, dark: 0.09 });
    const m = ramp(t, c("list"), 1.0, E.inOut);
    const nameA = ramp(t, c("tara") + 0.2, 0.4), nameB = ramp(t, c("arjun") + 0.2, 0.4);
    const dk = ramp(t, c("dummy") - 0.1, 0.6, E.out);
    r.set(t, 0, { car: 1 - m, cmpOp: 0, dummyOp: dk, nullMOp: dk, tailOp: ramp(t, c("tail"), 0.4), nameOpA: nameA, nameOpB: nameB });
    RULES.forEach((at, i) => {
      const [name, sub] = ruleParts(at);
      text(chips[i], `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:10px 18px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:44px;width:590px;white-space:normal;line-height:1.15;text-align:center;font-weight:650;color:${P.ink}">
        <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${name}<div style="font-family:'JetBrains Mono',monospace;font-size:36px;color:${P.ink2};margin-top:2px">${sub}</div></div>`);
      const k = ramp(t, c(at) - 0.1, 0.45, E.out);
      hud(chips[i], 960 + (i - 1) * 615, 1030, k, { ax: -50, ay: -100, scale: 0.96 + 0.04 * k });
    });
  }
  return { W, frame };
}
