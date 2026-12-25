// s05 "Pre-order" (frame 25, done), the SIGNATURE: the camera glides low and round under the lanterns while a found-green
// ribbon traces the walk in the order the trace wrote it (7, 2, 5, 1, 9, 4); each lantern turns green as the ribbon
// reaches it, and the output row turns green. Cost from the lesson template (O(n) time, O(h) space). Arjun's line.
import { setup, member, costHtml, lineHtml, dock, mono, moodOf, camRig, ramp, win, clamp, E, talk, TREE } from "./tk.js";
import { line } from "./lib.js";
import { run } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, fo } = setup(ctx);
  const R = run(W);
  const tara = member(W, "Tara"), arjun = member(W, "Arjun");
  const cost = dock(W), res = dock(W);
  const order = D.result.map((v) => D.layout.findIndex((n) => n.v === v));
  const pts = order.map((i) => { const p = R.r.pos(i); return [p[0], p[1] - TREE.R - 0.12, p[2] + 0.25]; });
  const rib = line(W, pts, { color: P.found, r: 0.075, seg: 240 });
  const tR = c("out", 1.0), tEnd = tR + 3.4;
  const reach = (i) => tR + (3.4 * order.indexOf(i)) / (order.length - 1);
  const cam = camRig([
    { t: 0, pos: [0.4, 3.2, 15.0], look: [0.4, 2.3, 0] },
    { t: 0.4, pos: [4.4, 1.6, 13.2], look: [-0.9, 2.9, 0], d: 4.4, e: E.inOut },
    { t: c("arjun", 12) - 0.4, pos: [2.8, 2.4, 14.6], look: [0.2, 2.4, 0.6], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.6, { bloom: 0.5 });
    fo.set(t, { fireflies: 0.6 * ramp(t, tR, 2) });
    const g = ramp(t, tEnd, 0.4);
    R.set(t, 25, { green: g, lit: (F, i) => (t >= reach(i) ? 0.2 : 1), roleOf: (F, i) => (t >= reach(i) ? "found" : F.marks[i] === "found" ? null : null), stackOp: 1 - ramp(t, 0.2, 0.5), outOp: 1 - ramp(t, tR - 0.3, 0.4) + ramp(t, tEnd, 0.4),
      scale: (i) => 1 + 0.14 * Math.sin(Math.PI * clamp((t - reach(i)) / 0.5)) });
    rib.draw(clamp((t - tR) / 3.4), 1 - ramp(t, c("arjun") - 0.2, 0.6));
    cost.set(costHtml(P), 960, 130, win(t, c("once"), 1e9, 0.35), { ay: 0 });
    tara.set({ x: -6.2, z: 1.6, face: 1, nameOp: 0, fade: 1 - ramp(t, 0.3, 0.6) });
    arjun.set({ x: 4.4, z: 2.8, face: -1, fade: ramp(t, c("arjun") - 1.0, 0.5), nameOp: win(t, c("arjun") - 0.4, 1e9, 0.3), hop: talk(t, c("arjun"), DUR) });
  }
  return { W, frame };
}
