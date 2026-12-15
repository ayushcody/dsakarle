// s03 "First containers" (frames 1-4): walls 1 and 7 ring coral, water to 1 across width 8: area 8 (1); recorded as
// most water (2); the 1 drops and left steps onto the 8 (3); walls 8 and 7, width 7: area 49 (4).
import { camRig } from "./lib.js";
import { setup, rig, fposAt, varsCard, ruleCard, line1, areaHtml, lastMeasure, F, WZ, win, tag, hud, text } from "./tp.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 }), area = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0, 3.2, 17.4], look: [0, 1.3, WZ - 0.4] },
    { t: 0.2, pos: [0.1, 3.1, 17.0], look: [0.1, 1.3, WZ - 0.4], d: c("f4", 8) },
  ]);
  const K = [[0, 0], ...[1, 2, 3, 4].map((n) => [c("f" + n), n])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    const fp = fposAt(t, K, 0.8);
    r.set(t, fp);
    const k = Math.min(4, Math.round(fp)), f = F[k];
    text(rule, ruleCard(P, f.at));
    hud(rule, 840, 120, win(t, 0.2, 1e9, 0.3), { ax: -50 });
    text(vars, varsCard(P, f));
    hud(vars, 1860, 150, 1, { ax: -100 });
    text(area, line1(P, areaHtml(P, lastMeasure(k)), { size: 56, weight: 650, edge: f.at === "measure" ? P.coral : P.rule, bw: 3 }));
    hud(area, 960, 955, win(t, c("f1") - 0.1, 1e9, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
