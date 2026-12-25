// memo.js: the Memoization short's rig, in the Recursion film's fair world (fair.js: setup, stall, callNode, rod).
// The site's picture: the call tree (each call where it sits in plain recursion's fib(5) tree, data.js 'plain' + 'pos')
// over the memo row (slots 0-5, index under each slot, a coral 'k' pill on the slot being asked). rig.set(t, fpos, s)
// draws the trace at a FRACTIONAL frame position, so every call, return and save on screen is a real tracer step.
//   active call coral; open calls on the stack pending; returned calls found-green with their answer;
//   a memo slot just written amber ('changed'), a memo hit found-green ('found'); ghosts (calls plain recursion would
//   make under a hit) error red.
import { E, ramp, win, lerp, clamp, tag, pin, pill, text, tile } from "./lib.js";
import { stall, callNode, rod } from "./fair.js";
import { member } from "./cards.js";
import D from "./data.js";

export const TZ = 1.9, G = 1.15, Y0 = 3.95, DY = 0.66, NW = 1.02, NH = 0.46;
export const NX = (j) => D.plain[j].x * G;
export const NY = (j) => Y0 - D.plain[j].d * DY;            // centre of plain node j
export const SX = (s) => (s - 2.5) * 1.02, SW = 0.86, SH = 0.62;
export const CAM_RUN = { pos: [0, 2.9, 13.7], look: [0, 2.6, TZ] };
const F = D.frames, LAST = F.length - 1;
const LEAF = new Set(Object.keys(D.pos).filter((id) => !Object.keys(D.pos).some((o) => D.plain[D.pos[o]].p === D.pos[id])));
const kOf = (j) => D.plain[j].k;

export function rig(W) {
  const P = W.P;
  const st = stall(W, { len: 9 });
  const nodes = D.plain.map((p) => callNode(W, `fib(${p.k})`, { w: NW, h: NH, size: 42 }));
  const rods = D.plain.map(() => rod(W, P.ink3, 0.03));
  const res = D.plain.map(() => pill(W, "", { font: "mono", size: 44, weight: 700, color: P.foundInk, style: `border:2px solid ${P.found};padding:2px 12px` }));
  const slots = [0, 1, 2, 3, 4, 5].map(() => tile(W, "", { w: SW, h: SH, d: 0.5, size: 64, weight: 700 }));
  const idx = slots.map((_, s) => tag(W, String(s), { font: "mono", size: 44, weight: 600, color: P.ink3 }));
  const kp = pill(W, "", { font: "mono", size: 44, weight: 700, color: "#fff", style: `background:${P.coral};border:3px solid ${P.coral}` });
  const memoL = pill(W, "memo", { font: "mono", size: 46, weight: 700, color: P.ink2 });
  const saved = pill(W, "", { size: 44, weight: 700, color: P.error, style: `border:3px solid ${P.error}` });
  const tara = member(W, "Tara", null), arjun = member(W, "Arjun", null);
  return {
    st, D,
    /** the trace frame on screen at fpos */
    frame: (fp) => F[Math.min(Math.round(fp), LAST)],
    /** s: {fade, treeOp, memoOp, cast, taraHop, arjunHop, plain: (j) => {op, status} | null, ghost: {id, grow, fold}, pulse: {slot, k}, stall} */
    set(t, fpos, s = {}) {
      const fade = s.fade ?? 1, fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = k === LAST ? 0 : clamp(fp - k);
      const A = F[k], B = F[Math.min(k + 1, LAST)], uu = E.inOut(u), S = u < 0.5 ? A : B;
      st.set(t, { z: s.stallZ ?? -3.2, fade: s.stall ?? 1, lamps: 0.25 });
      const treeOp = (s.treeOp ?? 1) * fade;
      const resOpAll = s.resOp ?? 1;
      const byPlain = {};
      for (const [id, j] of Object.entries(D.pos)) byPlain[j] = id;
      const g = s.ghost, gset = g ? new Set(D.ghosts[g.id]) : new Set();
      D.plain.forEach((p, j) => {
        const id = byPlain[j];
        let op = 0, status = "pending", value = "", scale = 1, x = NX(j), y = NY(j), resBelow = false;
        if (s.plain) { const q = s.plain(j) || {}; op = q.op ?? 0; status = q.status ?? "pending"; scale = lerp(0.6, 1, clamp(op)); }
        else if (id !== undefined) {
          const inA = A.calls.some((c) => c.id === id), inB = B.calls.some((c) => c.id === id);
          op = (inA ? 1 : 0) + (!inA && inB ? E.out(clamp(u * 1.6)) : 0);
          scale = inA ? 1 : lerp(0.6, 1, E.outBack(clamp(u * 1.4)));
          const c = (S.calls.find((c) => c.id === id) || (inA ? A : B).calls.find((c) => c.id === id));
          if (c) {
            status = c.status === "active" ? "active" : c.status === "returned" ? "returned" : "pending";
            if (c.status === "returned") value = c.result.replace(/\s*\(memo\)/, "").replace("= ", "=");
          }
          resBelow = LEAF.has(id);
        } else if (gset.has(j)) {
          // a ghost: the call plain recursion would make here; grows in, then folds into the hit's box
          const hj = D.pos[g.id], kk = D.ghosts[g.id].indexOf(j);
          const gr = E.outBack(clamp(g.grow * 1.3 - kk * 0.12));
          const fo = E.inOut(clamp(g.fold));
          op = clamp(gr * 1.2) * (1 - fo); status = "error"; scale = lerp(0.5, 1, clamp(gr)) * lerp(1, 0.35, fo);
          x = lerp(NX(j), NX(hj), fo); y = lerp(NY(j), NY(hj), fo);
        }
        op *= treeOp;
        nodes[j].set({ x, y: y - NH / 2 * scale, z: TZ, fade: clamp(op), scale, status, tintK: status === "error" ? 0.45 : 0.3, value: "", refDist: 11.8 });
        if (j > 0) {
          const pj = D.plain[j].p;
          const pop = s.plain ? clamp((s.plain(pj) || {}).op ?? 0) : 1;
          rods[j].set([NX(pj), NY(pj) - NH / 2, TZ - 0.05], [x, y + NH / 2 * scale, TZ - 0.05], 1, clamp(op) * pop, status === "error" ? P.error : status === "returned" ? P.found : P.ink3);
        }
        text(res[j], value);
        pin(W, res[j], resBelow ? [x, y - NH / 2 - 0.05, TZ + 0.3] : [x + NW / 2 + 0.06, y, TZ + 0.3], value ? clamp(op) * resOpAll : 0, { refDist: 11.8, ax: resBelow ? -50 : 0, ay: resBelow ? 0 : -50 });
      });
      // the memo row
      const memoOp = (s.memoOp ?? 1) * fade;
      const ka = A.k, kb = B.k;
      for (let q = 0; q < 6; q++) {
        const va = A.memo[q], vb = B.memo[q], v = vb !== null && vb !== undefined && va === null ? (u > 0.3 ? vb : null) : va;
        const role = S.memoMarks[q];
        const pulse = s.pulse && s.pulse.slot === q ? s.pulse.k : 0;
        const tint = role === "found" || pulse > 0 ? P.found : role === "changed" ? P.changed : v !== null ? P.found : null;
        const tk = role === "found" ? 0.75 : role === "changed" ? 0.8 : v !== null ? 0.22 : 0;
        const pop = va === null && vb !== null && vb !== undefined ? Math.sin(Math.PI * clamp((u - 0.3) / 0.5)) * 0.25 : 0;
        slots[q].set({ x: SX(q), y: 0.02, z: TZ, fade: memoOp, tint, tintK: Math.max(tk, pulse * 0.8), lift: pop + 0.15 * pulse, text: v === null || v === undefined ? "" : String(v), color: P.ink, edge: ka === q || role ? P.coral : undefined, refDist: 11.8 });
        pin(W, idx[q], [SX(q), 0.02, TZ + 0.55], memoOp * (s.idxOp ?? 1) * (1 - (s.kOp ?? 1) * (ka === q && kb === q ? 1 : ka === q ? 1 - uu : kb === q ? uu : 0)), { refDist: 11.8, ay: 0 });
      }
      const kx = ka === null || ka === undefined ? (kb === null || kb === undefined ? 0 : SX(kb)) : kb === null || kb === undefined ? SX(ka) : lerp(SX(ka), SX(kb), uu);
      const kop = (ka !== null && ka !== undefined ? 1 : 0) * (kb !== null && kb !== undefined ? 1 : 1 - uu) + (ka === null || ka === undefined ? (kb !== null && kb !== undefined ? uu : 0) : 0);
      text(kp, `k = ${u < 0.5 ? ka ?? kb : kb ?? ka}`);
      pin(W, kp, [kx, 0.02, TZ + 0.55], memoOp * kop * (s.kOp ?? 1), { refDist: 11.8, ay: 0 });
      pin(W, memoL, [SX(0) - SW / 2 - 0.2, SH / 2, TZ], memoOp * (s.memoLOp ?? 1), { refDist: 11.8, ax: -100 });
      // calls saved by a hit
      if (s.saved) { text(saved, s.saved.html); pin(W, saved, s.saved.at, s.saved.op, { refDist: 11.8 }); } else pin(W, saved, [0, 0, 0], 0);
      const cast = (s.cast ?? 1) * fade;
      tara.set({ x: s.taraX ?? -5.15, z: s.castZ ?? TZ - 0.2, pz: 0.75, face: 1, scale: s.castScale ?? 1.6, fade: cast, hop: s.taraHop ?? 0, nameOp: s.nameOp ?? 1, refDist: 11.8 });
      arjun.set({ x: s.arjunX ?? 5.15, z: s.castZ ?? TZ - 0.2, pz: 0.75, face: -1, scale: s.castScale ?? 1.6, fade: cast, hop: s.arjunHop ?? 0, nameOp: s.nameOp ?? 1, refDist: 11.8 });
    },
  };
}
/** Is plain node j a repeat (its k was already asked earlier in plain call order)? */
export const isRepeat = (j) => kOf(j) >= 2 && D.plain.findIndex((p) => p.k === kOf(j)) !== j;
export { E, ramp, win, lerp, clamp };
