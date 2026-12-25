// run.js: the BFS-on-a-grid short's pictures. Both stand on the same spot and cell size, so one can fold into the other.
//   rig(W)    the Stage's grid (valley stageGrid) + the queue trough (valley queueRow) at a FRACTIONAL trace frame: stamps,
//             roles, the popped cell (coral ring), the neighbour being checked (indigo ring, red for a wall or a stamped cell),
//             cells sliding into the queue from their cell and flying out of its front.
//   paddy(W)  the rice field of the same shape (valley plot "field"), the sluice gate at S, and the found-green path.
import { THREE, bar } from "./lib.js";
import { stageGrid, queueRow, outline, plot, string, wood, woodTop, dark } from "./valley.js";
import { pill, pin, clamp, lerp, ramp, E, N } from "./tk.js";
import D from "./data.js";

export const ROWS = D.input.rows;
export const CS = 1.75, GX = 0, GZ = -1.6;
export const TX = -5.3, TZ = 0.9; // Tara beside the grid in the run
export const CAM_RUN = { pos: [0, 12.2, 11.2], look: [0, -0.4, -3.0] };
const G0 = (f) => f.parts[0], Q0 = (f) => f.parts[1];
export const KEYS = [...new Set(D.frames.flatMap((f) => Q0(f).cells))];
export const LAST = D.frames[N - 1];
export const DIST = G0(LAST).rows; // the final distance table
export const PATH = Object.entries(G0(LAST).marks).filter(([, r]) => r === "found").map(([k]) => k);
// order the path from S to E by distance (each step is one more)
PATH.sort((a, b) => (dv(a) ?? 0) - (dv(b) ?? 0));
function dv(k) { const [r, c] = k.split(",").map(Number); const v = DIST[r][c]; return v === "S" ? 0 : v === "E" ? D.result : v; }
export { dv };

export function rig(W, o = {}) {
  const P = W.P;
  const G = stageGrid(W, ROWS, { cs: CS, cx: GX, cz: GZ, size: 70 });
  const Q = queueRow(W, { n: Math.max(...D.frames.map((f) => Q0(f).cells.length)), gap: 1.9, cx: 0.5, z: GZ + 4.2, keys: KEYS });
  const chk = outline(W);
  const ROLE = { focus: P.coral, compare: P.indigo, changed: P.amber, found: P.found, visited: dark(W) ? "#9C9488" : "#C9C0B0" };
  return {
    G, Q,
    set(t, fp, s = {}) {
      const k = clamp(Math.floor(fp + 1e-6), 0, N - 1), u = clamp(fp - k), A = D.frames[k], B = D.frames[Math.min(k + 1, N - 1)];
      const Fr = u < 0.5 ? A : B, g = G0(Fr), fade = s.fade ?? 1;
      const tint = {};
      Object.entries(g.marks).forEach(([key, r]) => { if (ROLE[r]) tint[key] = ROLE[r]; });
      if (s.green) PATH.forEach((key) => (tint[key] = P.found));
      // a new stamp pops up as it is written
      const lift = {}, lsc = {};
      G0(B).rows.forEach((row, r) => row.forEach((v, c) => {
        const key = `${r},${c}`, was = G0(A).rows[r][c];
        if (v !== was && typeof v === "number") { const b = Math.sin(Math.PI * clamp((u - 0.35) / 0.6)); lift[key] = 0.35 * b; lsc[key] = 1 + 0.25 * b; }
      }));
      const vals = g.rows.map((row) => row.map((v) => v));
      if (s.showE) vals[ROWS.length - 1][ROWS[0].length - 1] = D.result;
      G.set({ fade, vals, tint, lift, labelScale: lsc, refDist: s.refDist ?? 14, digits: s.digits ?? 1, boardFade: s.boardFade ?? 1,
        rings: g.ptr.cur && !s.green ? [{ key: g.ptr.cur, color: P.coral }] : [] });
      // the neighbour being checked
      const nx = g.ptr.next;
      if (nx && !s.green) {
        const [r, c] = nx.split(",").map(Number), bad = Fr.at === "skip", wall = ROWS[r][c] === "#";
        chk.set({ x: G.X(c), z: G.Z(r), w: CS * 0.98, d: CS * 0.98, y: bad && wall ? 0.68 : 0.4, fade, color: bad ? P.error : P.indigo });
      } else chk.set({ fade: 0 });
      // the queue: joins fly in from their cell, the popped front flies up to its cell
      const from = {}, leave = {};
      KEYS.forEach((key) => { const p = G.pos(key); from[key] = [p[0], 0.6, p[2]]; leave[key] = [p[0], 0.6, p[2]]; });
      const qt = {}; Q0(Fr).cells.forEach((key) => (qt[key] = P.indigo));
      if (Fr.at === "discover" && nx) qt[nx] = P.amber;
      if (s.qTint) Object.assign(qt, s.qTint);
      Q.set({ fade: fade * (s.qFade ?? 1), items: Q0(B).cells, prev: Q0(A).cells, p: u, from, leave, tint: qt, refDist: s.refDist ?? 14 });
      return Fr;
    },
  };
}

export function paddy(W) {
  const P = W.P;
  const F = plot(W, ROWS, { kind: "field", cs: CS, cx: GX, cz: GZ, size: 60, endLabel: "E", startLabel: "S" });
  // the sluice gate and its canal, behind S (as in the lesson film)
  const canal = bar(W, { w: 1.0, d: 3.2 }), post = [bar(W, { w: 0.16, d: 0.16 }), bar(W, { w: 0.16, d: 0.16 })], plank = bar(W, { w: 1.0, d: 0.12 });
  const cmat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.water), emissive: new THREE.Color(P.water), emissiveIntensity: 0.25, roughness: 0.1, transparent: true, opacity: 0.85 });
  const cwater = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 3.0), cmat); W.scene.add(cwater);
  const marks = PATH.map(() => outline(W, { color: P.found }));
  const str = string(W, { color: P.found });
  const gx = F.X(0), gz = F.Z(0) - CS * 0.8;
  return {
    F, gate: [gx, 0, gz],
    /** s: {fade, open 0..1, arrive {key: t}, labels {key: text}, labelOp, path 0..1 (the green path drawn S → E), endOp, startOp} */
    set(t, s = {}) {
      const fade = s.fade ?? 1;
      F.set(t, { fade, arrive: s.arrive ?? {}, labels: s.labels ?? {}, labelOp: s.labelOp, endOp: s.endOp ?? 0, startOp: s.startOp ?? 0, refDist: s.refDist ?? 16, flash: 1 });
      canal.set({ x: gx, y: 0, z: gz - 1.6, h: 0.1, color: wood(W), fade });
      cwater.position.set(gx, 0.16, gz - 1.55); cwater.visible = fade > 0.01; cmat.opacity = 0.85 * fade;
      post.forEach((p, i) => p.set({ x: gx + (i ? 0.55 : -0.55), y: 0, z: gz, h: 1.3, color: wood(W), fade }));
      plank.set({ x: gx, y: 0.1 + 0.9 * clamp(s.open ?? 0), z: gz, h: 0.5, color: woodTop(W), fade });
      // the shortest path: found-green rails round each cell and a green cord through them, drawn from S to E
      const pk = clamp(s.path ?? 0) * (PATH.length - 1);
      PATH.forEach((key, i) => { const p = F.pos(key); marks[i].set({ x: p[0], z: p[2], w: CS * 0.96, d: CS * 0.96, y: 0.46, fade: (s.path ?? 0) > 0 ? fade * ramp(pk, i - 0.3, 0.3, E.out) : 0, color: P.found }); });
      const pts = [];
      for (let i = 0; i <= Math.floor(pk) && i < PATH.length; i++) { const p = F.pos(PATH[i]); pts.push([p[0], 0.5, p[2]]); }
      const fr = pk - Math.floor(pk), nxt = PATH[Math.floor(pk) + 1];
      if (nxt && fr > 0) { const a = pts[pts.length - 1], b = F.pos(nxt); pts.push([lerp(a[0], b[0], fr), 0.5, lerp(a[2], b[2], fr)]); }
      str.set(pts, { fade: pts.length >= 2 ? fade : 0, r: 0.11 });
    },
  };
}
void pill; void pin;
