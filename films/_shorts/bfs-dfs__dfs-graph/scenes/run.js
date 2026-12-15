// run.js: the DFS-on-a-graph short's picture: the Stage's graph as paper stepping stones joined by hedge paths (valley
// graphView), the call stack as canteen plates (valley plates), Arjun on the current stone with his ball of string, and
// the string along the stack's path (valley string). rig.set(t, fpos) draws the trace at a FRACTIONAL frame: a dive
// pays the string out to the new stone as a plate lands; a return winds it back as the top plate lifts off.
import { graphView, plates, string, ball, dark } from "./valley.js";
import { clamp, lerp, E, N, member, pill, pin } from "./tk.js";
import D from "./data.js";

export const NODES = Object.fromEntries(D.frames[0].parts[0].nodes.map((n) => [n.id, { col: n.col, row: n.row }]));
export const EDGES = D.input.edges;
export const GX = -2.2, GZ = -0.9, SX = 2.6, SZ = 2.15, PX = 4.6, PZ = 1.0;
export const CAM_RUN = { pos: [0.2, 10.8, 13.2], look: [0.2, 0.2, -0.4] };
const G0 = (f) => f.parts[0], S0 = (f) => f.parts[1];
// the walk: the trace's current node, frame by frame, without repeats, up to the last first visit (0 1 3 2 3 4 3 5)
const CUR = D.frames.map((f) => G0(f).ptr.cur).filter(Boolean).map((id) => +id.slice(1));
export const WALK = CUR.filter((v, i) => i === 0 || v !== CUR[i - 1]);
WALK.length = WALK.indexOf(D.result[D.result.length - 1]) + 1;

export function rig(W, o = {}) {
  const P = W.P;
  const G = graphView(W, NODES, EDGES, { cx: GX, cz: GZ, sx: SX, sz: SZ });
  const pl = plates(W, { title: "call stack" });
  const topTag = pill(W, "", { font: "mono", size: 46, weight: 700, color: P.coralInk, style: `border:3px solid ${P.coral}` });
  const str = string(W, { color: P.amber }), bl = ball(W);
  const arjun = o.arjun === false ? null : member(W, "Arjun");
  const ROLE = { focus: P.coral, compare: P.amber, visited: dark(W) ? "#7FA88A" : "#A9C9AE", found: P.found };
  const P3 = (v) => { const p = G.pos(`n${v}`); return [p[0], 0.5, p[2]]; };
  return {
    G, P3,
    /** s: {fade, green(i) 0..1 per node in visit order, thread 0..1 (the walked links as one thread), plateOp, arjun {x?, z?, fade, hop, nameOp}} */
    set(t, fp, s = {}) {
      const k = clamp(Math.floor(fp + 1e-6), 0, N - 1), u = clamp(fp - k), A = D.frames[k], B = D.frames[Math.min(k + 1, N - 1)];
      const Fr = u < 0.5 ? A : B, g = G0(Fr), fade = s.fade ?? 1, ku = E.inOut(u);
      const tint = {}; Object.entries(g.marks).forEach(([id, r]) => (tint[id] = ROLE[r] ?? null));
      const et = {}, ef = {};
      g.edges.forEach((e) => { const key = `${e.a}-${e.b}`; if (e.role === "focus") et[key] = null; else if (e.role === "visited") et[key] = dark(W) ? "#7FA88A" : "#8DB596"; else if (e.role === "discarded") { et[key] = P.ink3; ef[key] = 0.5; } });
      if (Fr.at === "skip" && g.ptr.next) { const a = g.ptr.cur, b = g.ptr.next, key = a < b ? `${a}-${b}` : `${b}-${a}`; et[key] = P.ink3; }
      if (s.green) D.frames[N - 1].parts[0].nodes.forEach((n) => { const ord = D.result.indexOf(+n.label); if (s.green(ord) > 0.5) tint[n.id] = P.found; });
            const lift = {}; if (g.ptr.cur && !s.green) lift[g.ptr.cur] = 0.08;
      G.set({ fade, tint, badges: g.badges, edgeTint: et, edgeFade: ef, refDist: s.refDist ?? 13, lift });
      // the string along the stack's path: paid out on a dive, wound in on a return
      const a = S0(A).items, b = S0(B).items, pts = a.map(P3);
      if (b.length > a.length && pts.length) { const q = P3(b[b.length - 1]), p = pts[pts.length - 1]; pts.push([lerp(p[0], q[0], ku), 0.5, lerp(p[2], q[2], ku)]); }
      if (b.length < a.length && pts.length >= 2) { const p = pts[pts.length - 2], q = pts[pts.length - 1]; pts[pts.length - 1] = [lerp(q[0], p[0], ku), 0.5, lerp(q[2], p[2], ku)]; }
      if (!s.thread) str.set(pts, { fade: pts.length >= 2 ? fade : 0, r: 0.09 });
      // Arjun on the current stone, the ball in his hand (shrinks as string pays out)
      const ca = G0(A).ptr.cur ?? G0(B).ptr.cur ?? "n0", cb = G0(B).ptr.cur ?? ca;
      const pa = G.pos(ca), pb = G.pos(cb), ax = lerp(pa[0], pb[0], ku) - 0.45, az = lerp(pa[2], pb[2], ku) - 0.5;
      const hop = (ca !== cb ? 0.35 * Math.sin(Math.PI * u) : 0) + (s.arjun?.hop ?? 0);
      const ar = s.arjun ?? {}, afade = (ar.fade ?? 1) * fade;
      if (arjun) arjun.set({ x: ar.x ?? ax, z: ar.z ?? az, y: 0.36, face: pb[0] < pa[0] ? -1 : 1, scale: 1.4, fade: afade, hop, nameOp: ar.nameOp ?? 0 });
      bl.set({ x: (ar.x ?? ax) + 0.42, y: 0.95 + hop, z: (ar.z ?? az) + 0.2, fade: afade * (s.ballOp ?? 1), spin: t * 2, scale: lerp(1.2, 0.75, a.length / 4) });
      // the call stack
      let items = a, inc = null;
      if (b.length > a.length) { items = b; inc = { dir: "push", k: u }; }
      else if (b.length < a.length) { items = b; inc = { dir: "pop", v: a[a.length - 1], k: u }; }
      pl.set({ x: PX, z: PZ, items, incoming: inc, label: (v) => `dfs(${v})`, topTint: P.coral, refDist: 13, fade: fade * (s.plateOp ?? 1), noLabels: true });
      // the top call, named above the pile (the plates themselves stay unlabelled: their labels crowded)
      const top = (u < 0.5 ? a : b), tv = top[top.length - 1];
      if (tv !== undefined) topTag.innerHTML = `top: dfs(${tv})`;
      pin(W, topTag, [PX - 1.15, 0.95 + 0.08 + Math.max(1, top.length) * 0.36, PZ + 0.3], tv === undefined ? 0 : fade * (s.plateOp ?? 1), { refDist: 13, ax: -100 });
      return { Fr, str, P3 };
    },
    string: str,
  };
}
