// pop.js: the Pop short's set-up, world and rig (the Heaps film's clinic: cork board, shelf, the doctor's door).
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next one, so every take, move, swap and stop on screen is a real tracer step. Like the Stage, two pictures
// of one array: the min-heap as a tree of cards on the cork board, and the same heap as an array on the shelf.
//   take -> move: the root card (the smallest) sails across the room through the doctor's door, then the last card jumps
//   into the empty root and the array's last slot folds away. swap: the two cards trade places in both views at once.
//   Marks: focus coral (the moving value, pill i), compare indigo (the child, pill child), changed amber (a swap),
//   found green (the root being called, the card that settled).
import { pill, pin, clamp, lerp, E, ramp, win } from "./lib.js";
import { setup as clinicSetup, room, corkboard, shelf, heapView, arc } from "./clinic.js";
import { member } from "./cards.js";
import D from "./data.js";

export const DOOR = [7.2, 1.6, -2.6];
/** the board shot: root card high under the HUD, the shelf above the bottom strip */
export const BP = [0, 3.7, 14.8], BL = [0, 3.65, 0];
export const bp = (dx = 0, dz = 0, dy = 0) => [BP[0] + dx, BP[1] + dy, BP[2] + dz], bl = (dx = 0, dy = 0, dz = 0) => [BL[0] + dx, BL[1] + dy, BL[2] + dz];
export function setup(ctx, o = {}) {
  const S = clinicSetup(ctx, { seed: o.seed ?? 29 });
  return { ...S, cue: ctx.info.cues };
}
export function world(W, bd) {
  const rm = room(W, { doorX: DOOR[0] }), cork = corkboard(W), sh = shelf(W, { w: 9.6 });
  return (t, s = {}) => {
    W.mood({ sun: s.sun ?? 0.55, aperture: 0.0004, bloom: 0.45 }); bd.set(t, { cloudFade: 0.6, glow: s.glow ?? 0 });
    rm.set({ z: -3, glow: s.glow ?? 0.45, door: s.door ?? 0, sign: s.sign });
    cork.set({}); sh.set({ z: 0.7, y: 0.25, fade: s.shelf ?? 1 });
  };
}
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}

export function rig(W) {
  const P = W.P, F = D.frames, LAST = F.length - 1;
  const H = heapView(W, 7);
  const pI = pill(W, "i", { size: 44, weight: 700, font: "mono", color: P.teal, style: `border:3px solid ${P.teal}` });
  const pC = pill(W, "child", { size: 44, weight: 700, font: "mono", color: P.indigo, style: `border:3px solid ${P.indigo}` });
  const tara = member(W, "Tara", null), arjun = member(W, "Arjun", null);
  const ROLE = { focus: P.coral, compare: P.indigo, changed: P.amber, found: P.found };
  return {
    H,
    /** s: arr, tree, show, green (popped wave), cast, taraHop, arjunHop, nameOp, ptrOp, flyD (fraction of the move spent flying) */
    set(t, fpos, s = {}) {
      const fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = k === LAST ? 0 : clamp(fp - k);
      const A = F[k], B = F[Math.min(k + 1, LAST)], S = u < 0.5 ? A : B;
      let cells = S.cells.slice(), from = {}, p = 1, extra = null, cap = S.cells.length;
      const tint = {};
      for (const [i, r] of Object.entries(S.marks)) tint[i] = ROLE[r] ?? null;
      if (B.at === "move" && u > 0) {
        // the root (green) flies through the door, then the last card jumps into the root
        const fd = s.flyD ?? 0.62, fly = clamp(u / fd), mv = clamp((u - fd) / (1 - fd));
        cap = mv > 0.5 ? B.cells.length : A.cells.length;
        if (mv <= 0) {
          cells = A.cells.slice(); cells[0] = null;
          for (const k2 of Object.keys(tint)) delete tint[k2];
          const q = arc(H.TP(0), DOOR, E.inOut(fly), 1.6);
          extra = { v: A.cells[0], x: q[0], y: q[1], z: q[2] + 0.3 * Math.sin(Math.PI * fly), tint: P.found, fade: 1 - clamp((fly - 0.86) / 0.14) };
        } else {
          cells = B.cells.slice(); from = { 0: A.cells.length - 1 }; p = mv;
          for (const k2 of Object.keys(tint)) delete tint[k2];
          tint[0] = mv > 0.5 ? ROLE[B.marks[0]] : null;
        }
      }
      if (B.at === "swap" && u > 0) {
        const a = A.vars.i, b = B.vars.i; cells = B.cells.slice(); from = { [a]: b, [b]: a }; p = u;
        for (const k2 of Object.keys(tint)) delete tint[k2];
        tint[a] = P.amber; tint[b] = P.amber;
      }
      Object.assign(tint, s.tint || {});
      H.set({ cells, from, p, tint, extra, capShown: cap, cordTint: s.cordTint || {}, tree: s.tree ?? 1, arr: s.arr ?? 1, show: s.show, ashow: s.ashow, refDist: 12, lift: s.lift });
      // the pointers i and child beside the tree cards
      const mvK = B.at === "move" ? clamp((u - (s.flyD ?? 0.62)) / (1 - (s.flyD ?? 0.62))) : 1; // no pointer until the last card has arrived
      const ptrOp = (s.ptrOp ?? 1) * (B.at === "move" ? (mvK > 0.6 ? 1 : 0) : 1);
      const at = (f, nm) => (nm === "i" ? f.vars.i : f.at === "children" || f.at === "compare" ? f.vars.child : null);
      for (const [nm, el, dx, ax] of [["i", pI, -0.78, -100], ["child", pC, 0.78, 0]]) {
        const ia = at(A, nm), ib = at(B, nm);
        const has = (ia !== null && ia !== undefined ? 1 : 0) * (1 - (ib !== null && ib !== undefined ? 0 : E.inOut(u))) + (ia === null || ia === undefined ? (ib !== null && ib !== undefined ? E.inOut(u) : 0) : 0);
        const ja = ia ?? ib ?? 0, jb = ib ?? ia ?? 0, pa = H.TP(ja), pb = H.TP(jb), uu = E.inOut(u);
        pin(W, el, [lerp(pa[0], pb[0], uu) + dx, lerp(pa[1], pb[1], uu) + 0.3, 0.3], ptrOp * has, { refDist: 12, ax });
      }
      const cast = s.cast ?? 1;
      tara.set({ x: -5.2, z: 1.6, pz: 0.9, face: 1, scale: 1.5, fade: cast, hop: s.taraHop ?? 0, nameOp: s.nameOp ?? 1 });
      arjun.set({ x: 5.2, z: 1.6, pz: 0.9, face: -1, scale: 1.5, fade: cast * (s.arjunOp ?? 1), hop: s.arjunHop ?? 0, nameOp: s.nameOp ?? 1 });
    },
  };
}
export { E, ramp, win, clamp, lerp, arc };
