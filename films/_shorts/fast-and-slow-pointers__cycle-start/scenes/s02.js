// s02 "Two phases" (frame 0): the Stage's list 4 8 15 16 23 42 (named one by one) with 42's arrow back to 15. Tara (slow)
// and Arjun (fast) on the head; the Stage's three rules stack in as they are named (anchors move / reset / walk).
import { setup, rig, X, N, ruleChip, tag, hud, text, camRig, E, ramp, win } from "./fs.js";

const RULES = [["move", "move"], ["reset", "reset"], ["walk", "walk"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const cam = camRig([
    { t: 0, pos: [X(0) + 1.6, 6.2, 12.6], look: [X(1), 0.8, -1.6] },
    { t: 0.2, pos: [-1.6, 9.8, 20.6], look: [-1.4, -1.6, -2.6], d: c("one", 6) },
    { t: c("reset", 12) - 0.4, pos: [-1.4, 10.2, 21.4], look: [-1.3, -1.9, -2.6], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.5, storm: 0.05, haze: 0.3, glow: 0.4 });
    const nk = (i) => ramp(t, c("nodes") + 0.4 * i, 0.4);
    r.set(t, 0, { nodeFade: (i) => 0.25 + 0.75 * nk(i), back: { fade: nk(N - 1) }, taraName: ramp(t, c("one"), 0.4), arjunName: ramp(t, c("one") + 0.3, 0.4), headOp: win(t, c("reset"), 1e9, 0.3) });
    RULES.forEach(([cueName, at], i) => {
      text(chips[i], ruleChip(P, i + 1, at));
      const k = ramp(t, c(cueName) - 0.1, 0.45, E.out);
      hud(chips[i], 960, 790 + i * 96, k, { ax: -50, ay: -50, scale: 0.96 + 0.04 * k });
    });
    void X;
  }
  return { W, frame };
}
