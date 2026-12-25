// s05 "Three deep" (frame 15, the root's answer), the SIGNATURE: the answers rise. Amber number tags float up the links
// from the leaves to their parents (15 and 7 give 1 to 20, 9 gives 1 to 3), then 20's 2 floats up to the root, which
// answers "depth 3". The camera cranes round to the side, where a three-notch depth ruler stands beside the tree, and
// the deepest path the trace marks found (3 -> 20 -> 15) lights green against it. Cost from the lesson's worked example
// for this tracer (O(n) time, O(h) space). Tara's line.
import { setup, member, costHtml, dock, moodOf, camRig, ramp, win, clamp, lerp, E, talk, TREE, pill, pin, mono } from "./tk.js";
import { line } from "./lib.js";
import { run } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, fo } = setup(ctx);
  const R = run(W);
  const tara = member(W, "Tara");
  const cost = dock(W);
  const L = D.layout, FIN = D.frames[15];
  const depthOf = (i) => FIN.ann.filter((a) => a.i === i).pop().text.replace("depth ", "");
  const path = L.map((n, i) => (FIN.marks[i] === "found" ? i : -1)).filter((i) => i >= 0).sort((a, b) => L[a].d - L[b].d);
  // rises: each non-root node hands its answer to its parent; leaves first (deepest first), the root's left child with "left"
  const kids = L.map((n, i) => i).filter((i) => L[i].parent !== null).sort((a, b) => L[b].d - L[a].d);
  const tRise = (i) => (L[i].parent === 0 ? (L[i].side === "left" ? c("left") : c("right")) : 0.4 + 0.5 * kids.indexOf(i));
  const tags = kids.map((i) => pill(W, mono(depthOf(i), P.amberInk, 52, 700), { size: 44, style: `border:3px solid ${P.amber}` }));
  // the depth ruler, left of the tree: one notch per level, labelled 1..3
  const deep = Math.max(...L.map((n) => n.d)), y0 = R.r.pos(0)[1], rx = TREE.cx - TREE.span / 2 - 0.9;
  const pole = line(W, [[rx, y0 + 0.5, 0.3], [rx, y0 - deep * TREE.dy - 0.5, 0.3]], { color: P.ink2, r: 0.05 });
  const notch = [...Array(deep + 1)].map((_, d) => line(W, [[rx - 0.35, y0 - d * TREE.dy, 0.3], [rx + 0.35, y0 - d * TREE.dy, 0.3]], { color: P.found, r: 0.06 }));
  const nlab = notch.map((_, d) => pill(W, mono(String(d + 1), P.foundInk, 50, 700), { size: 44 }));
  const tP = [c("path3"), c("path20"), c("path15")];
  const cam = camRig([
    { t: 0, pos: [0.2, 3.1, 14.4], look: [0.0, 2.3, 0] },
    { t: 0.2, pos: [-0.8, 3.0, 14.6], look: [-0.8, 2.4, 0], d: c("deepest", 6) - 0.4 },
    { t: c("deepest", 6) - 0.2, pos: [-5.4, 3.3, 13.6], look: [-1.6, 2.4, 0], d: 3.6, e: E.inOut },
    { t: c("tara", 14) - 0.2, pos: [-4.2, 3.0, 14.4], look: [-1.2, 2.3, 0.4], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.6, { bloom: 0.5 });
    fo.set(t, { fireflies: 0.6 * ramp(t, c("deepest"), 2) });
    const onPath = (i) => { const k = path.indexOf(i); return k >= 0 && t >= tP[k]; };
    R.set(t, 15, { ptrUp: true, ptr: 1 - ramp(t, c("returns") + 0.6, 0.4), stackOp: 1 - ramp(t, 0.2, 0.5), sidesOp: win(t, -1, c("deepest") - 0.4, 0.4),
      annT: (i) => (i === 0 ? c("returns") : -1), ann: (x) => x.startsWith("depth"),
      roleOf: (F, i) => (onPath(i) ? "found" : null), lit: (F, i) => (onPath(i) ? 0.25 : 1),
      linkColor: (i) => (onPath(i) && path.includes(L[i].parent) ? P.found : null),
      scale: (i) => 1 + 0.14 * Math.sin(Math.PI * clamp((t - (path.includes(i) ? tP[path.indexOf(i)] : -9)) / 0.5)) });
    kids.forEach((i, k) => {
      const a = R.r.pos(i), b = R.r.pos(L[i].parent), u = ramp(t, tRise(i), 0.9, E.inOut);
      const low = L[i].parent !== 0; // under 20 the tags stay low, clear of its own "depth" tag; at the root they land beside it (curr sits above)
      const x = lerp(a[0], b[0] + (L[i].side === "left" ? -1 : 1) * (TREE.R + (low ? 0.02 : 0.3)), u), y = lerp(a[1] + TREE.R + (low ? 0.1 : 0.35), b[1] + (low ? -0.52 : 0.15), u);
      pin(W, tags[k], [x, y, 0.5], win(t, tRise(i) - 0.15, tRise(i) + 1.3, 0.2), { refDist: 13 });
    });
    const rk = ramp(t, c("deepest"), 0.8, E.out);
    pole.draw(rk, 1);
    notch.forEach((n, d) => { const k = ramp(t, c("deepest") + 0.25 * d, 0.4); n.draw(k, 1); pin(W, nlab[d], [rx - 0.9, y0 - d * TREE.dy, 0.3], k, { refDist: 13, ax: -100 }); });
    cost.set(costHtml(P), 1880, 140, win(t, c("once"), 1e9, 0.35), { ay: 0, ax: -100 });
    tara.set({ x: 3.4, z: 2.6, face: -1, fade: ramp(t, c("tara") - 1.0, 0.5), nameOp: win(t, c("tara") - 0.4, 1e9, 0.3), hop: talk(t, c("tara"), DUR) });
  }
  return { W, frame };
}
