// s02 "Climb to your place" (frame 0): the board is the lesson page's picture, an empty min-heap: the tree's place on the
// cork board and six empty array slots (index 0-5) on the shelf; the Stage's rules (trace anchors append / compare /
// swap) appear as they are named; the next free slot (index 0) pulses coral on 'next free slot'.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, world, rig, bp, bl, E, ramp, win } from "./push.js";
import D from "./data.js";

const RULES = [["append", "append"], ["compare", "compare"], ["swap", "swap"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, bd } = setup(ctx);
  const set = world(W, bd);
  const r = rig(W);
  const list = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: bp(0, 0.6), look: bl(0) },
    { t: 0.2, pos: bp(0, 1.6, 0.2), look: bl(0, -0.2), d: 3.5 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.44 });
    // the next free slot glows on the shelf
    const slot = win(t, c("append", 1e9), c("compare", 1e9), 0.3);
    r.set(t, 0, { nameOp: 0, tint: {} });
    r.H.set({ cells: [], capShown: D.gaugeMax, refDist: 12, slotTint: slot > 0.02 ? { 0: P.coral } : {}, idxOp: 1 });
    const shown = RULES.map(([cue]) => ramp(t, c(cue, 1e9) - 0.1, 0.4, E.out));
    text(list, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:14px 34px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:left">${RULES.map(([, a], i) => (shown[i] > 0.01 ?
      `<div style="font-size:44px;font-weight:650;color:${P.ink};margin-top:${i ? 6 : 0}px;opacity:${shown[i].toFixed(2)}"><span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${D.anchors[a]}</div>` : "")).join("")}</div>`);
    hud(list, 960, 110, shown[0], { ax: -50, scale: 0.97 + 0.03 * shown[0] });
  }
  return { W, frame };
}
