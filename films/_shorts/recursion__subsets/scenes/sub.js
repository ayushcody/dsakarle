// sub.js: the Subsets short's set-up and its rig (the Recursion film's fair: toy stall, hedge maze of choices).
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next one, so every step of the string on screen is a real tracer step. The maze is the take/skip tree of
// nums [1, 2, 3] (fair.js mazeTree: "take" goes left, "skip" goes right); each frame's fork is the ACTIVE call's choices
// (data.js key), half-way down the "take" path on a 'choose' frame. Between two frames the string end walks the tree
// (up to the common fork, then down), never across the hedges.
//   string + path pill coral (the path), saved groups found-green at the dead ends, fork-row badges 1 / 2 / 3.
import { THREE, tile, pill, pin, text, clamp, lerp, E, ramp, win } from "./lib.js";
import { setup as fairSetup, stall, doll, paintOf, mazeTree, subsetOf, CH } from "./fair.js";
import { member } from "./cards.js";
import D from "./data.js";

export const NUMS = D.nums, STALL_Z = 9.5;
export const MZ = { n: 3, z0: 3.0, dz: -2.45, span: 15.2 };
export function setup(ctx) {
  const s = fairSetup(ctx, { backZ: -12 });
  const cue = ctx.info.cues;
  return { ...s, c: (k, d = 1e9) => cue[k] ?? d };
}
export const fmt = (arr) => (arr.length ? `[${arr.join(", ")}]` : "[ ]");
export const fmtK = (key) => { const s = subsetOf(key, NUMS); return s.length ? `[${s.join(",")}]` : "[ ]"; };
/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps one frame on. */
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}

/** The fair: the toy stall (in front of the maze) with the three numbered dolls. */
export function fairSet(W) {
  const P = W.P, st = stall(W);
  const dolls = NUMS.map((_, k) => doll(W, paintOf(W, k)));
  const badges = NUMS.map((v) => pill(W, `<span style="font-family:'JetBrains Mono',monospace">${v}</span>`, { size: 56, weight: 700, color: P.ink, style: `border:3px solid ${P.edge};padding:2px 22px` }));
  const DX = [-1.5, 0, 1.5];
  return (t, s = {}) => {
    st.set(t, { z: STALL_Z, fade: s.fade ?? 1, lamps: s.lamps ?? 0.2 });
    dolls.forEach((d, k) => d.set({ x: DX[k], y: CH, z: STALL_Z + 0.1, s: 0.44 - k * 0.04, ry: 0.15 - k * 0.15 + (s.wobble ? s.wobble(k) : 0), fade: s.fade ?? 1, ring: s.ring ? s.ring(k) : 0, ringColor: P.coral }));
    badges.forEach((b, k) => pin(W, b, [DX[k], CH + 0.05, STALL_Z + 0.75], (s.badgeOp ? s.badgeOp(k) : 1) * (s.fade ?? 1), { refDist: 7 }));
  };
}

/** The rig. r.set(t, fpos, {fade, cast, wall(i) 0..1, rows, pathOp, ...}) */
export function rig(W, o = {}) {
  const P = W.P;
  const mz = mazeTree(W, { ...MZ, leafSize: 46 });
  const pos = mz.pos;
  const len = (k) => { const a = pos(k.slice(0, -1)), b = pos(k); return Math.hypot(b[0] - a[0], b[2] - a[2]); };
  // fork-row badges: which number each row of forks decides
  const rows = NUMS.map((v) => pill(W, `<span style="font-family:'JetBrains Mono',monospace;font-weight:700">${v}</span>`, { size: 50, weight: 700, color: P.coralInk, style: "padding:2px 18px;border-radius:999px" }));
  // the leftmost fork of each row (the take-everything path)
  const leftX = (d) => pos("1".repeat(d))[0];
  const forkL = [pill(W, "", { size: 46, color: P.ink }), pill(W, "", { size: 46, color: P.ink })];
  const pathP = pill(W, "", { size: 48, weight: 700, color: P.coralInk, style: `border:3px solid ${P.coral}` });
  const tara = member(W, "Tara", null), arjun = member(W, "Arjun", null);
  // the signature wall: one found-green block per saved group, rising out of its dead end
  const wall = D.resultKeys.map((k) => tile(W, fmtK(k), { w: 1.62, h: 0.86, d: 0.34, size: 50, weight: 700 }));
  const F = D.frames, LAST = F.length - 1;
  /** the route of the string end from frame state A to B: [edge key, frac from, frac to] */
  function route(A, B) {
    let L = 0; while (L < A.key.length && L < B.key.length && A.key[L] === B.key[L]) L++;
    const segs = [], down = [];
    for (let d = L + 1; d <= B.key.length; d++) down.push([B.key.slice(0, d), 0, 1]);
    if (B.ext) down.push([B.key + "1", 0, B.ext]);
    if (A.ext) {
      const e = A.key + "1";
      if (L === A.key.length && down.length && down[0][0] === e) down[0][1] = A.ext; // carry on down the same path
      else segs.push([e, A.ext, 0]);
    }
    if (!(A.ext && L === A.key.length && down.length && down[0][0] === A.key + "1")) for (let d = A.key.length; d > L; d--) segs.push([A.key.slice(0, d), 1, 0]);
    return segs.concat(down).filter((s) => s[1] !== s[2] || false);
  }
  function sample(A, B, u) {
    const segs = route(A, B);
    const here = (S) => (S.ext ? { k: S.key + "1", f: S.ext } : { k: S.key, f: 1 });
    if (!segs.length) return here(u < 0.5 ? A : B);
    const ls = segs.map(([k, f0, f1]) => Math.abs(f1 - f0) * len(k)), tot = ls.reduce((a, b) => a + b, 0);
    let d = u * tot;
    for (let i = 0; i < segs.length; i++) {
      if (d <= ls[i] || i === segs.length - 1) { const [k, f0, f1] = segs[i]; return { k, f: lerp(f0, f1, clamp(d / Math.max(1e-6, ls[i]))) }; }
      d -= ls[i];
    }
  }
  return {
    pos, mz,
    set(t, fpos, s = {}) {
      const fade = s.fade ?? 1, fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = k === LAST ? 0 : clamp(fp - k), A = F[k], B = F[Math.min(k + 1, LAST)];
      const uu = E.inOut(u), S = u < 0.5 ? A : B;
      const cur = sample(A, B, uu);
      const fill = (e) => (cur.k === "" ? 0 : e === cur.k ? cur.f : cur.k.startsWith(e) && e.length < cur.k.length ? 1 : 0);
      const savedA = new Set(A.saved), savedB = new Set(B.saved);
      const wallK = s.wall ?? (() => 0);
      mz.set(t, { refDist: s.refDist ?? 19, fade, fill: (e) => fill(e) * (s.stringOp ?? 1),
        leaf: (key) => { const on = savedA.has(key) ? 1 : savedB.has(key) ? uu : 0; const wi = D.resultKeys.indexOf(key);
          return { op: on * (1 - clamp((wi >= 0 ? wallK(wi) : 0) * 2)) * (s.leafOp ?? 1), text: fmtK(key), color: P.foundInk }; } });
      // where the string ends: Tara walks there
      const a = pos(cur.k === "" ? "" : cur.k.slice(0, -1)), b = pos(cur.k), f = cur.k === "" ? 1 : cur.f;
      const p = [lerp(a[0], b[0], f), 0, lerp(a[2], b[2], f)];
      const tp = s.taraAt ?? p;
      const walking = Math.abs(fp - Math.round(fp)) > 0.02 ? 1 : 0;
      tara.set({ x: tp[0], z: tp[2] - 0.15, pz: 0.9, face: s.taraFace ?? 1, scale: s.taraScale ?? 1.35, fade: fade * (s.cast ?? 1), hop: (s.taraHop ?? 0) + 0.05 * Math.abs(Math.sin(t * 9)) * walking, nameOp: s.nameOp ?? 0, refDist: s.castRef ?? 13 });
      const r = pos("");
      arjun.set({ x: r[0] - 1.5, z: r[2] + 0.2, pz: 0.8, face: 1, scale: 1.35, fade: fade * (s.arjunOp ?? 0), hop: s.arjunHop ?? 0, nameOp: s.arjunName ?? 1, refDist: s.castRef ?? 13 });
      // the path (the site's path array) on the ground in front of Tara
      text(pathP, `<span style="font-family:Inter,sans-serif;font-size:0.82em;color:${P.ink2};font-weight:650">path</span> <span style="font-family:'JetBrains Mono',monospace">${fmt(S.path)}</span>`);
      const deep = clamp((MZ.z0 - tp[2]) / -MZ.dz - 2); // near a dead end the pill steps down past the leaf's label
      pin(W, pathP, [tp[0], 0.05, tp[2] + lerp(1.05, 1.95, deep)], fade * (s.pathOp ?? 1), { refDist: s.refDist ?? 19 });
      // fork-row badges at the right (the take paths on the left are walked first); the row being decided is outlined coral
      rows.forEach((el, d) => {
        const hot = (s.rowHot ?? 1) * (S.key.length === d && S.at !== "found" && S.at !== "done" ? 1 : 0);
        el.style.border = `3px solid ${hot ? P.coral : P.edge}`;
        pin(W, el, [-leftX(d) + 1.15, 0.05, MZ.z0 + d * MZ.dz], fade * (s.rows ?? 1), { refDist: s.refDist ?? 19, ax: 0 });
      });
      // the first fork's two ways
      const a1 = pos("1"), a0 = pos("0");
      text(forkL[0], `take <span style="font-family:'JetBrains Mono',monospace;font-weight:700">${NUMS[0]}</span>`); text(forkL[1], `skip <span style="font-family:'JetBrains Mono',monospace;font-weight:700">${NUMS[0]}</span>`);
      pin(W, forkL[0], [(r[0] + a1[0]) / 2 - 0.5, 0.4, (r[2] + a1[2]) / 2], fade * (s.forkOp ?? 0), { refDist: s.refDist ?? 19, ax: -100 });
      pin(W, forkL[1], [(r[0] + a0[0]) / 2 + 0.5, 0.4, (r[2] + a0[2]) / 2], fade * (s.forkOp ?? 0), { refDist: s.refDist ?? 19, ax: 0 });
      // the wall of groups
      wall.forEach((w, i) => {
        const kk = clamp(wallK(i)), lp = pos(D.resultKeys[i]), e = E.outBack(kk);
        w.set({ x: lp[0], y: lerp(-1.0, 0.18, e), z: lp[2] - 0.35, fade: fade * clamp(kk * 4), tint: P.found, tintK: 0.7, color: P.foundInk, refDist: s.wallRef ?? 10 });
      });
      return { p, S };
    },
  };
}
export { E, ramp, win, clamp, lerp };
