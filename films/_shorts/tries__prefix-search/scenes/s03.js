// s03 "Follow the letters" (frames 0-7, full pace): the C edge from the root is checked (1, coral) and followed (2,
// teal); then A (3-4); then R (5-6): the node pointer steps down to car; 'letters matched' 0 -> 3. The trace's predict
// on frame 6 (is-word: is 'car' a stored word or only a prefix?), held 2.5 s; the answer, frame 7: a stored word.
import { camRig } from "./lib.js";
import { setup, world, rig, fposAt, ramp, win, clamp } from "./ac.js";
import { hudRun } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c } = setup(ctx);
  const wd = world(W, { seed: 21 }), r = rig(W, wd.T), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: [0.8, 15.6, 11.6], look: [1.2, 0, 0.0] },
    { t: 0.1, pos: [-1.0, 15.0, 11.4], look: [-0.6, 0, 0.0], d: c("f5", 8) },
    { t: c("f6", 10) - 0.3, pos: [-2.0, 13.4, 11.2], look: [-1.4, 0, 0.6], d: 2.6 },
  ]);
  const K = [[0, 0], ...[1, 2, 3, 4, 5, 6, 7].map((k) => [c("f" + k), k])];
  const PATH = D.path;
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    wd.set(t, { mood: 0.3 });
    const fp = fposAt(t, K, 0.6);
    const f = r.frameAt(fp), m = f.vars.matched.length;
    const ans = ramp(t, c("f7"), 0.4);
    r.set(t, fp, { nameOp: 0, text: (id) => (id === "t-" ? "•" : PATH.indexOf(id) > 0 && PATH.indexOf(id) <= m ? D.layout.find((n) => n.id === id).prefix : null),
      ringPop: (id) => (id === "t-car" ? 0.9 * Math.sin(Math.PI * clamp(ans * 2)) * (ans < 1 ? 1 : 0) : 0) });
    h(t, f, { ruleOp: win(t, 0.2, c("p6") - 0.4, 0.3), cntOp: ramp(t, 0.2, 0.4) * (1 - win(t, c("p6") - 0.3, 1e9, 0.3)), qOp: ramp(t, 0.3, 0.4),
      predict: { frame: 6, op: win(t, c("p6") - 0.2, 1e9, 0.3), answered: t > c("f7") } });
  }
  return { W, frame };
}
