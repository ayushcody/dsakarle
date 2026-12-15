// ac.js: the Autocomplete short's set-up, world and rig (the Tries film's forest and signpost trail, world.js copied
// unchanged). The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos)
// moving towards the next one, so every check, step and collect on screen is a real tracer step.
//   The trie is the trace's own nine nodes (layout from code/make_data.py, the site's child order). Roles from the trace:
//   focus (the node / edge being checked) coral, visited (the walked path) teal, found green; the node pointer indigo.
import { studio, pointer, E, ramp, win, clamp, lerp } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, trail, board, moodOf, eyebrow40, phoneProp } from "./world.js";
import { member, fposAt } from "./cards.js";
import D from "./data.js";

export const CX = -0.8, Z0 = -4.2, SX = 2.9, SZ = 2.05;
export const BOARD = { x0: CX - 4.6, x1: CX + 4.6, z0: Z0 - 1.3, z1: Z0 + 4 * SZ + 1.3 };
export const TARA = [CX - 4.9, -3.0];
export function setup(ctx) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }), { fogNear: 36, fogFar: 140 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow40(W, ctx.info.index, ctx.info.title);
  const c = (k, d = 1e9) => cue[k] ?? d;
  return { W, P, cue, DUR, brow, c };
}
/** the forest, the Stage board and the trail/trie. set(t, {mood, mode, board, fire}) */
export function world(W, o = {}) {
  const fo = forest(W, { seed: o.seed ?? 21, noTufts: [CX - 6.4, CX + 5.4, Z0 - 2.2, Z0 + 4 * SZ + 2.2] });
  const bd = board(W);
  const T = trail(W, D.layout, { SX, SZ, z0: Z0, cx: CX, textSize: 44 });
  return { T, set(t, s = {}) { const lan = moodOf(W, s.mood ?? 0.35, { warm: s.warm ?? 0.6 }); fo.set(t, { fireflies: s.fire ?? 0 }); bd.set({ ...BOARD, fade: s.board ?? 1 }); return lan; } };
}
const ROLE = { focus: "focus", visited: "visited", found: "found" };
export function rig(W, T) {
  const P = W.P, F = D.frames, LAST = F.length - 1;
  const ptr = pointer(W, "node", P.indigo, { flat: true, size: 46 });
  const tara = member(W, "Tara", null), arjun = member(W, "Arjun", null), ph = phoneProp(W);
  return {
    frameAt: (fp) => F[Math.round(clamp(fp, 0, LAST))],
    set(t, fpos, s = {}) {
      const fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = k === LAST ? 0 : clamp(fp - k), A = F[k], B = F[Math.min(k + 1, LAST)];
      const uu = E.inOut(u), S = u < 0.5 ? A : B;
      T.set(t, {
        mode: s.mode ?? 1, refDist: s.refDist ?? 14,
        show: () => s.show ?? 1,
        role: s.role ?? ((id) => ROLE[S.marks[id]] ?? null),
        edge: s.edge ?? ((id) => ({ visited: "visited", focus: "focus" }[S.edges[id]] ?? "live")),
        ring: (id) => (S.term.includes(id) ? 1 : 0),
        lit: s.lit ?? (() => 0),
        ringPop: s.ringPop,
        text: s.text ?? ((id) => (id === "t-" ? "•" : null)),
        textOp: s.textOp ?? 1,
      });
      // the node pointer, in front of the node (towards the camera), sliding as the trace moves it
      const pa = A.ptr ?? B.ptr ?? "t-", pb = B.ptr ?? A.ptr ?? "t-", a = T.pos(pa), b = T.pos(pb);
      const has = (A.ptr ? 1 : 0) * (1 - (B.ptr ? 0 : uu)) + (A.ptr ? 0 : B.ptr ? uu : 0);
      ptr.set({ x: lerp(a[0], b[0], uu) - 1.05, z: lerp(a[2], b[2], uu) + 0.15, fade: has * (s.ptrOp ?? 1), refDist: s.refDist ?? 14 });
      const tx = s.taraX ?? TARA[0], tz = s.taraZ ?? TARA[1];
      tara.set({ x: tx, z: tz, pz: 0.75, face: 1, scale: s.taraScale ?? 1.7, fade: s.cast ?? 1, hop: s.taraHop ?? 0, nameOp: s.nameOp ?? 1, refDist: s.castRef ?? 12 });
      ph.set({ x: tx + 0.5, y: 0.82, z: tz + 0.5, scale: 1.7, fade: s.cast ?? 1 });
      arjun.set({ x: s.arjunX ?? CX + 5.0, z: s.arjunZ ?? -3.0, pz: 0.75, face: -1, scale: 1.7, fade: s.arjun ?? 0, hop: s.arjunHop ?? 0, nameOp: s.nameOp ?? 1, refDist: s.castRef ?? 12 });
    },
  };
}
export { fposAt, E, ramp, win, clamp, lerp };
