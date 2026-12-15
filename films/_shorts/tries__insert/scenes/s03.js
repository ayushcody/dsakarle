// s03 "Cat builds a path" (frames 0-10, full pace): cat into the empty trie. No c edge (check, coral), a new node for c
// (amber) and its road, the node pointer steps down (teal path); the same for a and t; frame 10 marks cat's node with
// the ring. Rule card = the frame's Stage anchor; counter = the trace's 'nodes'; the word strip shows c a t.
import { camRig } from "./lib.js";
import { setup, rig, ramp, win } from "./ins.js";
import { hudRun } from "./run.js";

export default function create(ctx) {
  const { W, DUR, brow, c } = setup(ctx);
  const r = rig(W, { seed: 9 }), h = hudRun(W);
  const K = [[0, 0], ...Array.from({ length: 10 }, (_, n) => [c("f" + (n + 1)), n + 1])];
  for (let i = 1; i < K.length; i++) K[i][0] = Math.max(K[i][0], K[i - 1][0] + 0.3);
  const cam = camRig([
    { t: 0, pos: [-1.4, 15.0, 12.0], look: [-1.4, 0, -0.2], cut: true },
    { t: 0.1, pos: [-1.2, 14.6, 11.7], look: [-1.2, 0, -0.3], d: Math.max(3, c("f10", 8) - 0.5) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const { f, Fr } = r.set(t, { K, mode: 1, mood: 0.38 });
    h(t, Fr, f, { ruleOp: ramp(t, 0.15, 0.3), cntOp: ramp(t, 0.15, 0.4), lowOp: ramp(t, 0.3, 0.4), cntScale: 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - c("f2")) / 0.4))) * (t > c("f2") && t < c("f2") + 0.4 ? 1 : 0) });
    void win;
  }
  return { W, frame };
}
