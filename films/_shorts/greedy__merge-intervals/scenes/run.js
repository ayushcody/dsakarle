// run.js: the Merge-intervals short's pictures at a FRACTIONAL trace frame (data.js): the Stage's "intervals" row on
// paper tiles in front (tiles keep their identity and slide when the row is sorted by start); behind it the day lane 0 to
// 20 with the five watch stones hanging over it in row order (the one under test coral, swept ones fade) and the merged
// blocks in the lane (green): a push drops a new block in, an extend stretches the last block's end.
import { tile } from "./lib.js";
import { lane, stone, dust } from "./world.js";
import { pill, pin, clamp, lerp, E, N } from "./tk.js";
import D from "./data.js";

export const LZ = -3.0, TZ = 1.6;
export const CAM_RUN = { pos: [0.0, 6.0, 16.4], look: [0.0, 1.4, -0.8] };
export const GIVEN = D.frames[0].parts[0].cells;
export const parse = (s) => s.split("–").map(Number);
export const X = (i) => (i - 2) * 2.25;
const P0 = (f) => D.frames[f].parts[0];
const MER = (f) => (D.frames[f].parts[1]?.cells ?? []).map(parse);

export function rig(W) {
  const P = W.P;
  const L = lane(W, { h0: 0, h1: 20, HW: 0.62, z: LZ, every: 5 });
  const tiles = GIVEN.map((s) => tile(W, s, { w: 2.05, h: 1.0, d: 0.55, size: 64 }));
  const src = GIVEN.map(() => stone(W, { size: 38 }));
  const blocks = [0, 1, 2].map(() => stone(W, { size: 44 })), dd = [0, 1, 2].map(() => dust(W));
  const ip = pill(W, "i", { font: "mono", size: 46, weight: 700, color: "#fff", style: `background:${P.coral}` });
  const rowY = (r) => L.top + 0.8 + r * 0.5;
  return {
    L, rowY,
    /** s: {fade, rowOp, srcOp, blocks: override [[s, e, k]] } → frame nearest fp */
    set(t, fp, s = {}) {
      const k = clamp(Math.floor(fp + 1e-6), 0, N - 1), u = clamp(fp - k), b = Math.min(k + 1, N - 1), ku = E.inOut(u);
      const Fr = D.frames[u < 0.5 ? k : b], fade = s.fade ?? 1, rowOp = (s.rowOp ?? 1) * fade;
      L.set(t, { fade, open: null, refDist: 14, hours: [0, 5, 10, 15, 20] });
      GIVEN.forEach((nm, q) => {
        const sa = P0(k).cells.indexOf(nm), sb = P0(b).cells.indexOf(nm), slot = lerp(sa, sb, ku);
        const mk = P0(u < 0.5 ? k : b).marks[String(P0(u < 0.5 ? k : b).cells.indexOf(nm))] ?? null;
        const tint = { focus: P.coral, visited: "#C9C2B8", changed: P.amber }[mk] ?? "#F1E8D4";
        tiles[q].set({ x: X(slot), y: 0, z: TZ, fade: rowOp, tint, tintK: 1, color: mk === "focus" ? "#FFFFFF" : mk === "visited" ? "#57524C" : "#1C1917", refDist: 12, lift: mk === "focus" ? 0.18 : 0 });
        const iv = parse(nm);
        src[q].set({ L, s: iv[0], e: iv[1], y: rowY(slot), z: LZ - 0.3, role: mk === "focus" ? "cmp" : "wait", fade: fade * (s.srcOp ?? 1) * (mk === "visited" ? 0.3 : 1), labelOp: mk === "visited" ? 0 : 1, refDist: 14, h: 0.34 });
      });
      const ma = MER(k), mb = MER(b);
      blocks.forEach((bl, m) => {
        const ov = s.blocks?.[m];
        if (ov) { bl.set({ L, s: ov[0], e: ov[1], y: L.top, z: LZ, role: "keep", fade: fade * (ov[2] ?? 1), refDist: 14, h: 0.42, label: ov[3] }); dd[m].set({ x: 0, k: -1 }); return; }
        const A = ma[m], B = mb[m];
        if (!A && !B) { bl.set({ L, s: 0, e: 1, fade: 0 }); dd[m].set({ x: 0, k: -1 }); return; }
        if (!A && B) { // pushed: drops in from the hanging row
          const y = lerp(rowY(P0(b).cells.indexOf(`${B[0]}–${B[1]}`)), L.top, E.in(u));
          bl.set({ L, s: B[0], e: B[1], y, z: LZ, role: "keep", fade: fade * clamp(u * 4), refDist: 14, h: 0.42 });
          dd[m].set({ x: (L.X(B[0]) + L.X(B[1])) / 2, y: L.top, z: LZ, k: (u - 0.7) / 0.6, r: 1.4, sx: 1.6 });
          return;
        }
        const e = lerp(A[1], B[1], ku), lab = u < 0.5 ? `${A[0]}–${A[1]}` : `${B[0]}–${B[1]}`;
        bl.set({ L, s: A[0], e, y: L.top, z: LZ, role: "keep", fade, refDist: 14, h: 0.42, label: lab });
        dd[m].set({ x: 0, k: -1 });
      });
      const pi = Fr.parts[0].ptr.i;
      pin(W, ip, [X(pi ?? 0), 0.02, TZ + 0.95], pi === undefined || pi === null ? 0 : rowOp, { refDist: 12 });
      return Fr;
    },
  };
}
