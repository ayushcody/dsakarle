// s02 "Keep only four" (frame 0): five faint card spots appear below the stream as a small tree (the heap has room
// for k + 1; the fifth spot is the over-k one), 'k = 4' and the heap size counter 0 / 4; the Stage's rules (trace
// anchors push / pop / done) appear as they are named.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, world, rig, hudRun, E, ramp } from "./kl.js";
import D from "./data.js";

const RULES = [["push", "push"], ["pop", "pop"], ["done", "done"]];
export default function create(ctx) {
  const { W, P, DUR, brow, bd, c } = setup(ctx);
  const set = world(W, bd), r = rig(W), h = hudRun(W);
  const list = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-0.5, 2.8, 11.6], look: [-0.5, 2.5, 0] },
    { t: 0.2, pos: [1.6, 3.25, 12.6], look: [1.6, 3.05, 0], d: 6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.58, glow: 0.45 });
    r.set(t, 0, { ghost: ramp(t, Math.min(c("heap", 2), 1.5) - 0.2, 0.8), kOp: ramp(t, c("four", 4), 0.4), cast: 0.0 });
    h(t, D.frames[0], { ruleOp: 0, cntOp: ramp(t, c("four", 4) + 0.3, 0.4) });
    const shown = RULES.map(([cue]) => ramp(t, c(cue, 1e9) - 0.1, 0.4, E.out));
    text(list, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:14px 34px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:left">${RULES.map(([, a], i) => (shown[i] > 0.01 ?
      `<div style="font-size:46px;font-weight:650;color:${P.ink};margin-top:${i ? 6 : 0}px;opacity:${shown[i].toFixed(2)}"><span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${D.anchors[a]}</div>` : "")).join("")}</div>`);
    hud(list, 1870, 560, shown[0], { ax: -100, ay: -50, scale: 0.97 + 0.03 * shown[0] });
  }
  return { W, frame };
}
