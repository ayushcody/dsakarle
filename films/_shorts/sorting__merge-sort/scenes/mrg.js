// mrg.js: the Merge sort short's set-up and its rig (the sorting film's veranda world: desk, chalkboard, paper cards).
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next one, so every split, every card into the buffer and every copy back is a real tracer step.
//   nums: eight papers standing on the long desk. buffer: the Stage's 'merged buffer' row, on the floor in front.
//   A split opens a gap after mid (the trace's lo/mid/hi); a copy closes the gaps inside lo..hi.
//   Merge: the left half (lo..mid) is teal (Tara's side), the right half indigo (Arjun's side); i and j ride the fronts,
//   k marks the next free buffer slot. A taken paper flies from its front into slot k and the one left behind goes pale.
import { studio, eyebrow, pill, pin, tag, text, clamp, lerp, E, ramp, win, frame as winFrame } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { veranda, desk, pcard, arc, board } from "./desk.js";
import { member } from "./cards.js";
import D from "./data.js";

export const N = D.n, G = 1.12, GAP = 0.4, DY = 0.62, ZN = 0, ZB = 2.35, CW = 0.94;
/** x of slot s with the boundaries `op` (b -> openness 0..1) open: each open boundary pushes the cards after it right. */
export function X(s, op) {
  let x = (s - (N - 1) / 2) * G, tot = 0;
  for (const [b, k] of Object.entries(op)) { tot += k; if (s > +b) x += GAP * k; }
  return x - (GAP * tot) / 2;
}
export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: o.fov ?? 32 }));
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Sorting");
  const c = (k, d = 1e9) => cue[k] ?? d;
  return { W, P, cue, DUR, brow, c };
}
/** the veranda set: back wall, chalkboard, village beyond */
export function world(W, o = {}) {
  const bd = backdrop(W, { seed: o.seed ?? 20 }), ver = veranda(W), chalk = board(W, { w: 14, h: 4.4 });
  return (t, s = {}) => {
    W.mood({ sun: s.sun ?? 0.2, aperture: 0.0005, bloom: 0.42, ...(s.mood || {}) }); bd.set(t, { cloudFade: 0.7, glow: s.glow ?? 0 });
    ver.set({ z: -7.5, glow: s.glow ?? 0 });
    chalk.set({ x: 0, y: 0, z: -1.6, fade: s.board ?? 1 });
  };
}
/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps one frame on. */
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}
const ROLE = { i: "teal", j: "indigo", mid: "coral", lo: "ink2", hi: "ink2" };

/** The rig. r.set(t, fpos, {fade, cast, sig, green}) */
export function rig(W, o = {}) {
  const P = W.P;
  const tbl = desk(W, { w: 11.4, d: 1.5 });
  const nums = D.nums.map(() => pcard(W, { w: CW, h: CW, d: 0.4, size: 84 }));
  const buf = D.nums.map(() => pcard(W, { w: CW, h: CW, d: 0.4, size: 84 }));
  const fly = D.nums.map(() => pcard(W, { w: CW, h: CW, d: 0.4, size: 84 }));
  const slots = D.nums.map(() => pcard(W, { w: CW * 1.06, h: 0.06, d: 0.9 }));
  const idx = D.nums.map((_, i) => tag(W, String(i), { font: "mono", size: 44, weight: 600, color: P.ink3 }));
  const ptrs = D.nums.map(() => pill(W, "", { size: 44, weight: 700, font: "mono" }));
  const kp = pill(W, "k", { size: 44, weight: 700, font: "mono", color: P.coralInk, style: `border:3px solid ${P.coral}` });
  const win3 = winFrame(W, { color: P.coral });
  const lblN = pill(W, "nums", { size: 44, font: "mono", color: P.ink2 }), lblB = pill(W, "merged", { size: 44, font: "mono", color: P.ink2 });
  const tara = member(W, "Tara", null), arjun = member(W, "Arjun", null);
  const F = D.frames, LAST = F.length - 1;
  const openOf = (f) => Object.fromEntries(f.open.map((b) => [b, 1]));
  return {
    X,
    set(t, fpos, s = {}) {
      const fade = s.fade ?? 1, fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = k === LAST ? 0 : clamp(fp - k), A = F[k], B = F[Math.min(k + 1, LAST)];
      const uu = E.inOut(u);
      // boundaries: openness eases between the two frames
      const op = {}, oa = openOf(A), ob = openOf(B);
      for (const b of new Set([...Object.keys(oa), ...Object.keys(ob)])) op[b] = lerp(oa[b] ?? 0, ob[b] ?? 0, uu);
      tbl.set({ x: 0, z: ZN, fade: fade * (s.desk ?? 1) });
      const W0 = (u < 0.5 ? A : B), wd = W0.window, v = W0.vars;
      const isMerge = ["merge", "take", "drain"].includes(W0.at);
      const copying = B.at === "copy" && u > 0 ? B : null;
      const green = s.green ?? -1; // found-green wave index along nums (0..N)
      for (let i = 0; i < N; i++) {
        const x = X(i, op);
        // the paper in nums: A's value, B's once a copy lands
        let val = A.nums[i], hide = 0;
        let ghost = lerp(A.taken.includes(i) ? 1 : 0, B.taken.includes(i) ? 1 : 0, B.at === "copy" ? 0 : uu);
        const inCopy = copying && i >= copying.vars.lo && i <= copying.vars.hi;
        const cst = inCopy ? clamp((u - (i - copying.vars.lo) * 0.06) / 0.55) : 0;
        if (inCopy && cst >= 1) { val = B.nums[i]; ghost = 0; } else if (inCopy && cst > 0) hide = 1;
        let tint = null, tk = 0.4;
        if (isMerge && wd && i >= v.lo && i <= v.hi) { tint = i <= v.mid ? P.teal : P.indigo; tk = 0.22; }
        if (W0.at === "merge" && (i === v.i || i === v.j)) { tint = P.coral; tk = 0.4; }
        if (W0.at === "base" && wd && i === wd.start) { tint = P.teal; tk = 0.4; }
        if (W0.at === "copy" && wd && i >= wd.start && i <= wd.end) { tint = P.teal; tk = 0.35 * (k === LAST - 1 || B.at === "done" ? 0 : 1); }
        if (green >= 0 && green >= i) { tint = P.found; tk = 0.62; }
        nums[i].set({ x, y: DY + (s.dy ? s.dy(i) : 0), z: ZN, rz: s.rz ? s.rz(i) : 0, fade: fade * (s.show ? s.show(i) : 1) * (hide ? 0 : 1) * lerp(1, 0.38, ghost), tint, tintK: tk, text: val ?? "", color: ghost > 0.5 ? P.ink3 : P.ink, refDist: 12 });
        pin(W, idx[i], [x, DY + 0.02, ZN + 0.62], fade * (s.idxOp ?? 1), { refDist: 12 });
        // the buffer slot and its paper
        slots[i].set({ x, y: 0, z: ZB, fade: fade * (s.bufOp ?? 1) * 0.9, tint: P.ink3, tintK: 0.25, text: "" });
        let bv = A.buf[i], bop = bv === null ? 0 : 1;
        const mv = B.moves.findIndex(([, kk]) => kk === i);
        if (bv === null && B.buf[i] !== null && mv < 0) { bv = B.buf[i]; bop = uu; }
        if (bv !== null && B.buf[i] === null) bop = 1 - uu; // the buffer empties for the next merge
        let btint = null; if (s.sigTint && bv !== null) btint = s.sigTint(i, bv);
        if (copying && i >= copying.vars.lo && i <= copying.vars.hi) bop *= lerp(1, 0.38, clamp(u * 2));
        buf[i].set({ x, y: 0.06, z: ZB, fade: fade * (s.bufOp ?? 1) * bop, tint: btint, tintK: 0.55, text: bv ?? "", color: copying ? P.ink3 : P.ink, refDist: 12 });
        // flights: a taken paper (nums -> buffer) or a copy back (buffer -> nums)
        let fl = null;
        if (mv >= 0 && u > 0) {
          const [src] = B.moves[mv], st = clamp((u - mv * 0.12) / Math.max(0.4, 1 - mv * 0.12));
          const left = src <= B.vars.mid;
          fl = { p: arc([X(src, op), DY + 0.15, ZN + 0.1], [x, 0.06, ZB], E.inOut(st), 1.3), v: B.buf[i], tint: s.sigTint ? s.sigTint(i, B.buf[i], left) : P.coral, on: st < 1 ? 1 : 0, done: st >= 1 };
          if (fl.done) { buf[i].set({ x, y: 0.06, z: ZB, fade: fade * (s.bufOp ?? 1), tint: s.sigTint ? s.sigTint(i, B.buf[i], left) : null, tintK: 0.55, text: B.buf[i], refDist: 12 }); }
        } else if (inCopy) {
          fl = { p: arc([x, 0.06, ZB], [x, DY, ZN], E.inOut(cst), 1.0), v: B.buf[i], tint: green >= 0 ? P.found : P.teal, on: cst > 0 && cst < 1 ? 1 : 0 };
        }
        if (fl) fly[i].set({ x: fl.p[0], y: fl.p[1], z: fl.p[2], fade: fade * fl.on, tint: fl.tint, tintK: 0.55, text: fl.v, refDist: 12 });
        else fly[i].set({ fade: 0, text: "" });
      }
      // the range being worked on: the trace's window
      const wA = A.window, wB = B.window;
      const wx = (w, side) => (w ? (side ? X(w.end, op) + CW / 2 + 0.12 : X(w.start, op) - CW / 2 - 0.12) : 0);
      const wa = wA ?? wB, wb = wB ?? wA;
      const wfade = (wA ? 1 : 0) * (1 - (wB ? 0 : uu)) + (wA ? 0 : wB ? uu : 0);
      win3.set({ x0: lerp(wx(wa, 0), wx(wb, 0), uu), x1: lerp(wx(wa, 1), wx(wb, 1), uu), y: DY, z: ZN, h: 1.32, d: 1.0, fade: fade * wfade * (s.winOp ?? 1) });
      // pointer pills over the papers (lo/mid/hi on a split, i/j on a merge), k under the buffer
      const byIdx = {};
      for (const [nm, ix] of Object.entries(W0.ptr)) (byIdx[ix] ??= []).push(nm);
      ptrs.forEach((el, i) => {
        const names = byIdx[i] ?? [];
        if (names.length) {
          const main = names.includes("mid") ? "mid" : names[0], col = P[ROLE[main]] ?? P.ink2;
          text(el, names.map((nm) => `<span style="color:${nm === "mid" ? P.coralInk : nm === "i" ? P.teal : nm === "j" ? P.indigo : P.ink2}">${nm}</span>`).join(`<span style="color:${P.ink3}"> · </span>`));
          el.style.border = `3px solid ${col}`;
        }
        pin(W, el, [X(i, op), 0.02, ZN + 1.0], fade * (s.ptrOp ?? 1) * (names.length ? 1 : 0) * (1 - (B.moves.length ? Math.sin(Math.PI * u) : 0)), { refDist: 12 });
      });
      const kk = v.k;
      pin(W, kp, [kk !== null && kk !== undefined && kk < N ? X(kk, op) : 0, 0.02, ZB + 0.95], fade * (s.ptrOp ?? 1) * (isMerge && kk < N ? 1 : 0), { refDist: 12 });
      pin(W, lblN, [X(0, op) - CW / 2 - 0.15, DY + 0.55, ZN], fade * (s.lblOp ?? 1), { refDist: 12, ax: -100 });
      pin(W, lblB, [X(0, op) - CW / 2 - 0.15, 0.02, ZB + 0.55], fade * (s.lblOp ?? 1) * (s.bufOp ?? 1), { refDist: 12, ax: -100 });
      const cast = s.cast ?? 1;
      tara.set({ x: -6.3, z: -0.2, pz: 0.5, face: 1, scale: 1.5, fade: fade * cast, hop: s.taraHop ?? 0, nameOp: s.nameOp ?? 1, ...(s.taraAt || {}) });
      arjun.set({ x: 6.3, z: -0.2, pz: 0.5, face: -1, scale: 1.5, fade: fade * cast, hop: s.arjunHop ?? 0, nameOp: s.nameOp ?? 1, ...(s.arjunAt || {}) });
    },
  };
}
export { E, ramp, win, clamp, lerp, arc };
