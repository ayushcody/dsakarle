// s05 "The photo" (frame 20, done), the SIGNATURE: the lanterns glide out of the tree into three straight rows, one above
// the other, in the trace's result (3; 9, 20; 15, 7); each row turns found-green as it is named, the camera cranes round
// to face them square on, and a flash goes off as the picture is taken. Cost from the lesson's worked example that runs
// this tracer (O(n) time, O(w) space). Arjun's line.
import { setup, member, costHtml, dock, moodOf, camRig, ramp, win, clamp, lerp, E, talk, TREE } from "./tk.js";
import { bump } from "./lib.js";
import { run } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, fo } = setup(ctx);
  const R = run(W);
  const tara = member(W, "Tara"), arjun = member(W, "Arjun");
  const cost = dock(W);
  const where = D.layout.map((n) => { const L = D.result.findIndex((row) => row.includes(n.v)), row = D.result[L], k = row.indexOf(n.v);
    return { L, x: TREE.cx + (k - (row.length - 1) / 2) * 2.1, y: 4.45 - L * 1.75 }; });
  const tm = c("three", 2), tg = [c("three", 2), c("nine", 3), c("fifteen", 4)], tSnap = c("fifteen", 4) + 1.2;
  const cam = camRig([
    { t: 0, pos: [-0.9, 3.9, 16.2], look: [-1.0, 2.55, 0.6] },
    { t: 0.3, pos: [-1.2, 3.0, 15.0], look: [-1.2, 2.75, 0.4], d: 4.6, e: E.inOut },
    { t: c("arjun", 12) - 0.4, pos: [0.8, 3.4, 15.0], look: [-0.4, 2.5, 0.6], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.62, { bloom: 0.5 });
    W._post.flash = bump(t, tSnap, 0.35) * 0.9;
    fo.set(t, { fireflies: 0.6 * ramp(t, tm, 2) });
    const m = ramp(t, tm - 0.6, 1.8, E.inOut);
    R.set(t, 20, { posOf: (i) => { const p = R.r.T.pos(i), w = where[i]; return [lerp(p[0], w.x, m), lerp(p[1], w.y, m), lerp(p[2], 0.6, m)]; },
      linkOp: 1 - m, nullOp: 0.8 * (1 - m), ptr: 0, benchOp: 1 - ramp(t, 0.3, 0.6), sizeOp: 0,
      roleOf: (F, i) => (t >= tg[where[i].L] ? "found" : null), lit: (F, i) => (t >= tg[where[i].L] ? 0.15 : 1),
      scale: (i) => 1 + 0.14 * Math.sin(Math.PI * clamp((t - tg[where[i].L]) / 0.5)), green: ramp(t, tg[2], 0.3) > 0.5 ? 1 : 0, rowsOp: 1 });
    cost.set(costHtml(P), 1880, 140, win(t, c("once"), 1e9, 0.35), { ay: 0, ax: -100 });
    tara.set({ x: -7.4, z: 1.2, face: 1, nameOp: 0, fade: 1 - ramp(t, 0.3, 0.6) });
    arjun.set({ x: 3.4, z: 2.8, face: -1, fade: ramp(t, c("arjun") - 1.0, 0.5), nameOp: win(t, c("arjun") - 0.4, 1e9, 0.3), hop: talk(t, c("arjun"), DUR) });
  }
  return { W, frame };
}
