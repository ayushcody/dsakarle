// s02 "Roads of letters" (frame 0): the root post sinks into the lesson's picture, a root node on the kraft Stage board
// rising from the forest floor; the camera rises over the board; the Stage's rules (the trace's anchors start, check,
// create, step, mark) appear as they are named; the node pointer lands on the root.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, rig, E, ramp } from "./ins.js";
import D from "./data.js";

const RULES = ["start", "check", "create", "step", "mark"];
export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const r = rig(W, { seed: 9 });
  const list = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-0.2, 5.4, 11.6], look: [-1.8, 0.6, -1.4] },
    { t: c("trie", 0.3) + 0.2, pos: [-1.4, 10.6, 7.0], look: [-1.4, 0, -3.6], d: 4.2 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const mk = ramp(t, c("trie", 0.3) + 0.2, 2.6, E.inOut);
    r.set(t, { mode: mk, mood: 0.34, board: ramp(t, c("trie", 0.3) + 0.8, 1.6, E.out), roles: false, cast: 1 - ramp(t, 0.2, 1.2), taraX: -2.6, taraZ: 1.6, arjunX: 2.4, arjunZ: -2.0,
      ptrOp: ramp(t, c("start", 1e9), 0.4), lit: (id) => (id === "t-" ? 0.6 * (1 - mk) : 0) });
    const shown = RULES.map((k) => ramp(t, c(k, 1e9) - 0.1, 0.4, E.out));
    text(list, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:12px 34px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:left">${RULES.map((a, i) => (shown[i] > 0.01 ?
      `<div style="font-size:44px;font-weight:650;color:${P.ink};margin-top:${i ? 4 : 0}px;opacity:${shown[i].toFixed(2)}"><span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${D.anchors[a]}</div>` : "")).join("")}</div>`);
    hud(list, 960, 100, shown[0], { ax: -50, scale: 0.97 + 0.03 * shown[0] });
  }
  return { W, frame };
}
