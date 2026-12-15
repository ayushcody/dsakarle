// s02 "A heap of papers" (frame 0): copies of the six papers rise from the desk onto the chalkboard as a tree (node i =
// index i), chalk lines join each parent to its children; the heap bracket appears on the desk row; the Stage's rules
// (trace anchors build / sift / swap) appear as named.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, world, rig, E, ramp } from "./hp.js";
import D from "./data.js";

const RULES = [["build", "build"], ["sift", "sift"], ["swap", "swap"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const set = world(W, { seed: 14 });
  const r = rig(W);
  const list = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0.0, 2.8, 12.4], look: [0.0, 1.2, 0] },
    { t: c("pin", 3) - 0.6, pos: [0, 3.5, 13.2], look: [0, 2.95, 0], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.18 });
    const rise = ramp(t, c("pin", 3), 2.2, (x) => x);
    r.set(t, 0, { rise, treeOp: rise > 0 ? 1 : 0, ptrOp: 0, winOp: ramp(t, c("build", 6), 0.5), lblOp: ramp(t, c("pin", 3) + 1.6, 0.5) });
    const shown = RULES.map(([cue]) => ramp(t, c(cue, 1e9) - 0.1, 0.4, E.out));
    text(list, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:14px 34px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:left">${RULES.map(([, a], i) => (shown[i] > 0.01 ?
      `<div style="font-size:44px;font-weight:650;color:${P.ink};margin-top:${i ? 6 : 0}px;opacity:${shown[i].toFixed(2)}"><span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${D.anchors[a]}</div>` : "")).join("")}</div>`);
    hud(list, 960, 120, shown[0], { ax: -50, scale: 0.97 + 0.03 * shown[0] });
  }
  return { W, frame };
}
