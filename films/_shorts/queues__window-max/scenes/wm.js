// wm.js: the Window maximum short's shared set-up and its rig (the Queues film's fair; its 'other track' picture:
// eight score tiles, a coral window of three, a deque of three pads below).
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving towards
// the next, so every push (a tile flies from the row into the deque), every pop (it lifts off), every expiry (it slides
// out of the front) and every window step is a real step of the tracer.
// Arjun (indigo) walks i, Tara (teal) minds the deque's front. Deque tiles show the value; the index sits under the pad.
import { studio, eyebrow, tag, pin, text, tile, bar, frame as wframe } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { fair } from "./fair.js";
import { member, clamp, lerp, E, ramp } from "./cards.js";
import D from "./data.js";

export const F = D.frames, LAST = F.length - 1, N = D.nums.length;
export const G = 1.3, X = (i) => (i - (N - 1) / 2) * G;          // score tile i's x
export const DZ = 3.6, DX = (j) => -1.45 + j * 1.45;              // deque pad j
export function setup(ctx) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: 32 }));
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Window maximum");
  const bd = backdrop(W, { z: -12 });
  const fr = fair(W, { stalls: [[-12, -7], [-7.5, -9], [7.5, -9], [12, -7]] });
  const c = (k, d = 1e9) => cue[k] ?? d;
  return { W, P, cue, DUR, brow, bd, fr, c };
}

export function rig(W) {
  const P = W.P, dark = P.ink === "#F5F5F4", TILE = dark ? "#57524B" : "#E3DED4";
  const nums = D.nums.map((v) => tile(W, String(v), { w: 1.1, h: 0.5, d: 1.0, size: 72, weight: 700 }));
  const nIdx = D.nums.map((_, i) => tag(W, String(i), { font: "mono", size: 44, weight: 600, color: P.ink2, style: `background:${dark ? "rgba(18,17,16,.7)" : "rgba(255,255,255,.85)"};border-radius:10px;padding:0 12px` }));
  const win3 = wframe(W, { color: P.coral });
  const pads = [...Array(D.maxDeque)].map(() => bar(W, { w: 1.3, d: 1.2 }));
  const dq = D.nums.map((v) => tile(W, String(v), { w: 1.05, h: 0.42, d: 1.0, size: 72, weight: 700 }));   // one per index
  const dIdx = [...Array(D.maxDeque)].map(() => tag(W, "", { font: "mono", size: 44, weight: 600, color: P.ink2, style: `background:${dark ? "rgba(18,17,16,.7)" : "rgba(255,255,255,.85)"};border-radius:10px;padding:0 12px` }));
  const dqL = tag(W, `deque <span style="color:${P.ink3}">(indexes)</span>`, { font: "mono", size: 44, weight: 650, color: P.ink2 });
  const tara = member(W, "Tara", "front"), arjun = member(W, "Arjun", "i");
  const roleTint = { focus: P.coral, changed: P.changed, found: P.found };
  const vat = (f, w) => (w ? w : f.window);
  return {
    set(t, fpos, s = {}) {
      const fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = k === LAST ? 0 : fp - k;
      const A = F[k], B = F[Math.min(k + 1, LAST)], shown = F[Math.round(fp)];
      const fade = s.fade ?? 1, rise = s.rise ?? 1;
      // the row
      for (let i = 0; i < N; i++) {
        const role = shown.marks[i];
        const won = s.wave !== undefined && D.frames[LAST].marks[i] === "found" && s.wave > i;
        const gone = role === "discarded" && !won;
        const rk = Array.isArray(rise) ? rise[i] : rise;
        nums[i].set({ x: X(i), z: 0, lift: (1 - rk) * 1.5 + (role === "focus" ? 0.12 : 0), fade: fade * clamp(rk * 2),
          tint: won ? P.found : roleTint[role] ?? (gone ? (dark ? "#3A3633" : "#C9C3B8") : TILE), tintK: won ? 0.5 : roleTint[role] ? 0.45 : 1,
          edge: won ? P.found : roleTint[role] ?? P.edge, color: won ? P.foundInk : gone ? P.ink3 : P.ink, refDist: 13 });
        pin(W, nIdx[i], [X(i), 0.05, 0.9], fade * (s.idxOp ?? 1) * rk, { refDist: 13, minPx: 44 });
      }
      // the window (coral frame), eased between frames
      const wa = vat(A, s.win), wb = vat(B, s.win);
      const w0 = wa ?? wb, w1 = wb ?? wa;
      if (w0) {
        const x0 = lerp(X(w0.start), X(w1.start), u) - 0.68, x1 = lerp(X(w0.end), X(w1.end), u) + 0.68;
        win3.set({ x0, x1, z: 0, h: 1.0, d: 1.25, fade: fade * (s.winOp ?? 1) * (wa ? 1 : u) * (wb ? 1 : 1 - u) });
      } else win3.set({ x0: 0, x1: 0.1, fade: 0 });
      // the deque
      const dOn = s.deque ?? 1;
      pads.forEach((p, j) => p.set({ x: DX(j), z: DZ, h: 0.14, fade: fade * dOn, color: dark ? "#2B2D32" : "#5C6068", edge: dark ? "#6A6F78" : undefined }));
      pin(W, dqL, [DX(D.maxDeque - 1) + 1.0, 0.1, DZ], fade * dOn * (s.dqLabel ?? 1), { refDist: 13, ax: 0 });
      for (let id = 0; id < N; id++) {
        const ja = A.deque.indexOf(id), jb = B.deque.indexOf(id);
        let o = null;
        if (ja >= 0 && (jb >= 0 || u === 0)) o = { x: lerp(DX(ja), DX(jb >= 0 ? jb : ja), u), y: 0.14, z: DZ, op: 1 };
        else if (ja >= 0) {                                       // leaves: off the front (expired) or off the back (popped)
          const front = ja === 0 && B.deque.length && A.deque.length - 1 === B.deque.length && B.deque[0] === A.deque[1];
          o = front ? { x: DX(0) - 1.6 * E.in(u), y: 0.14, z: DZ, op: 1 - u } : { x: DX(ja), y: 0.14 + 1.6 * E.in(u), z: DZ, op: 1 - u, tint: P.ink3 };
        } else if (jb >= 0) {                                     // arrives: flies from its score tile
          const q = E.inOut(u);
          o = { x: lerp(X(id), DX(jb), q), y: 0.6 + Math.sin(Math.PI * q) * 1.6 - 0.46 * q, z: lerp(0, DZ, q), op: clamp(u * 4) };
        }
        const isFront = o && ((jb === 0 && u > 0.5) || (ja === 0 && u <= 0.5));
        const max = isFront && shown.at === "record" || (isFront && s.wave !== undefined);
        if (o) dq[id].set({ x: o.x, y: o.y, z: o.z, fade: fade * dOn * o.op, tint: max ? P.found : o.tint ?? (isFront ? P.teal : TILE), tintK: max ? 0.5 : isFront ? 0.3 : 1,
          edge: max ? P.found : isFront ? P.teal : P.edge, color: max ? P.foundInk : P.ink, refDist: 13 });
        else dq[id].set({ fade: 0 });
      }
      shown.deque.forEach((id, j) => { text(dIdx[j], `i ${id}`); });
      dIdx.forEach((el, j) => pin(W, el, [DX(j), 0.05, DZ + 0.95], fade * dOn * (j < shown.deque.length ? 1 : 0) * (u > 0.2 && u < 0.8 ? 0.3 : 1), { refDist: 13, minPx: 44 }));
      // the cast: Arjun stands behind score tile i; Tara at the deque's front
      const ia = A.cur ?? A.ptr, ib = B.cur ?? B.ptr;
      const ax = ia === null || ia === undefined ? X(0) - 1.6 : lerp(X(ia), X(ib ?? ia), E.inOut(u));
      const cast = s.cast ?? 1;
      arjun.set({ x: ax, z: -1.5, face: 1, fade: fade * cast, hop: s.arjunHop ?? 0, pz: 1.1, nameOp: 0, scale: 1.45, ...(s.arjunAt || {}) });
      tara.set({ x: DX(0) - 2.0, z: DZ, face: 1, fade: fade * cast * (s.taraAt ? 1 : dOn), hop: s.taraHop ?? 0, nameOp: s.nameOp ?? 1, scale: 1.45, ...(s.taraAt || {}) });
    },
  };
}
