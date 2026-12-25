// run.js: the Jump-game short's pictures at a FRACTIONAL trace frame (data.js): five carved stepping stones (the
// Stage's nums row) in the fort's courtyard, index pills in front, the Stage's amber reach window over the stones it
// covers, and Arjun hopping to the stone under test. arcs(W): the signature's jump arcs (amber tubes, drawn one by one).
import { THREE, tile, frame as wframe } from "./lib.js";
import { member, pill, pin, clamp, lerp, E, N } from "./tk.js";
import D from "./data.js";

export const NUMS = D.input.nums, SZ = 0;
export const JX = (i) => (i - (NUMS.length - 1) / 2) * 2.6;
export const TOP = 0.6;
export const CAM_RUN = { pos: [0.0, 5.6, 13.0], look: [0.0, 0.8, -0.6] };
const A0 = (f) => D.frames[f].parts[0];

export function rig(W) {
  const P = W.P;
  const st = NUMS.map((v) => tile(W, String(v), { w: 1.7, h: TOP, d: 1.7, size: 80 }));
  const idx = NUMS.map((_, i) => pill(W, String(i), { font: "mono", size: 44, weight: 700, color: P.ink3 }));
  const win = wframe(W, { color: P.amber });
  const arjun = member(W, "Arjun");
  return {
    /** s: {fade, winOp, arjun: {fade, nameOp, hop, x, at} , idxOp} */
    set(t, fp, s = {}) {
      const k = clamp(Math.floor(fp + 1e-6), 0, N - 1), u = clamp(fp - k), b = Math.min(k + 1, N - 1), ku = E.inOut(u);
      const A = A0(k), B = A0(b), Fr = D.frames[u < 0.5 ? k : b], g = Fr.parts[0], fade = s.fade ?? 1;
      NUMS.forEach((v, i) => {
        const mk = g.marks[String(i)];
        const tint = { compare: P.coral, visited: "#F0D59A", changed: P.amber, error: P.error }[mk] ?? "#F4ECDD";
        st[i].set({ x: JX(i), y: 0, z: SZ, fade, tint, tintK: 1, color: mk === "compare" || mk === "error" ? "#FFFFFF" : "#1C1917", refDist: 11, lift: mk === "compare" ? 0.1 : 0 });
        pin(W, idx[i], [JX(i), 0.02, SZ + 1.45], fade * (s.idxOp ?? 1), { refDist: 11 });
      });
      const e = lerp(A.window?.end ?? 0, B.window?.end ?? 0, ku);
      win.set({ x0: JX(0) - 1.0, x1: JX(e) + 1.0, z: SZ, h: 1.1, d: 2.0, fade: fade * (s.winOp ?? 1) });
      // Arjun stands on the stone under test (ptr i); when i moves he hops; on "stuck" he stays on the last reached stone
      const pa = Math.min(A.ptr.i ?? 0, e >= 0 ? Math.floor(A.window?.end ?? 0) : 0), pb = Math.min(B.ptr.i ?? 0, Math.floor(B.window?.end ?? 0));
      const x = s.arjun?.x ?? lerp(JX(pa), JX(pb), ku), hop = pa !== pb ? 0.9 * Math.sin(Math.PI * ku) : 0;
      arjun.set({ x, y: s.arjun?.y ?? TOP + hop, z: SZ - 0.1, face: 1, fade: fade * (s.arjun?.fade ?? 1), nameOp: s.arjun?.nameOp ?? 0, hop: s.arjun?.hop ?? 0 });
      return Fr;
    },
    arjun,
  };
}

/** The jump arcs: arcs(W) → set(t, [[from, k 0..1, color?], ...]). An arc from i to i + nums[i] over the stones. */
export function arcs(W) {
  const P = W.P, out = [];
  NUMS.forEach((v, i) => {
    const j = Math.min(i + v, NUMS.length - 1);
    if (j === i) { out.push(null); return; }
    const a = new THREE.Vector3(JX(i), TOP + 0.1, SZ), c = new THREE.Vector3(JX(j), TOP + 0.1, SZ);
    const m = new THREE.Vector3((a.x + c.x) / 2, TOP + 0.9 + 0.75 * (j - i), SZ);
    const curve = new THREE.QuadraticBezierCurve3(a, m, c);
    const geo = new THREE.TubeGeometry(curve, 64, 0.07, 10, false);
    const col = new THREE.Color(P.amber);
    const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.9, roughness: 0.4, transparent: true });
    const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true; W.scene.add(mesh);
    out.push({ mesh, geo, mat, n: geo.index.count });
  });
  return {
    set(t, list) {
      out.forEach((o, i) => {
        if (!o) return;
        const it = list.find((q) => q[0] === i), k = it ? clamp(it[1]) : 0;
        o.mesh.visible = k > 0.005;
        const tri = Math.floor((o.n / 3) * k) * 3; o.geo.setDrawRange(0, tri);
        o.mat.opacity = it?.[3] ?? 1;
        if (it?.[2]) { o.mat.color.set(it[2]); o.mat.emissive.set(it[2]); }
      });
    },
  };
}
