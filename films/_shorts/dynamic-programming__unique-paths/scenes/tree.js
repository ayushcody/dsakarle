// tree.js (Dynamic Programming film only): the plain recursion tree of ways(10) (code/examples.json "tree": 177 calls in
// call order) hanging in the sky over the fort stairs, shared by s03 (it grows and its repeats turn red) and s04 (it
// collapses: every call folds into the stone of the stair it asked about).
import { THREE, clamp, lerp, ramp, E, rng, tag, pill, pin, text } from "./lib.js";
import { layoutTree, callTree, isDark } from "./fort.js";
import D from "./data.js";

export const TREE = { top: 12.2, dy: 0.72, gap: 0.2, z: 1.0, cx: 0.2 };

export function skyTree(W) {
  const P = W.P, nodes = D.tree;
  const L = layoutTree(nodes, { gap: TREE.gap, cx: TREE.cx, top: TREE.top, dy: TREE.dy });
  const ct = callTree(W, nodes.length);
  // repeats: a call whose stair was already asked about earlier in call order (stairs 2 and up)
  const seen = new Set(), repeat = nodes.map((n) => { const r = n.k >= 2 && seen.has(n.k); seen.add(n.k); return r; });
  // labels on the top three levels
  const labelled = nodes.map((n, i) => (n.d <= 3 ? i : -1)).filter((i) => i >= 0);
  const pills = labelled.map((i) => pill(W, `ways(${nodes[i].k})`, { font: "mono", size: nodes[i].d === 0 ? 52 : 44, weight: 700, color: P.ink }));
  const r = rng(7), jit = nodes.map(() => r());
  return {
    nodes, L, repeat, jit,
    /**
     * s: { grow(i) -> 0..1 appear, color(i) -> css colour, pop(i) -> extra scale, fly(i) -> 0..1 progress to its stair,
     *      target(i) -> [x, y, z], fade, labelOp }
     */
    set(t, s) {
      const fade = s.fade ?? 1;
      nodes.forEach((n, i) => {
        const g = clamp(s.grow ? s.grow(i) : 1), f = clamp(s.fly ? s.fly(i) : 0);
        let x = L.X[i], y = L.Y[i], z = TREE.z, sz = L.S[i] * lerp(0.4, 1, E.outBack(g)) * (s.pop ? 1 + s.pop(i) : 1);
        if (f > 0) {
          const [tx, ty, tz] = s.target(i), e = E.inOut(f);
          x = lerp(x, tx, e); y = lerp(y, ty, e) + Math.sin(Math.PI * e) * (0.8 + jit[i] * 0.8); z = lerp(z, tz, e); sz *= lerp(1, 0.6, e);
        }
        const op = g > 0.001 ? fade * clamp(g * 2) * (1 - ramp(f, 0.82, 0.18, E.linear)) : 0;
        ct.set(i, { x, y, z, s: sz, color: s.color ? s.color(i) : P.raised, fade: op, glow: s.glow ? s.glow(i) : 0.12 });
        if (n.p >= 0) {
          const pk = clamp(s.grow ? s.grow(i) : 1);
          const rf = fade * (1 - clamp((s.fly ? Math.max(s.fly(i), s.fly(n.p)) : 0) * 4));
          ct.rod(i, [L.X[n.p], L.Y[n.p] - L.S[n.p] * 0.4, TREE.z], [L.X[i], L.Y[i] + L.S[i] * 0.4, TREE.z], pk, pk > 0 ? rf : 0, n.d < 3 ? 0.035 : 0.018);
        }
      });
      labelled.forEach((i, k) => {
        const g = clamp(s.grow ? s.grow(i) : 1), f = clamp(s.fly ? s.fly(i) : 0);
        if (s.labelColor) pills[k].style.color = s.labelColor(i);
        const lo = s.labelOn ? s.labelOn(i) : (nodes[i].d <= 1 ? 1 : 0);
        pin(W, pills[k], [L.X[i], L.Y[i] + L.S[i] * 0.55 + 0.3, TREE.z + 0.3], fade * (s.labelOp ?? 1) * lo * clamp(g * 2) * (1 - clamp(f * 5)), { refDist: s.refDist ?? 20, minPx: 44 });
      });
    },
  };
}
