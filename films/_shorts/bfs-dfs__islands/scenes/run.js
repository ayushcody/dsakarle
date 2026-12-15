// run.js: the Number-of-islands short's pictures, on one spot and cell size so one folds into the other.
//   rig(W)    the Stage's grid (valley stageGrid: water blue, land sand, labelled land green with its letter), the scan
//             (teal ring) and the popped cell (coral ring), and the stack as a short pile of paper tiles at the right, all
//             at a FRACTIONAL trace frame (a push drops a tile on the pile; a pop flies the top tile back to its cell).
//   field(W)  the flooded paddy field of the same shape (valley plot "field": land = raised earth blocks), with a green
//             turf and a letter flag that can grow on each island.
import { tile } from "./lib.js";
import { stageGrid, plot, dark } from "./valley.js";
import { pill, pin, clamp, lerp, ramp, E, N } from "./tk.js";
import D from "./data.js";

export const CS = 1.55, GX = -1.4, GZ = -1.3, SXP = 3.9, SZP = -0.9;
export const CAM_RUN = { pos: [0.0, 11.6, 11.6], look: [0.0, -0.3, -2.4] };
export const TX = -6.9, TZ = 0.6;
const G0 = (f) => f.parts[0], S0 = (f) => f.parts[1];
export const ROWS0 = D.input.rows;                         // "11000", ...
export const LAND = []; ROWS0.forEach((r, i) => [...r].forEach((ch, j) => { if (ch === "1") LAND.push(`${i},${j}`); }));
const FINAL = G0(D.frames[N - 1]).rows;
export const LETTER = Object.fromEntries(LAND.map((k) => { const [r, c] = k.split(",").map(Number); return [k, FINAL[r][c]]; }));
export const ISLANDS = [...new Set(LAND.map((k) => LETTER[k]))]; // in count order (A, B, C, D)
// the frame on which each island is counted
export const COUNTED_AT = Object.fromEntries(ISLANDS.map((L, i) => [L, D.frames.findIndex((f) => f.vars.count === i + 1)]));
const key = (s) => s.replace(/[()]/g, "");

export function rig(W) {
  const P = W.P;
  const G = stageGrid(W, ROWS0.map((r) => r.replace(/[01]/g, ".")), { cs: CS, cx: GX, cz: GZ, size: 64 });
  const pile = [0, 1, 2].map(() => tile(W, "", { w: 1.6, h: 0.62, d: 1.1, size: 50 }));
  const cap = pill(W, "stack", { size: 44, color: P.ink2 });
  const WATER = dark(W) ? "#3E6C9A" : "#5B90C8", SAND = dark(W) ? "#B0965E" : "#D9BC82", LAB = dark(W) ? "#5E9C6E" : "#A8D3B2";
  return {
    G,
    set(t, fp, s = {}) {
      const k = clamp(Math.floor(fp + 1e-6), 0, N - 1), u = clamp(fp - k), A = D.frames[k], B = D.frames[Math.min(k + 1, N - 1)];
      const Fr = u < 0.5 ? A : B, g = G0(Fr), fade = s.fade ?? 1;
      const vals = g.rows.map((row) => row.map((v) => v));
      const tint = {}, lc = {};
      g.rows.forEach((row, r) => row.forEach((v, c) => {
        const kk = `${r},${c}`;
        tint[kk] = v === "0" ? WATER : v === "1" ? SAND : (s.green ? P.found : LAB);
        lc[kk] = v === "0" ? "#FFFFFF" : v === "1" ? "#5A3E12" : (s.green ? "#FFFFFF" : "#173F25");
      }));
      Object.entries(g.marks).forEach(([kk, r]) => { if (r === "changed") tint[kk] = P.amber; });
      const rings = [];
      if (g.ptr.scan && !s.green) rings.push({ key: g.ptr.scan, color: P.teal });
      if (g.ptr.cur && !s.green) rings.push({ key: g.ptr.cur, color: P.coral });
      const lift = {}; if (g.ptr.cur) lift[g.ptr.cur] = 0.12;
      G.set({ fade, vals, tint, labelColor: lc, rings, lift, refDist: s.refDist ?? 13, digits: 1 });
      // the stack: a pile of tiles at the right; pushes drop on, pops fly back to their cell
      const a = S0(A).items, b = S0(B).items, ku = E.inOut(u);
      const sp = (i) => [SXP, 0.1 + i * 0.66, SZP];
      pile.forEach((tl, i) => {
        let it = null, p = null, op = 1;
        if (i < b.length && i < a.length && a[i] === b[i]) { it = b[i]; p = sp(i); }
        else if (i < b.length && (i >= a.length || a[i] !== b[i])) { it = b[i]; const q = sp(i); p = [q[0], q[1] + 2.2 * (1 - ku), q[2]]; op = clamp(u * 3); } // pushed
        else if (i < a.length) { it = a[i]; const q = sp(i), c = G.pos(key(it)); p = [lerp(q[0], c[0], ku), lerp(q[1], 1.2, ku) + Math.sin(Math.PI * ku), lerp(q[2], c[2], ku)]; op = 1 - clamp((u - 0.75) / 0.25); } // popped
        if (it === null) { tl.set({ fade: 0 }); return; }
        tl.set({ x: p[0], y: p[1], z: p[2], fade: fade * op * (s.stackOp ?? 1), tint: SAND, tintK: 0.6, text: it, color: P.ink, refDist: 13 });
      });
      pin(W, cap, [SXP, 0.1, SZP + 1.1], fade * (s.stackOp ?? 1), { refDist: 13 });
      return Fr;
    },
  };
}

export function field(W) {
  const P = W.P;
  const F = plot(W, ROWS0.map((r) => r.replace(/1/g, "#").replace(/0/g, ".")), { kind: "field", cs: CS, cx: GX, cz: GZ });
  const turf = LAND.map(() => tile(W, null, { w: CS * 0.96, h: 0.12, d: CS * 0.96 }));
  const flags = ISLANDS.map((L) => pill(W, L, { font: "mono", size: 60, weight: 800, color: "#fff", style: `background:${P.found};border:3px solid #fff` }));
  const wet = Object.fromEntries(ROWS0.flatMap((r, i) => [...r].map((ch, j) => [`${i},${j}`, ch])).filter(([, ch]) => ch === "0"));
  return {
    F,
    /** s: {fade, flood(t0) water arrival start, isl(L) 0..1 (turf + flag grown on island L)} */
    set(t, s = {}) {
      const fade = s.fade ?? 1, t0 = s.flood ?? -10;
      const arrive = Object.fromEntries(Object.keys(wet).map((kk) => { const [r, c] = kk.split(",").map(Number); return [kk, t0 + 0.12 * (r + c)]; }));
      F.set(t, { fade, arrive, refDist: 16 });
      LAND.forEach((kk, i) => {
        const g = s.isl ? s.isl(LETTER[kk]) : 0, p = F.pos(kk);
        turf[i].set({ x: p[0], y: 0.68, z: p[2], fade: fade * clamp(g * 3), tint: P.found, tintK: 1, scale: lerp(0.4, 1, E.outBack(clamp(g))) });
      });
      ISLANDS.forEach((L, j) => {
        const cells = LAND.filter((kk) => LETTER[kk] === L).map((kk) => F.pos(kk));
        const cx = cells.reduce((m, q) => m + q[0], 0) / cells.length, cz = cells.reduce((m, q) => m + q[2], 0) / cells.length;
        const g = s.isl ? s.isl(L) : 0;
        pin(W, flags[j], [cx, 1.6 + 0.3 * E.outBack(clamp(g)), cz - 0.4], fade * clamp(g * 2), { refDist: 14, scale: 1.25 });
      });
    },
    centre(L) { const cells = LAND.filter((kk) => LETTER[kk] === L).map((kk) => F.pos(kk)); return [cells.reduce((m, q) => m + q[0], 0) / cells.length, 0, cells.reduce((m, q) => m + q[2], 0) / cells.length]; },
  };
}
void ramp;
