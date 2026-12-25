// s02 "One step, two steps" (frame 0): the camera rises to the whole row: the Stage's list 1 2 3 4 5 and the last arrow
// to null (coral as it is named). Tara (slow) and Arjun (fast) on the head; the Stage's three rules stack in as they are
// named (anchors init / check / move).
import { setup, rig, X, N, ruleChip, tag, hud, text, camRig, E, ramp, win } from "./fs.js";

const RULES = [["init", "init"], ["check", "check"], ["move", "move"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const cam = camRig([
    { t: 0, pos: [X(0) - 3.4, 4.8, 13.6], look: [X(2) + 0.6, 0.6, -0.8] },
    { t: 0.2, pos: [-1.4, 7.8, 21.2], look: [-1.4, -0.8, -1.2], d: c("tara", 6) },
    { t: c("check", 12) - 0.4, pos: [-1.3, 8.2, 21.8], look: [-1.3, -1.1, -1.2], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.55, storm: 0.05, haze: 0.3, glow: 0.35 });
    const nk = win(t, c("null"), c("null") + 1.8, 0.3);
    r.set(t, 0, { taraName: ramp(t, c("tara"), 0.4), arjunName: ramp(t, c("arjun"), 0.4), headOp: win(t, c("head"), 1e9, 0.3),
      arrowColor: (i) => (i === N - 1 && nk > 0.5 ? P.coral : P.ink2), nullColor: nk > 0.5 ? P.coralInk : P.ink2 });
    RULES.forEach(([cueName, at], i) => {
      text(chips[i], ruleChip(P, i + 1, at));
      const k = ramp(t, c(cueName) - 0.1, 0.45, E.out);
      hud(chips[i], 960, 790 + i * 96, k, { ax: -50, ay: -50, scale: 0.96 + 0.04 * k });
    });
    void X;
  }
  return { W, frame };
}
