// push.js: the Push short's set-up, world and rig (the Heaps film's clinic: cork board, shelf, the doctor's door).
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next one, so every append, compare, swap and stop on screen is a real tracer step. Like the Stage, two
// pictures of one array: the min-heap as a tree of cards on the cork board, the same heap as an array on the shelf.
//   append: the next value leaves the 'to push' column on the right and flies into the next free slot (tree and array).
//   swap: the two cards trade places in both views at once.
//   Marks: focus coral (the new value, pill i), compare indigo (its parent, pill parent), changed amber (a swap),
//   found green (the card that settled; the root at the end).
import { pill, pin, clamp, lerp, E, ramp, win } from "./lib.js";
import { setup as clinicSetup, room, corkboard, shelf, heapView, pcard, arc } from "./clinic.js";
import { member } from "./cards.js";
import D from "./data.js";

/** the board shot: the root card high under the HUD, the shelf above the bottom strip */
export const BP = [0.4, 3.7, 15.2], BL = [0.4, 3.6, 0];
export const bp = (dx = 0, dz = 0, dy = 0) => [BP[0] + dx, BP[1] + dy, BP[2] + dz], bl = (dx = 0, dy = 0, dz = 0) => [BL[0] + dx, BL[1] + dy, BL[2] + dz];
/** the 'to push' column on the right: j = place in the queue (0 = next) */
export const QP = (j) => [5.0, 4.8 - j * 0.8, 0.35];
export function setup(ctx, o = {}) {
  const S = clinicSetup(ctx, { seed: o.seed ?? 23 });
  return { ...S, cue: ctx.info.cues };
}
export function world(W, bd) {
  const rm = room(W), cork = corkboard(W), sh = shelf(W, { w: 8.6 });
  return (t, s = {}) => {
    W.mood({ sun: s.sun ?? 0.45, aperture: 0.0004, bloom: 0.42 }); bd.set(t, { cloudFade: 0.6, glow: s.glow ?? 0 });
    rm.set({ z: -3, glow: s.glow ?? 0.35, door: s.door ?? 0 });
    cork.set({}); sh.set({ z: 0.7, y: 0.25 });
  };
}
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}
const FLY = 0.8; // the fraction of an append step spent flying from the column to the slot

export function rig(W) {
  const P = W.P, F = D.frames, LAST = F.length - 1, CAP = D.gaugeMax;
  const H = heapView(W, CAP);
  const q = D.values.map(() => pcard(W, { w: 0.72, h: 0.72, d: 0.16, size: 60 }));
  const pQ = pill(W, "to push", { size: 44, color: P.ink2 });
  const pI = pill(W, "i", { size: 44, weight: 700, font: "mono", color: P.teal, style: `border:3px solid ${P.teal}` });
  const pP = pill(W, "parent", { size: 44, weight: 700, font: "mono", color: P.indigo, style: `border:3px solid ${P.indigo}` });
  const tara = member(W, "Tara", null), arjun = member(W, "Arjun", null);
  const ROLE = { focus: P.coral, compare: P.indigo, changed: P.amber, found: P.found };
  const appended = (k) => F.slice(0, k + 1).filter((f) => f.at === "append").length;
  return {
    H,
    /** s: arr, tree, show(i) intro, qShow(j) intro, qOp, cast, taraHop, arjunHop, nameOp, ptrOp, cordTint, tint, lift, slots */
    set(t, fpos, s = {}) {
      const fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = k === LAST ? 0 : clamp(fp - k), uu = E.inOut(u);
      const A = F[k], B = F[Math.min(k + 1, LAST)], S = u < 0.5 ? A : B;
      let cells = S.cells.slice(), from = {}, p = 1, extra = null;
      const tint = {}, show = {}, ashow = {};
      for (const [i, r] of Object.entries(S.marks)) tint[i] = ROLE[r] ?? null;
      // the queue: values not yet appended; the head flies out on an append
      const nA = appended(k), flying = B.at === "append" && u > 0;
      if (flying) {
        const n = B.cells.length - 1, fl = clamp(u / FLY);
        cells = B.cells.slice();
        for (const k2 of Object.keys(tint)) delete tint[k2];
        if (fl < 1) {
          show[n] = 0; ashow[n] = 0;
          const pth = arc(QP(0), H.TP(n), E.inOut(fl), 1.1);
          extra = { v: B.vars.value, x: pth[0], y: pth[1], z: pth[2] + 0.5 * Math.sin(Math.PI * fl), tint: P.coral, fade: 1 };
        } else { tint[n] = P.coral; ashow[n] = clamp((u - FLY) / (1 - FLY) * 1.5); }
      }
      if (B.at === "swap" && u > 0) {
        const a = A.vars.i, b = B.vars.i; cells = B.cells.slice(); from = { [a]: b, [b]: a }; p = u;
        for (const k2 of Object.keys(tint)) delete tint[k2];
        tint[a] = P.amber; tint[b] = P.amber;
      }
      Object.assign(tint, s.tint || {});
      const sh = s.show ? Object.fromEntries(cells.map((_, i) => [i, (show[i] ?? 1) * s.show(i)])) : show;
      H.set({ cells, from, p, tint, extra, capShown: CAP, cordTint: s.cordTint || {}, tree: s.tree ?? 1, arr: s.arr ?? 1, show: sh, ashow, refDist: 12, lift: s.lift, slotFade: s.slots ?? 1 });
      D.values.forEach((v, j) => {
        const qa = j - nA, qb = j - (nA + (flying ? 1 : 0)); // place in the queue now and after this step
        const gone = qa < 0 || (flying && qa === 0);
        const pq = QP(lerp(qa, qb, uu));
        q[j].set({ x: pq[0], y: pq[1] - 0.36, z: pq[2], fade: gone ? 0 : (s.qOp ?? 1) * (s.qShow ? s.qShow(j) : 1), tint: qa === 0 && B.at === "append" ? P.coral : null, tintK: 0.55, text: s.qText && !s.qText(j) ? "" : v, refDist: 12 });
      });
      pin(W, pQ, [QP(0)[0], QP(0)[1] + 0.32, QP(0)[2]], (s.qOp ?? 1) * (nA < D.values.length - 1 ? 1 : nA === D.values.length - 1 ? 1 - (flying ? uu : 0) : 0) * (s.qLbl ?? 1), { refDist: 12, ay: -100 });
      // the pointers i (beside the new value) and parent (beside the card it is compared with)
      const ptrOp = (s.ptrOp ?? 1) * (flying && u < FLY ? 0 : 1);
      const at = (f, nm) => (nm === "i" ? f.ptr : f.at === "compare" ? f.vars.parent : null);
      for (const [nm, el, dx, ax] of [["i", pI, -0.78, -100], ["parent", pP, 0.78, 0]]) {
        const ia = at(A, nm), ib = at(B, nm), ha = ia !== null && ia !== undefined, hb = ib !== null && ib !== undefined;
        const has = ha && hb ? 1 : ha ? 1 - uu : hb ? uu : 0;
        const ja = ha ? ia : ib ?? 0, jb = hb ? ib : ia ?? 0, pa = H.TP(ja), pb = H.TP(jb);
        pin(W, el, [lerp(pa[0], pb[0], uu) + dx, lerp(pa[1], pb[1], uu) - 0.1, 0.3], ptrOp * has, { refDist: 12, ax });
      }
      const cast = s.cast ?? 1;
      tara.set({ x: -5.0, z: 1.6, pz: 0.9, face: 1, scale: 1.5, fade: cast, hop: s.taraHop ?? 0, nameOp: s.nameOp ?? 1 });
      arjun.set({ x: 6.3, z: 1.6, pz: 0.9, face: -1, scale: 1.5, fade: cast * (s.arjunOp ?? 1), hop: s.arjunHop ?? 0, nameOp: s.nameOp ?? 1 });
    },
  };
}
export { E, ramp, win, clamp, lerp, arc };
