// s02 "Place, check, backtrack" (frame 0): the camera rises to the Stage's picture (the board with rows 0-3 and cols 0-3)
// and the Stage's rules (trace anchors try / conflict / place / unplace) appear as they are named.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, world, rig, E, ramp } from "./qns.js";
import D from "./data.js";

const RULES = ["try", "conflict", "place", "unplace"];
export const CAMB = { pos: [0, 7.6, 10.2], look: [0, 0.1, -0.1] };
export default function create(ctx) {
  const { W, P, DUR, brow, c, mood, back } = setup(ctx);
  const set = world(W, mood, back);
  const r = rig(W);
  const list = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0.4, 5.4, 11.6], look: [0.2, 0.6, 0.2] },
    { t: 0.1, ...CAMB, d: Math.max(3, c("try", 3) + 0.6) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.32 });
    r.set(t, 0, { lblOp: ramp(t, c("one", 0.4), 0.6), allGreen: 0 });
    const shown = RULES.map((a) => ramp(t, c(a) - 0.1, 0.4, E.out));
    const col = (a) => (a === "conflict" || a === "unplace" ? P.error : P.coralInk);
    text(list, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:14px 34px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:left">${RULES.map((a, i) => (shown[i] > 0.01 ?
      `<div style="font-size:44px;font-weight:650;color:${P.ink};margin-top:${i ? 4 : 0}px;opacity:${shown[i].toFixed(2)}"><span style="font-family:'JetBrains Mono',monospace;color:${col(a)}">${i + 1}</span>&nbsp; ${D.anchors[a]}</div>` : "")).join("")}</div>`);
    hud(list, 960, 124, shown[0], { ax: -50, scale: 0.97 + 0.03 * shown[0] });
  }
  return { W, frame };
}
