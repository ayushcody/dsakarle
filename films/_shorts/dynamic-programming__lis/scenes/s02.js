// s02 "One number per stone" (frame 0): a flat dp tile slides out in front of each pillar and shows 1 (the Stage's dp row
// at frame 0). The Stage's three rules (trace anchors init / extend / skip) appear as they are named.
import { camRig, tag, hud, text } from "./lib.js";
import { setup, rig, WIDE, E, ramp, win } from "./climb.js";
import D from "./data.js";

const RULES = ["init", "extend", "skip"];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world, ta, ar } = setup(ctx);
  const r = rig(W, { ta, ar });
  const list = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0, 3.2, 14.0], look: [0, 1.9, 0.8] },
    { t: 0.2, ...WIDE, d: 3 },
  ]);
  const ruleT = { init: c("ones"), extend: c("ext"), skip: c("skp") };
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.35 });
    r.set(t, 0, { dpK: ramp(t, c("give") + 0.2, 1.6, E.out), ptrOp: 0, lblOp: ramp(t, c("give"), 0.5), ta: { face: 1 }, ar: { face: -1 } });
    const shown = RULES.map((a) => ramp(t, ruleT[a] - 0.1, 0.4, E.out));
    text(list, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:12px 34px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:left">${RULES.map((a, i) => (shown[i] > 0.01 ?
      `<div style="font-size:44px;font-weight:650;color:${P.ink};margin-top:${i ? 4 : 0}px;opacity:${shown[i].toFixed(2)}"><span style="font-family:'JetBrains Mono',monospace;color:${a === "extend" ? P.foundInk : P.coralInk}">${i + 1}</span>&nbsp; ${D.anchors[a]}</div>` : "")).join("")}</div>`);
    hud(list, 960, 112, shown[0], { ax: -50, scale: 0.97 + 0.03 * shown[0] });
  }
  return { W, frame };
}
