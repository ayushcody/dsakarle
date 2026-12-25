// s02 "Take it or skip it" (frame 0): bird's-eye over the hedge maze behind the stall. Fork rows 1 / 2 / 3, take to the
// left and skip to the right at the first fork; Tara at the gate. The Stage's three rules (trace anchors choose /
// explore / unchoose) appear as they are named.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, fairSet, rig, E, ramp, win } from "./sub.js";
import D from "./data.js";

const RULES = [["choose", "choose"], ["explore", "explore"], ["unchoose", "unchoose"]];
export default function create(ctx) {
  const { W, P, DUR, brow, back, mood, c } = setup(ctx);
  const fair = fairSet(W), r = rig(W);
  const list = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0, 9.0, 16.5], look: [0, 0.6, 1.0] },
    { t: 0.1, pos: [0, 14.6, 12.2], look: [0, 0, -1.0], d: Math.max(3.2, c("fork", 3) + 0.6) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.25, aperture: 0.0008, bloom: 0.4 });
    back.set(t, { glow: 0 });
    fair(t, {});
    r.set(t, 0, { pathOp: ramp(t, c("choose") - 0.2, 0.4), rows: ramp(t, c("fork") - 0.1, 0.5), rowHot: 0, forkOp: win(t, c("take") - 0.1, 1e9, 0.35), nameOp: win(t, 0.4, c("choose") - 0.3, 0.4) });
    const shown = RULES.map(([cue]) => ramp(t, c(cue, 1e9) - 0.1, 0.4, E.out));
    text(list, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:12px 34px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:left">${RULES.map(([, a], i) => (shown[i] > 0.01 ?
      `<div style="font-size:44px;font-weight:650;color:${P.ink};margin-top:${i ? 4 : 0}px;opacity:${shown[i].toFixed(2)}"><span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${D.anchors[a]}</div>` : "")).join("")}</div>`);
    hud(list, 960, 100, shown[0], { ax: -50, scale: 0.97 + 0.03 * shown[0] });
  }
  return { W, frame };
}
