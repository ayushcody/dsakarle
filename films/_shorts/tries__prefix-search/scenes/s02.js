// s02 "A trail of letters" (frame 0): the signpost trail morphs into the Stage's trie (posts sink into node discs, roads
// become inked edges with their letters, double rings on the word nodes, the kraft board slides under); the camera rises
// to the Stage's view; the Stage's rules (trace anchors start / check / step / collect) appear as they are named.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, world, rig, E, ramp } from "./ac.js";
import D from "./data.js";

const RULES = [["start", "start"], ["check", "check"], ["step", "step"], ["collect", "collect"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const wd = world(W, { seed: 21 }), r = rig(W, wd.T);
  const list = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-7.4, 6.4, 10.6], look: [-0.4, 0.2, -0.2] },
    { t: c("trie", 2) - 0.4, pos: [0.8, 15.6, 11.6], look: [1.2, 0, 0.0], d: 4.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const mk = ramp(t, c("trie", 2), 2.6, E.inOut);
    wd.set(t, { mood: 0.18, board: ramp(t, c("trie", 2) + 0.6, 1.6, E.out) });
    const ringOn = ramp(t, c("ring", 4), 0.5);
    r.set(t, 0, { mode: mk, ptrOp: ramp(t, c("start", 6), 0.4), cast: 1, nameOp: 0,
      role: (id) => (id === "t-" && t >= c("start", 6) ? "focus" : null), edge: () => "live",
      ringPop: (id) => (D.layout.find((n) => n.id === id).term ? 0.8 * Math.sin(Math.PI * Math.min(1, ringOn)) : 0) });
    const shown = RULES.map(([cue]) => ramp(t, c(cue) - 0.1, 0.4, E.out));
    text(list, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:14px 34px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:left;white-space:normal;max-width:740px">${RULES.map(([, a], i) => (shown[i] > 0.01 ?
      `<div style="font-size:44px;font-weight:650;color:${P.ink};margin-top:${i ? 6 : 0}px;opacity:${shown[i].toFixed(2)}"><span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${D.anchors[a]}</div>` : "")).join("")}</div>`);
    hud(list, 1880, 1010, shown[0], { ax: -100, ay: -100, scale: 0.97 + 0.03 * shown[0] });
  }
  return { W, frame };
}
