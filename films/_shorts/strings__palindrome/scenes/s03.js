// s03 "First pair" (frames 1-3): skip (frame 1: right is on '!', not a letter or digit: it fades to a ghost and right
// moves in to 7), compare (frame 2: R and r ring coral), match (frame 3: a thread of light draws from R to r, both hands
// step inward).
import { camRig } from "./lib.js";
import { setup, rig, fposAt, varsCard, ruleCard, F, win, tag, hud, text } from "./str.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0, 4.6, 18.2], look: [0, 2.0, 0] },
    { t: 0.2, pos: [1.4, 4.2, 15.6], look: [1.4, 2.2, 0], d: c("f2", 5) },
    { t: c("f2", 5) - 0.2, pos: [0, 4.4, 16.8], look: [0, 2.4, 0], d: 3.0 },
  ]);
  const K = [[0, 0], [c("f1"), 1], [c("f2"), 2], [c("f3"), 3]];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    const fp = fposAt(t, K, 0.8);
    r.set(t, fp);
    const f = F[Math.min(3, Math.round(fp))];
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, 0.3, 1e9, 0.3), { ax: -50 });
    text(vars, varsCard(P, f));
    hud(vars, 1860, 150, 1, { ax: -100 });
  }
  return { W, frame };
}
