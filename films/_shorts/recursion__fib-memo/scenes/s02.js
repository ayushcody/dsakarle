// s02 "A notebook of answers" (frame 0): Tara's notebook becomes the site's memo row, slots 0-5 (the trace's memo
// array), and the Stage's rules appear as they are named, in the trace's anchor words: miss (compute), save (store),
// hit. Plain recursion's tree from s01 fades out as the camera comes down to the memo row.
import { camRig, tag, hud, text } from "./lib.js";
import { setup } from "./fair.js";
import { rig, TZ, E, ramp, win } from "./memo.js";
import D from "./data.js";

const RULES = [["miss", "compute"], ["save", "store"], ["hit", "hit"]];
export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx);
  const r = rig(W);
  const list = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0, 2.9, 13.7], look: [0, 2.6, TZ] },
    { t: 0.1, pos: [-0.4, 2.1, 11.2], look: [-0.4, 1.05, TZ], d: Math.max(2.8, c("memo", 1) + 2.2) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.28, aperture: 0.0012, bloom: 0.4 });
    back.set(t, { glow: 0 });
    const fadeTree = 1 - ramp(t, 0.1, 1.0);
    r.set(t, 0, {
      plain: (j) => ({ op: fadeTree, status: "pending" }),
      memoOp: ramp(t, c("memo", 1) - 0.2, 0.6, E.out), kOp: 0, idxOp: ramp(t, c("slot", 2), 0.5),
      cast: 1 - ramp(t, 0.1, 0.8),
    });
    const shown = RULES.map(([cue]) => ramp(t, c(cue, 1e9) - 0.1, 0.4, E.out));
    text(list, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:14px 34px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:left">${RULES.map(([, a], i) => (shown[i] > 0.01 ?
      `<div style="font-size:46px;font-weight:650;color:${P.ink};margin-top:${i ? 6 : 0}px;opacity:${shown[i].toFixed(2)}"><span style="font-family:'JetBrains Mono',monospace;color:${i === 2 ? P.foundInk : P.coralInk}">${i + 1}</span>&nbsp; ${D.anchors[a]}</div>` : "")).join("")}</div>`);
    hud(list, 960, 110, shown[0], { ax: -50, scale: 0.97 + 0.03 * shown[0] });
  }
  return { W, frame };
}
