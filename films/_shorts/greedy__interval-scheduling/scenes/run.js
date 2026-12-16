// run.js: the Meetings short's pictures at a FRACTIONAL trace frame (data.js): the Stage's "intervals" row on paper
// tiles in front (tiles keep their identity and slide when the row is sorted), and behind it the day lane 1 to 4 where
// each kept meeting's stone drops in with a dust ring, the one under test hangs coral, a dropped one lifts red then grey.
// The lane's sunlit open strip starts at the trace's last end.
import { tile } from "./lib.js";
import { lane, stone, dust } from "./world.js";
import { pill, pin, clamp, lerp, E, N } from "./tk.js";
import D from "./data.js";

export const LZ = -3.0, TZ = 1.5, TX = -7.4, TZv = 1.2;
export const CAM_RUN = { pos: [0.2, 5.4, 14.2], look: [0.2, 1.60, -0.8] };
export const GIVEN = D.frames[0].parts[0].cells;           // tile identity: the given order
export const parse = (s) => s.split("–").map(Number);
export const X = (i) => (i - 1.5) * 2.3;
const cellsOf = (f) => D.frames[f].parts[0].cells;
const markOf = (f, name) => { const k = cellsOf(f).indexOf(name); return D.frames[f].parts[0].marks[String(k)] ?? null; };
const keptAt = (name) => D.frames.findIndex((F, f) => f >= 1 && markOf(f, name) === "found");
const droppedAt = (name) => D.frames.findIndex((F, f) => markOf(f, name) === "discarded");

export function rig(W, o = {}) {
  const P = W.P;
  const L = lane(W, { h0: 1, h1: 4, HW: o.HW ?? 2.3, z: LZ });
  const tiles = GIVEN.map((s) => tile(W, s, { w: 2.0, h: 1.1, d: 0.55, size: 74 }));
  const st = GIVEN.map(() => stone(W, { size: 44 })), dd = GIVEN.map(() => dust(W));
  const ip = pill(W, "i", { font: "mono", size: 48, weight: 700, color: "#fff", style: `background:${P.coral}` });
  const rowY = (r) => L.top + 0.75 + r * 0.55;
  return {
    L, rowY,
    /** s: {fade, rowOp (front tiles), keepZ} → the frame nearest fp */
    set(t, fp, s = {}) {
      const k = clamp(Math.floor(fp + 1e-6), 0, N - 1), u = clamp(fp - k), b = Math.min(k + 1, N - 1), ku = E.inOut(u);
      const Fr = D.frames[u < 0.5 ? k : b], fade = s.fade ?? 1, rowOp = (s.rowOp ?? 1) * fade;
      const le = Fr.vars.last_end;
      L.set(t, { fade, open: typeof le === "number" ? le : 1, openK: 1, refDist: 13 });
      GIVEN.forEach((nm, q) => {
        const sa = cellsOf(k).indexOf(nm), sb = cellsOf(b).indexOf(nm), slot = lerp(sa, sb, ku);
        const mk = markOf(u < 0.5 ? k : b, nm);
        const tint = { found: P.found, compare: P.coral, discarded: "#9C958E", changed: P.amber }[mk] ?? "#F1E8D4";
        const white = mk === "found" || mk === "compare";
        tiles[q].set({ x: X(slot), y: 0, z: TZ, fade: rowOp, tint, tintK: 1, color: white ? "#FFFFFF" : mk === "discarded" ? "#3A3633" : "#1C1917", refDist: 12,
          lift: mk === "compare" ? 0.18 : 0, rx: mk === "discarded" ? -0.12 : 0 });
        // the lane: kept stones drop in; the one under test hangs coral; dropped lifts red, then grey
        const iv = parse(nm), r = cellsOf(b).indexOf(nm), ka = keptAt(nm), da = droppedAt(nm);
        let y = rowY(lerp(sa, sb, ku)), role = mk === "compare" ? "cmp" : "wait", z = LZ - 0.2, dk = -1;
        if (ka >= 0 && fp >= ka - 1) {
          const g = clamp(fp - (ka - 1)); // 0..1 across the keep step
          if (fp >= ka) { y = L.top; role = "keep"; z = LZ; } else { y = lerp(rowY(r), L.top, E.in(g)); role = "cmp"; }
          dk = (fp - (ka - 1) - 0.55) / 0.9;
        }
        if (da >= 0 && fp >= da - 0.5) { const g = clamp(fp - da + 0.5); role = fp >= da + 1 ? "gone" : "drop"; y = rowY(r) + 0.5 * E.out(g); }
        st[q].set({ L, s: iv[0], e: iv[1], y, z, role, fade, refDist: 13, h: 0.4 });
        dd[q].set({ x: (L.X(iv[0]) + L.X(iv[1])) / 2, y: L.top, z: LZ, k: dk, r: 1.4, sx: 1.6 });
      });
      const pi = Fr.parts[0].ptr.i;
      pin(W, ip, [X(pi ?? 0), 0.02, TZ + 0.95], pi === undefined || pi === null ? 0 : rowOp, { refDist: 12 });
      return Fr;
    },
  };
}
