// uf.js: the Union-Find short's picture (s01-s06). Each node a village at the trace frame's own position (roots in the
// back row, children in front; positions glide between frames as the Stage's layout changes), a stone arrow from each
// node to its parent (only the arrows the frame has), the parent row docked at the bottom and the groups counter top
// right, all from the trace frame on screen (drawn at a fractional frame position).
import { E, lerp, clamp, village, row, arrow3, dock, counterHtml, mono, D, N } from "./gk.js";

export const SX = 2.6, SZ = 2.8, Z0 = -1.0;
export const at = (p) => [(p[0] - 2.5) * SX, Z0 + p[1] * SZ];
/** every child -> parent pair that ever appears */
export const PAIRS = [...new Set(D.frames.flatMap((f) => f.arrows.map(([a, b]) => `${a}-${b}`)))].map((k) => k.split("-").map(Number));
const has = (F, a, b) => F.arrows.find(([x, y]) => x === a && y === b);

export function pic(W) {
  const P = W.P;
  const V = Object.fromEntries(D.nodes.map((n, k) => [n.i, village(W, { label: n.label, houses: 2, seed: k })]));
  const A = PAIRS.map(() => arrow3(W));
  const pRow = row(W, "parent · node 0 to 5"), cnt = dock(W);
  const NR = { focus: [P.coral, 0.75, 1], compare: [P.indigo, 0.6, 0.8], changed: [P.amber, 0.75, 0.8], visited: [P.teal, 0.3, 0], found: [P.found, 0.65, 0.8], error: [P.error, 0.75, 1] };
  return {
    V,
    /** position of node i at fp */
    posAt(fp, i) { const k = clamp(Math.floor(fp), 0, N - 1), u = E.inOut(clamp(fp - k)), a = at(D.frames[k].pos[i]), b = at(D.frames[Math.min(k + 1, N - 1)].pos[i]); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; },
    /** s: {houses, glow, marks (0 = plain), arrowOp, rowOp, cntOp, node(i) -> extra village state, arrow(a, b) -> extra} */
    set(t, fp, s = {}) {
      const k = clamp(Math.round(fp), 0, N - 1), F = D.frames[k], k0 = clamp(Math.floor(fp), 0, N - 1), u = clamp(fp - k0), A0 = D.frames[k0], B0 = D.frames[Math.min(k0 + 1, N - 1)];
      const mk = s.marks ?? 1;
      D.nodes.forEach((n) => {
        const [x, z] = this.posAt(fp, n.i), m = NR[F.marks[n.i]];
        const st = m && mk > 0.01 ? { tint: m[0], tintK: m[1] * mk, halo: m[2] * mk, haloColor: m[0] } : {};
        V[n.i].set({ x, z, houses: s.houses ?? 0, glow: s.glow ?? 0.1, t, refDist: 13, ...st, ...(s.node ? s.node(n.i, F) : {}) });
      });
      PAIRS.forEach(([a, b], j) => {
        const on = lerp(has(A0, a, b) ? 1 : 0, has(B0, a, b) ? 1 : 0, u), r = has(F, a, b)?.[2];
        const col = r === "changed" ? P.amber : r === "focus" ? P.coral : "#7C6A58";
        A[j].set(this.posAt(fp, a), this.posAt(fp, b), { fade: on * (s.arrowOp ?? 1), color: col, glow: r ? 0.35 : 0, ...(s.arrow ? s.arrow(a, b, F) : {}) });
      });
      const hi = {}; F.arrows.forEach(([a, , r]) => { if (r === "changed") hi[a] = P.amber; });
      if (F.at === "finish") F.parent.forEach((_, i) => (hi[i] = P.found));
      pRow(F.parent, 960, 1045, s.rowOp ?? 0, { hi, cw: 96, edge: F.at === "finish" ? P.found : P.rule });
      const one = F.vars.components === 1;
      cnt.set(counterHtml(P, "groups", String(F.vars.components), { color: one ? P.foundInk : P.ink, edge: one ? P.found : P.rule, sub: F.vars.a !== null ? `pair ${mono(`${F.vars.a}-${F.vars.b}`, P.coralInk, 40)}` : "" }), 1880, 1045, s.cntOp ?? 0, { ax: -100, ay: -100 });
      return F;
    },
  };
}
/** s02 (and the start of s03): the same view aimed further back, so the node row sits below the four-line rules card. */
export const CAM_RULES = { pos: [0, 11.4, 13.6], look: [0, 0, -1.6] };
export const CAM = { pos: [0, 11.0, 13.2], look: [0, 0, 0.4] };
/** The frame on screen at t from keys [[t0, frame], ...], gliding 0.5 s into each new frame (fractional frame position). */
export function fpAt(t, keys, glide = 0.5) { let fp = keys[0][1]; for (const [tk, f] of keys) if (t >= tk) fp = f - 1 + clamp((t - tk) / glide); return Math.max(fp, keys[0][1]); }
