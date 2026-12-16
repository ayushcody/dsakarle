// hp.js: the Heap sort short's set-up and its rig (the sorting film's veranda world: desk, chalkboard, paper cards).
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next one, so every sift, swap and lift-off on screen is a real tracer step. Like the Stage, two pictures
// of one array: the max-heap as a tree pinned up in front of the chalkboard (node i = index i; only the heap region),
// and the whole array on the desk with the heap bracket (coral) and the sorted tail (found-green). Each paper is
// followed by its value (the preset's six values are all different).
//   i (teal) is the value being sifted (coral focus); child (indigo) is the bigger child it is compared with.
//   extract: the root (the biggest) lifts off the top and trades places with the last heap cell; shrink: it drops out of
//   the tree onto its slot at the back of the array, which turns green.
import { studio, eyebrow, pill, pin, tag, text, clamp, lerp, E, ramp, win, line, frame as winFrame } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { veranda, desk, pcard, arc, board, chalk } from "./desk.js";
import { member } from "./cards.js";
import D from "./data.js";

export const N = D.n, G = 1.15, DY = 0.62, ZN = 0, CW = 0.92, ZT = -0.9;
export const AX = (i) => (i - (N - 1) / 2) * G;
const LX = [0, -2.3, 2.3, -3.45, -1.15, 1.15, 3.45], LY = [3.75, 2.75, 2.75, 1.75, 1.75, 1.75, 1.75];
/** tree node i: bottom-centre of its paper */
export const TP = (i) => [LX[i], LY[i], ZT];
export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: o.fov ?? 32 }));
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Sorting");
  const c = (k, d = 1e9) => cue[k] ?? d;
  return { W, P, cue, DUR, brow, c };
}
export function world(W, o = {}) {
  const bd = backdrop(W, { seed: o.seed ?? 20 }), ver = veranda(W), chk = board(W, { w: 12, h: 5.4 });
  return (t, s = {}) => {
    W.mood({ sun: s.sun ?? 0.2, aperture: 0.0005, bloom: 0.42 }); bd.set(t, { cloudFade: 0.7, glow: s.glow ?? 0 });
    ver.set({ z: -7.5, glow: s.glow ?? 0 });
    chk.set({ x: 0, y: 0, z: -1.6 });
  };
}
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}
/** The tree's label, read from the trace: "as a tree" until the tree first satisfies the max-heap rule (the end of the
 *  build), "max-heap" while the trace maintains it (swap the root out, shrink, sift again), "sorted" on the done frame. */
const isHeap = (tr) => Object.entries(tr).every(([i, v]) => +i === 0 || tr[(+i - 1) >> 1] >= v);
const BUILT = D.frames.findIndex((f) => isHeap(f.tree)), DONE = D.frames.findIndex((f) => f.at === "done"), FIRST_OUT = D.frames.findIndex((f) => f.at === "extract");
if (BUILT < 0 || BUILT >= FIRST_OUT || !isHeap(D.frames[FIRST_OUT - 1].tree)) throw new Error("heap label: the trace's heap is not built before the first extract");
const treeLabel = (i) => (i >= DONE ? "sorted" : i >= BUILT ? "max-heap" : "as a tree");
const where = (m, v) => { for (const [k, x] of Object.entries(m)) if (x === v) return +k; return -1; };

export function rig(W, o = {}) {
  const P = W.P;
  const tbl = desk(W, { w: 8.6, d: 1.5 });
  const vals = [...D.nums].sort((a, b) => a - b);
  const tc = Object.fromEntries(vals.map((v) => [v, pcard(W, { w: CW, h: CW, d: 0.3, size: 80 })]));
  const ac = Object.fromEntries(vals.map((v) => [v, pcard(W, { w: CW, h: CW, d: 0.4, size: 80 })]));
  const slots = D.nums.map(() => pcard(W, { w: CW * 1.08, h: 0.05, d: 1.0 }));
  const idx = D.nums.map((_, i) => tag(W, String(i), { font: "mono", size: 44, weight: 600, color: P.ink3 }));
  const edges = [1, 2, 3, 4, 5].map((i) => { const p = TP((i - 1) >> 1), q = TP(i); return line(W, [[p[0], p[1] + CW / 2, ZT - 0.05], [q[0], q[1] + CW / 2, ZT - 0.05]], { r: 0.035, color: chalk(W), seg: 8 }); });
  const pI = pill(W, "i", { size: 44, weight: 700, font: "mono", color: P.teal, style: `border:3px solid ${P.teal}` });
  const pC = pill(W, "child", { size: 44, weight: 700, font: "mono", color: P.indigo, style: `border:3px solid ${P.indigo}` });
  const bracket = winFrame(W, { color: P.coral });
  const lblN = pill(W, "nums", { size: 44, font: "mono", color: P.ink2 }), lblT = pill(W, "", { size: 44, font: "mono", color: P.ink2 });
  const tara = member(W, "Tara", null), arjun = member(W, "Arjun", null);
  const F = D.frames, LAST = F.length - 1;
  const ROLE = (r) => (r === "focus" ? [P.coral, 0.48] : r === "compare" ? [P.indigo, 0.38] : r === "changed" ? [P.coral, 0.22] : r === "found" ? [P.found, 0.62] : [null, 0]);
  return {
    set(t, fpos, s = {}) {
      const fade = s.fade ?? 1, fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = k === LAST ? 0 : clamp(fp - k), A = F[k], B = F[Math.min(k + 1, LAST)];
      const uu = E.inOut(u), S = u < 0.5 ? A : B, green = s.green ?? -1, treeOp = s.treeOp ?? 1;
      tbl.set({ x: 0, z: ZN, fade });
      for (let i = 0; i < N; i++) {
        const sorted = S.amarks[i] === "found" && (S.at !== "sift" || !(i in S.tree)) || (green >= 0 && green >= i);
        slots[i].set({ x: AX(i), y: DY, z: ZN, fade, tint: sorted ? P.found : P.ink3, tintK: sorted ? 0.85 : 0.25, text: "" });
        pin(W, idx[i], [AX(i), DY + 0.02, ZN + 0.66], fade * (s.idxOp ?? 1), { refDist: 12 });
      }
      for (const v of vals) {
        // the array paper
        const a = A.cells.indexOf(v), b = B.cells.indexOf(v), at = u < 0.5 ? a : b;
        let x = AX(a), y = DY + 0.05, z = ZN;
        if (a !== b) { const up = b < a; const p = arc([AX(a), y, ZN], [AX(b), y, ZN], uu, up ? 0.9 : 0); x = p[0]; y = p[1]; z = ZN + (up ? 0.25 : -0.3) * Math.sin(Math.PI * uu); }
        let [tint, tk] = ROLE(S.amarks[at]);
        if (green >= 0 && green >= at) [tint, tk] = [P.found, 0.62];
        const landing = B.at === "shrink" && A.tree[a] === v && !(a in B.tree); // its tree paper is dropping onto it now
        ac[v].set({ x, y: y + (s.dy ? s.dy(at) : 0), z, fade: fade * (s.show ? s.show(at) : 1) * (landing && u < 0.9 ? 1 - clamp(u / 0.12) : 1), tint, tintK: tk, text: v, refDist: 12, scale: landing ? 1 + 0.12 * Math.sin(Math.PI * clamp((u - 0.6) / 0.4)) : 1 });
        // the tree paper
        const ta = where(A.tree, v), tb = where(B.tree, v);
        let op = 0, p = null, tt = null, tkk = 0;
        if (ta >= 0 && tb >= 0) {
          op = 1;
          if (ta === tb) p = s.rise !== undefined && s.rise < 1 ? arc([AX(ta), DY + 0.05, ZN], TP(ta), E.inOut(clamp(s.rise * 1.6 - ta * 0.12)), 0.8) : TP(ta);
          else {
            const lift = B.at === "extract" && ta === 0;
            const st = lift ? clamp(u / 0.92) : uu;
            p = arc(TP(ta), TP(tb), E.inOut(st), lift ? 1.1 : tb < ta ? 0.35 : 0);
            p = [p[0], p[1], ZT + (tb < ta || lift ? 0.3 : -0.1) * Math.sin(Math.PI * st)];
          }
          const r = S.tmarks[u < 0.5 ? ta : tb]; [tt, tkk] = ROLE(r);
          if (lift(B, ta)) [tt, tkk] = [P.coral, 0.45];
        } else if (ta >= 0) { // shrink: drops out of the tree onto its slot at the back of the array
          const st = clamp((u - 0.05) / 0.85);
          p = arc(TP(ta), [AX(a), DY + 0.05, ZN], E.inOut(st), 0.5); op = st >= 1 ? 0 : 1; [tt, tkk] = [P.found, 0.62 * st];
        } else if (tb >= 0) { p = TP(tb); op = uu; [tt, tkk] = ROLE(B.tmarks[tb]); }
        if (p) tc[v].set({ x: p[0], y: p[1], z: p[2], fade: fade * treeOp * op, tint: tt, tintK: tkk, text: v, refDist: 12 });
        else tc[v].set({ fade: 0, text: "" });
      }
      // tree edges: a parent-child line while the child is in the heap
      edges.forEach((e, n) => { const ci = n + 1, inA = ci in A.tree ? 1 : 0, inB = ci in B.tree ? 1 : 0; e.draw(1, fade * treeOp * 0.85 * (inA && !inB ? 1 - clamp(u / 0.2) : lerp(inA, inB, uu)) * (s.rise !== undefined ? clamp((s.rise - 0.8) / 0.2) : 1)); });
      // the heap bracket on the array
      const wx = (w, side) => (w ? (side ? AX(w.end) + CW / 2 + 0.12 : AX(w.start) - CW / 2 - 0.12) : 0);
      const wa = A.window ?? B.window, wb = B.window ?? A.window;
      const wf = (A.window ? 1 : 0) * (1 - (B.window ? 0 : uu)) + (A.window ? 0 : B.window ? uu : 0);
      bracket.set({ x0: lerp(wx(wa, 0), wx(wb, 0), uu), x1: lerp(wx(wa, 1), wx(wb, 1), uu), y: DY, z: ZN, h: 1.3, d: 1.05, fade: fade * wf * (s.winOp ?? 1) });
      // pointers beside the tree papers
      for (const [nm, el, dx] of [["i", pI, -0.62], ["child", pC, -0.62]]) {
        const ia = A.tptr[nm], ib = B.tptr[nm], has = (ia !== undefined ? 1 : 0) * (1 - (ib !== undefined ? 0 : uu)) + (ia !== undefined ? 0 : ib !== undefined ? uu : 0);
        const ja = ia ?? ib ?? 0, jb = ib ?? ia ?? 0, pa = TP(ja), pb = TP(jb);
        pin(W, el, [lerp(pa[0], pb[0], uu) + dx, lerp(pa[1], pb[1], uu) + CW / 2, ZT], fade * treeOp * (s.ptrOp ?? 1) * has, { refDist: 12, ax: -100 });
      }
      pin(W, lblN, [AX(0) - CW / 2 - 0.15, DY + 0.55, ZN], fade * (s.lblOp ?? 1), { refDist: 12, ax: -100 });
      text(lblT, treeLabel(S.i));
      pin(W, lblT, [TP(0)[0] + CW / 2 + 0.25, TP(0)[1] + CW / 2, ZT], fade * treeOp * (s.lblOp ?? 1), { refDist: 12, ax: 0 });
      const cast = s.cast ?? 1;
      tara.set({ x: -5.0, z: 0.2, pz: 0.5, face: 1, scale: 1.5, fade: fade * cast, hop: s.taraHop ?? 0, nameOp: s.nameOp ?? 1 });
      arjun.set({ x: 5.0, z: 0.2, pz: 0.5, face: -1, scale: 1.5, fade: fade * cast, hop: s.arjunHop ?? 0, nameOp: s.nameOp ?? 1 });
    },
  };
}
function lift(B, ta) { return B.at === "extract" && ta === 0; }
export { E, ramp, win, clamp, lerp, arc };
