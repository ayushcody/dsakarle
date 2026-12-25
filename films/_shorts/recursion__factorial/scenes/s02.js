// s02 "Check, call, combine" (frame 0): the site's picture settles in: the call tree (left) and the call stack crate
// (right). The Stage's rules (trace anchors check / base / call / combine) appear as they are named; on "Each waiting
// call is a note" the first note, fact(4), drops on the crate (trace frame 0's stack).
import { camRig, tag, hud, text } from "./lib.js";
import { setup, world, rig, E, ramp, win } from "./fct.js";
import D from "./data.js";

const RULES = [["chk", "check"], ["base", "base"], ["call", "call"], ["comb", "combine"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, mood, back } = setup(ctx);
  const set = world(W, mood, back);
  const r = rig(W);
  const list = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-1.6, 1.6, 6.4], look: [-3.0, 1.0, 0.4] },
    { t: 0.1, pos: [0.0, 1.95, 9.2], look: [0.0, 1.2, 1.0], d: Math.max(3.0, c("chk", 3) + 0.2) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.18 });
    const pic = ramp(t, 0.2, 0.8);
    const nk = ramp(t, c("note") - 0.2, 0.8);
    r.set(t, 0, { treeOp: pic, stackOp: pic, cast: 1, nameOp: 1 - pic, chipOp: 0,
      // before "Each waiting call" the stack is still empty: frame 0's note drops in on the cue
      noteK: nk });
    const shown = RULES.map(([cue]) => ramp(t, c(cue) - 0.1, 0.4, E.out));
    text(list, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:14px 34px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:left">${RULES.map(([, a], i) => (shown[i] > 0.01 ?
      `<div style="font-size:44px;font-weight:650;color:${P.ink};margin-top:${i ? 4 : 0}px;opacity:${shown[i].toFixed(2)}"><span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${D.anchors[a]}</div>` : "")).join("")}</div>`);
    hud(list, 1060, 118, shown[0] * (1 - ramp(t, DUR - 0.5, 0.4)), { ax: -50, scale: 0.97 + 0.03 * shown[0] });
  }
  return { W, frame };
}
