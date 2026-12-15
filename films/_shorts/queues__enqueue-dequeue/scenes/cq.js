// cq.js: the Circular queue short's shared set-up and its belt rig (the Queues film's six-spot sushi belt, fair.js).
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next one, so every plate that drops in or lifts off and every flag step is a real step of the tracer.
// front = the teal flag (Tara's side), back = the indigo flag (Arjun's side); back is drawn unwrapped (5 -> 6 arcs to 0).
import { studio, eyebrow, tag, pin, text, tile } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { belt, fair } from "./fair.js";
import { member, mono, clamp, lerp, E, ramp } from "./cards.js";
import D from "./data.js";

export const F = D.frames, LAST = F.length - 1;
export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: 32 }));
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Circular queue");
  const bd = backdrop(W, { z: -12 });
  const fr = fair(W, { stalls: [[-12, -7], [-7, -9], [7.5, -9], [12, -7]], strings: [[[-13, 3.8, -5], [0, 3.2, -6], [13, 3.8, -5]]] });
  const c = (k, d = 1e9) => cue[k] ?? d;
  return { W, P, cue, DUR, brow, bd, fr, c };
}

/** The belt rig. r.set(t, fpos, {curl, fade, wave, flags, cast, notes, ...}) */
export function rig(W, o = {}) {
  const P = W.P, K = D.K;
  const B = belt(W, { cx: 0, cz: 0 });
  const note = tag(W, "", { size: 44 });
  const tara = member(W, "Tara", null), arjun = member(W, "Arjun", null);
  const ghost = tile(W, "", { w: 1.06, h: 0.42, d: 1.06, size: 84, weight: 700, color: P.error });
  const roleTint = { changed: P.changed, error: P.error, found: P.found };
  return {
    B,
    set(t, fpos, s = {}) {
      const fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = k === LAST ? 0 : fp - k;
      const A = F[k], N = F[Math.min(k + 1, LAST)], shown = F[Math.round(fp)];
      const curl = s.curl ?? 0, fade = s.fade ?? 1;
      const cells = [], plate = [];
      for (let j = 0; j < K; j++) {
        const a = A.cells[j], b = N.cells[j];
        let v = a, p = {};
        if (u > 0 && b !== null && b !== a) { v = b; p = { lift: (1 - E.out(u)) * 1.8, op: clamp(u * 3) }; }          // written: drops in
        else if (u > 0 && a !== null && b === null) { p = { lift: E.in(u) * 1.6, op: 1 - u }; }                     // served: lifts off
        const role = (shown.marks.find((m) => m.index === j) || {}).role;
        const hot = role && roleTint[role] ? win1(t, s.markT ?? -1e9) : 0;
        if (role && roleTint[role]) p = { ...p, tint: roleTint[role], tintK: (role === "changed" ? 0.75 : 0.5) * hot };
        // found-green wave round the belt from the front (s.wave counts slots passed, 0..K)
        if (s.wave !== undefined && v !== null) {
          const order = (j - (shown.front ?? 0) + K) % K;
          if (s.wave > order) p = { ...p, tint: P.found, tintK: 0.55 * clamp(s.wave - order), color: P.foundInk };
        }
        cells.push(v); plate.push(p);
      }
      B.set(t, { curl, cells, plate, fade, idxOp: s.idxOp ?? 1, refDist: 13, flagH: lerp(1.35, 1.2, curl),
        front: lerp(A.front, N.front, u), back: lerp(A.backU, N.backU, u), frontOp: s.flags ?? 1, backOp: s.flags ?? 1 });
      // front and back on one slot: the back flag stands taller, so the two name tags stack instead of overlapping
      const fr0 = lerp(A.front, N.front, u), bk0 = lerp(A.backU, N.backU, u), same = Math.abs((fr0 % K) - (bk0 % K)) < 0.5;
      if (same) {
        const bp = B.pos(bk0, curl, -1.05), hubY = 0.3 * clamp((curl - 0.75) / 0.25);
        B.bk.set({ x: bp.x - bp.nz * 0.42, y: bp.y + hubY, z: bp.z + bp.nx * 0.42, fade: fade * (s.flags ?? 1), t, refDist: 13, h: lerp(1.35, 1.2, curl) + 0.85 });
      }
      // the trace's own annotation for the frame on screen, on the ground in front of its slot
      const n = shown.notes[0];
      if (n && (s.notes ?? 1) > 0) {
        const j = n.target.startsWith("cell:") ? +n.target.slice(5) : shown.front;
        const role = (shown.marks.find((m) => m.index === j) || {}).role;
        const col = role === "error" || n.target.startsWith("ptr") ? P.error : role === "discarded" ? P.teal : P.ink;
        text(note, `<span style="background:${P.raised};border:3px solid ${col};border-radius:14px;padding:4px 18px;font-weight:650;color:${col === P.ink ? P.ink : col}">${n.text}</span>`);
        const q = B.pos(j, curl, 2.05);
        pin(W, note, [q.x, 0.05, q.z], fade * (s.notes ?? 1) * clamp((fp - k < 0.5 ? 1 : 1)) * (u > 0.15 && u < 0.85 ? 0 : 1), { refDist: 13, minPx: 44 });
      } else note.style.opacity = 0;
      // the refused newcomer (frame 'full'): bounces off the front's own slot
      const g = s.ghost ?? 0;
      if (g > 0 && s.ghostV !== undefined) {
        const q = B.pos(shown.front, curl, 0);
        ghost.set({ x: q.x, y: 1.25 + (s.ghostBounce ?? 0), z: q.z, fade: g * fade, text: String(s.ghostV), tint: P.error, tintK: 0.25, edge: P.error, refDist: 13 });
      } else ghost.set({ fade: 0 });
      const cast = s.cast ?? 1;
      tara.set({ x: -5.0, z: 1.5, face: 1, fade: fade * cast, hop: s.taraHop ?? 0, nameOp: s.nameOp ?? 1, ...(s.taraAt || {}) });
      arjun.set({ x: 5.0, z: 1.5, face: -1, fade: fade * cast, hop: s.arjunHop ?? 0, nameOp: s.nameOp ?? 1, ...(s.arjunAt || {}) });
    },
  };
}
const win1 = (t, t0) => (t < t0 ? 0 : 1);
export { mono };
