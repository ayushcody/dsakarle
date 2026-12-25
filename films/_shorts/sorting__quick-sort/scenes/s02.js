// s02 "Pivot, scan, swap" (frame 0): the camera rises to the Stage's picture (nums on the desk, indexes 0-7) and the
// Stage's three rules (trace anchors pivot / scan / swap) appear as named.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, world, rig, E, ramp } from "./qck.js";
import D from "./data.js";

const RULES = [["pivot", "pivot"], ["scan", "scan"], ["swap", "swap"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const set = world(W, { seed: 14 });
  const r = rig(W);
  const list = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-1.4, 3.0, 13.0], look: [-1.6, 1.1, 0] },
    { t: 0.1, pos: [0, 4.4, 12.4], look: [0, 0.9, 0.6], d: Math.max(2.6, c("pivot", 3) + 0.4) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.18 });
    r.set(t, 0, { ptrOp: 0, winOp: 0, lblOp: ramp(t, c("qs", 0.3), 0.6) });
    const shown = RULES.map(([cue]) => ramp(t, c(cue, 1e9) - 0.1, 0.4, E.out));
    text(list, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:14px 34px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:left">${RULES.map(([, a], i) => (shown[i] > 0.01 ?
      `<div style="font-size:46px;font-weight:650;color:${P.ink};margin-top:${i ? 6 : 0}px;opacity:${shown[i].toFixed(2)}"><span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${D.anchors[a]}</div>` : "")).join("")}</div>`);
    hud(list, 960, 120, shown[0], { ax: -50, scale: 0.97 + 0.03 * shown[0] });
  }
  return { W, frame };
}
