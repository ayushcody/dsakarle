// s04 "Collect below" (frames 7-9): the second phase. 'Prefix mode: collect every word below (depth-first)': car itself
// has a ring, so it joins the list (8); then down the D road, card (9). Counter: words found.
import { camRig } from "./lib.js";
import { setup, world, rig, fposAt, ramp } from "./ac.js";
import { hudRun } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c } = setup(ctx);
  const wd = world(W, { seed: 21 }), r = rig(W, wd.T), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: [-2.0, 13.4, 11.2], look: [-1.4, 0, 0.6] },
    { t: 0.2, pos: [-2.4, 13.0, 12.6], look: [-1.6, 0, 1.4], d: c("f9", 6) },
  ]);
  const K = [[0, 7], [c("f8"), 8], [c("f9"), 9]];
  const PATH = D.path, SHOW = new Set([...PATH, ...D.below]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    wd.set(t, { mood: 0.38 });
    const fp = fposAt(t, K, 0.6), f = r.frameAt(fp);
    r.set(t, fp, { nameOp: 0, text: (id) => (id === "t-" ? "•" : SHOW.has(id) && (id !== "t-card" || fp > 8.5) ? D.layout.find((n) => n.id === id).prefix : null) });
    h(t, f, { ruleOp: ramp(t, 0.2, 0.3), cntOp: ramp(t, 0.2, 0.3), found: true, qOp: 0 });
  }
  return { W, frame };
}
