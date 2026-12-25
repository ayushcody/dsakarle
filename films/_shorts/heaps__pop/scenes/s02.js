// s02 "Take the top" (frame 0): the board is the lesson page's min-heap; the same cards drop onto the shelf as the array
// (index digits 0-6); the Stage's rules (trace anchors take / children / swap) appear as they are named; the root glows on
// 'take the root' and the last card on 'the last card'.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, world, rig, bp, bl, E, ramp, clamp } from "./pop.js";
import D from "./data.js";

const RULES = [["take", "take"], ["kids", "children"], ["swap", "swap"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, bd } = setup(ctx);
  const set = world(W, bd);
  const r = rig(W);
  const list = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: bp(0, 0.8), look: bl(0) },
    { t: 0.2, pos: bp(0, 2.6, 0.25), look: bl(0, 0.3), d: 3.5 },
  ]);
  const n = D.frames[0].cells.length;
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.52, door: 1, sign: 1 });
    const ashow = [...Array(n)].map((_, i) => clamp(ramp(t, 0.2 + i * 0.15, 0.45, E.outBack)));
    const tint = {};
    if (t > c("take", 1e9)) tint[0] = P.found;
    if (t > c("last", 1e9)) tint[n - 1] = P.coral;
    if (t > c("minheap", 1e9) && t < c("take", 1e9)) tint[0] = P.found;
    r.set(t, 0, { ashow, tint, ptrOp: 0, nameOp: 0 });
    const shown = RULES.map(([cue]) => ramp(t, c(cue, 1e9) - 0.1, 0.4, E.out));
    text(list, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:14px 34px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:left">${RULES.map(([, a], i) => (shown[i] > 0.01 ?
      `<div style="font-size:44px;font-weight:650;color:${P.ink};margin-top:${i ? 6 : 0}px;opacity:${shown[i].toFixed(2)}"><span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${D.anchors[a]}</div>` : "")).join("")}</div>`);
    hud(list, 960, 110, shown[0], { ax: -50, scale: 0.97 + 0.03 * shown[0] });
  }
  return { W, frame };
}
