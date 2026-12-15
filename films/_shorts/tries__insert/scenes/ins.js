// ins.js: the Insert words short's set-up, world and rig (the Tries film's forest and signpost trail, world.js).
// The rig draws the trace (data.js) at a time-keyed frame list K = [[time, frame], ...]: every node, road, ring and the
// node pointer on screen is the trace frame that is on at time t; a new node pops in (amber) on the frame that creates
// it, the walked road glows teal, the road being checked coral, a word node gets its ring on its 'mark' frame.
// mode 0 = the signpost trail (posts, lanterns, letter signs), 1 = the Stage's trie picture on the kraft board.
import { E, ramp, win, lerp, clamp, studio, tile, pointer } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, trail, board, moodOf, eyebrow40, dark } from "./world.js";
import { member } from "./cards.js";
import D from "./data.js";

export const CX = -0.4, Z0 = -4.0, SX = 2.9, SZ = 1.95;
export function setup(ctx) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }), { fogNear: 36, fogFar: 140 });
  const info = ctx.info, cue = info.cues;
  return { W, P: W.P, DUR: info.dur, c: (k, d = 1e9) => cue[k] ?? d, brow: eyebrow40(W, info.index, info.title) };
}
/** frame on at time t from K = [[time, frame], ...] (K sorted), and when it started */
export function frameAt(t, K) {
  let k = 0;
  for (let i = 0; i < K.length; i++) if (t >= K[i][0]) k = i;
  return { f: K[k][1], t0: K[k][0], prev: k > 0 ? K[k - 1][1] : K[k][1], k };
}
const F = D.frames;
export function rig(W, o = {}) {
  const P = W.P;
  const fo = forest(W, { seed: o.seed ?? 9, clear: [-9, 9, -8.5, 12], noTufts: [-8.5, 7.5, -8.2, 6.2] });
  const T = trail(W, D.layout, { SX, SZ, z0: Z0, cx: CX });
  const bd = board(W);
  const wt = D.words.map((w) => tile(W, w, { w: 1.8, h: 0.75, d: 0.34, font: "mono", size: 56, weight: 700 }));
  const ptr = pointer(W, "node", P.indigo, { flat: true, size: 46 });
  const tara = member(W, "Tara", null), arjun = member(W, "Arjun", null);
  const born = {}; F.forEach((f, i) => f.nodes.forEach((id) => { if (!(id in born)) born[id] = i; }));
  const ringAt = {}; F.forEach((f, i) => f.term.forEach((id) => { if (!(id in ringAt)) ringAt[id] = i; }));
  return {
    T, fo,
    /** s: {K, mode, mood, board, cast, words, roles: false (plain), shared (0..1 signature glow), lit(id), letterOp, ...} */
    set(t, s = {}) {
      const lan = moodOf(W, s.mood ?? 0.38);
      fo.set(t);
      const K = s.K ?? [[0, 0]], { f, t0 } = frameAt(t, K), Fr = F[f];
      const tOf = (fi) => { const e = K.find((q) => q[1] === fi); return e ? e[0] : fi < K[0][1] ? -1e9 : 1e9; };
      const mode = s.mode ?? 1;
      bd.set({ x0: CX - 6.2, x1: CX + 4.3, z0: Z0 - 1.3, z1: Z0 + 4 * SZ + 1.3, fade: s.board ?? mode });
      const roles = s.roles !== false, sh = s.shared ?? 0;
      const isShared = (id) => (D.sharedRoads[id] ?? 0) > 0;
      T.set(t, {
        mode, refDist: s.refDist ?? 15,
        show: (id) => (s.show ? s.show(id) : 1) * (Fr.nodes.includes(id) ? (born[id] > K[0][1] ? ramp(t, tOf(born[id]), 0.5, E.outBack) : 1) : 0),
        role: (id) => (sh > 0.5 && isShared(id) ? "visited" : roles ? ({ focus: "focus", visited: "visited", changed: "changed", found: "found" }[Fr.marks[id]] ?? null) : (Fr.at === "done" || s.found) && Fr.term.includes(id) ? "found" : null),
        edge: (id) => (sh > 0.02 ? (isShared(id) ? "visited" : "live") : roles ? ({ visited: "visited", changed: "changed", focus: "focus" }[Fr.edges[id]] ?? "live") : "live"),
        edgeDraw: (id) => (born[id] > K[0][1] ? ramp(t, tOf(born[id]), 0.5) : 1),
        ring: (id) => (Fr.term.includes(id) ? (ringAt[id] > K[0][1] ? ramp(t, tOf(ringAt[id]), 0.6, E.outBack) : 1) : 0),
        ringPop: (id) => (s.ringPop ? s.ringPop(id) : 0),
        lit: (id) => (s.lit ? s.lit(id) : dark(W) ? 1 : 0.15 * lan),
        letterOp: () => s.letterOp ?? 1,
        text: (id) => (id === "t-" ? "•" : null),
      });
      // the node pointer (frames that have one)
      const pv = F[Math.max(0, f - 1)].ptr ?? "t-", a = T.pos(f > K[0][1] ? pv : Fr.ptr ?? "t-"), b = T.pos(Fr.ptr ?? pv), mv = ramp(t, t0, 0.45);
      ptr.set({ x: lerp(a[0], b[0], mv), z: lerp(a[2], b[2], mv) + 0.95, fade: (s.ptrOp ?? 1) * (Fr.ptr ? 1 : 1 - ramp(t, t0, 0.4)), refDist: 15 });
      // the four words, waiting at the left: the current one lifts (coral), the stored ones turn green
      const wi = D.words.indexOf(Fr.vars.word), wOp = s.words ?? 1;
      wt.forEach((tl, i) => {
        const cur = i === wi && Fr.at !== "done" && s.roles !== false, done = Fr.at === "done" || (wi >= 0 && i < wi) || (i === wi && Fr.at === "mark");
        const w = D.words[i], hi = s.hiFirst ? s.hiFirst(i) : 0;
        tl.set({ x: CX - 5.0, z: Z0 + 0.2 + i * 1.6, y: 0, lift: (cur ? 0.25 : 0) + (s.wordY ? s.wordY(i) : 0), fade: wOp * (s.wordShow ? s.wordShow(i) : 1),
          text: hi > 0.01 ? `<span style="color:${P.coralInk};${hi > 0.5 ? "text-decoration:underline;text-decoration-thickness:5px" : ""}">${w[0]}</span>${w.slice(1)}` : w,
          tint: cur ? P.coral : done && s.roles !== false ? P.found : dark(W) ? "#E8DCC2" : P.raised, tintK: 1, color: (cur || (done && s.roles !== false)) ? "#FFFFFF" : "#1C1917", refDist: 12 });
      });
      const cast = s.cast ?? 0;
      tara.set({ x: s.taraX ?? -7.6, z: s.taraZ ?? 3.6, pz: 0.9, face: 1, scale: 1.6, fade: cast, hop: s.taraHop ?? 0, nameOp: s.nameOp ?? 1 });
      arjun.set({ x: s.arjunX ?? 5.4, z: s.arjunZ ?? 3.0, pz: 0.9, face: -1, scale: 1.6, fade: s.arjunCast ?? cast, hop: s.arjunHop ?? 0, nameOp: s.nameOp ?? 1 });
      return { f, Fr, t0 };
    },
  };
}
export { E, ramp, win, lerp, clamp };
