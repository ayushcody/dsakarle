// rows.js (Prefix Sum film only): the site's prefix-sum picture in 3D. The nums row sits behind; the prefix row
// (one cell longer) sits in front, shifted half a cell left, so prefix[i] stands on the boundary just before nums[i],
// like an odometer reading taken between two days. Prefix cells: dark odometer windows with cream digits in dark; in light, cream tiles
// with ink digits, and empty cells only a light outline.
// rw = rows(W, {x, z, pitch, n, gap}); rw.numX(i), rw.preX(i); rw.set({...}) every frame.
import { THREE, clamp, lerp, tag, pill, pin, frame as winFrame } from "./lib.js";
import { paperTile } from "./world.js";

export function rows(W, o = {}) {
  const P = W.P, n = o.n ?? 6, pitch = o.pitch ?? 1.3, X = o.x ?? 0, Z = o.z ?? 0, gap = o.gap ?? 2.4;
  const isDark = P.ink === "#F5F5F4";
  const numX = (i) => X + (i - (n - 1) / 2) * pitch, preX = (i) => X + (i - n / 2) * pitch, ZP = Z + gap;
  const TW = o.tw ?? 1.05;
  const nums = [...Array(n)].map(() => paperTile(W, "", { w: TW, h: 0.5, d: 0.8, size: o.size ?? 72, top: true }));
  const odoCol = "#2A2622", CREAM = "#E6D7BA";
  const pre = [...Array(n + 1)].map(() => paperTile(W, "", { w: TW, h: 0.5, d: 0.8, size: o.size ?? 72, color: "#F5EBD8", top: true }));
  const nIdx = [...Array(n)].map((_, i) => tag(W, String(i), { font: "mono", size: 48, weight: 600, color: P.ink3 }));
  const pIdx = [...Array(n + 1)].map((_, i) => tag(W, String(i), { font: "mono", size: 48, weight: 600, color: P.ink3 }));
  const labN = pill(W, "nums", { font: "mono", size: 44, weight: 700, color: P.ink2 });
  const labP = pill(W, "prefix", { font: "mono", size: 44, weight: 700, color: P.ink2 });
  // thin posts from each prefix cell up to the boundary between nums cells
  const tickMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.ink3), transparent: true, depthWrite: false });
  const ticks = [...Array(n + 1)].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.02, gap - 0.8), tickMat); W.scene.add(m); return m; });
  // pointers: a cone hovering above the cell, pointing down, with its name on a pill (the site's l / r / i markers)
  const mkPtr = (name, col) => {
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(col), roughness: 0.5, emissive: new THREE.Color(col), emissiveIntensity: 0.15, transparent: true });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.36, 24), m); cone.rotation.x = Math.PI; cone.castShadow = true; W.scene.add(cone);
    const el = pill(W, name, { font: "mono", size: 46, weight: 700, color: col, style: `border:2px solid ${col};padding:2px 16px` });
    return { set(v) { const f = v.fade ?? 0; cone.visible = f > 0.01; m.opacity = f; cone.position.set(v.x, v.y, v.z); pin(W, el, [v.x, v.y + 0.55, v.z], f, { refDist: v.refDist }); } };
  };
  const pI = mkPtr("i", P.indigo), pL = mkPtr("l", P.teal), pR = mkPtr("r", P.indigo);
  const win = winFrame(W, { color: P.coral });
  const ROLE = { compare: P.amber, changed: P.changed, found: P.found, error: P.error, focus: P.coral };
  return {
    n, pitch, numX, preX, Z, ZP, nums, pre,
    /**
     * s: { fade, numFade(i), preFade(i), numText(i), preText(i), numRole(i), preRole(i), numLift(i), preLift(i),
     *      idxOp, labelOp, tickOp, i: {x, fade}, l: {x, fade}, r: {x, fade}, win: {a, b, fade, color}, refDist }
     */
    set(s = {}) {
      const f = s.fade ?? 1, rd = s.refDist ?? 11, dz = s.dz ?? 0;
      nums.forEach((T, i) => {
        const role = s.numRole?.(i), k = (s.numFade?.(i) ?? 1) * f;
        T.set({ x: numX(i) + (s.numDx?.(i) ?? 0), z: Z + dz, lift: s.numLift?.(i) ?? 0, fade: k, text: s.numText?.(i) ?? "", tint: role ? ROLE[role] : undefined, tintK: role ? (role === "changed" ? 0.5 : 0.35) : 0, edge: role ? ROLE[role] : P.edge, color: role === "error" ? P.error : P.ink, refDist: rd, scale: s.numScale?.(i) ?? 1 });
        pin(W, nIdx[i], [numX(i), 0.02, Z + dz + 0.62], k * (s.idxOp ?? 1), { refDist: rd });
      });
      pre.forEach((T, i) => {
        const role = s.preRole?.(i), k = (s.preFade?.(i) ?? 1) * f;
        const txt = s.preText?.(i) ?? "";
        if (isDark) {
          T.set({ x: preX(i), z: ZP + dz, lift: s.preLift?.(i) ?? 0, fade: k, text: txt, tint: role ? ROLE[role] : odoCol, tintK: role ? 0.62 : 1, edge: role ? ROLE[role] : P.edge, color: role === "changed" ? "#F5EBD8" : role === "compare" ? "#1C1917" : "#F5EBD8", refDist: rd, scale: s.preScale?.(i) ?? 1 });
        } else {
          // light: a filled cell is a cream tile with ink digits; an empty one is only a light outline on the paper
          const empty = !txt && !role;
          T.set({ x: preX(i), z: ZP + dz, lift: s.preLift?.(i) ?? 0, fade: k, text: txt, tint: role ? ROLE[role] : CREAM, tintK: role ? 0.62 : 1, edge: role ? ROLE[role] : empty ? P.ink3 : P.edge, color: role === "error" ? P.error : "#1C1917", refDist: rd, scale: s.preScale?.(i) ?? 1 });
          const [mesh, edges] = T.group.children;
          mesh.castShadow = !empty;
          if (empty) { mesh.material.opacity = 0.14 * k; edges.material.opacity = 0.85 * k; }
          else if (!role) mesh.material.color.set(CREAM);
        }
        pin(W, pIdx[i], [preX(i), 0.02, ZP + dz + 0.62], k * (s.idxOp ?? 1) * (s.pIdxOp ?? 1), { refDist: rd });
        const tk = ticks[i]; tk.position.set(preX(i), 0.012, (Z + ZP) / 2 + dz); tk.visible = k * (s.tickOp ?? 0) > 0.01;
      });
      tickMat.opacity = 0.6 * (s.tickOp ?? 0) * f;
      pin(W, labN, [numX(0) - TW / 2 - 0.2, 0.3, Z + dz], f * (s.labelOp ?? 1) * (s.labNOp ?? 1), { refDist: rd, ax: -100 });
      pin(W, labP, [preX(0) - TW / 2 - 0.2, 0.3, ZP + dz], f * (s.labelOp ?? 1) * (s.labPOp ?? 1), { refDist: rd, ax: -100 });
      const ptr = (p, v) => p.set({ x: v?.x ?? 0, y: 1.05 + 0.05 * Math.sin((s.t ?? 0) * 3), z: Z + dz, fade: (v?.fade ?? 0) * f, refDist: rd });
      ptr(pI, s.i); ptr(pL, s.l); ptr(pR, s.r);
      const w = s.win;
      win.set({ x0: w ? numX(w.a) - 0.6 : 0, x1: w ? numX(w.b) + 0.6 : 0.1, z: Z + dz, h: 0.85, d: 1.0, fade: (w?.fade ?? 0) * f, color: w?.color });
    },
  };
}
