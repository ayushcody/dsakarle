// stackpic.js (Stacks film only): the site's stack picture in 3D (components/stage/scenes/kinds/stack-layout.ts):
// a vertical pile of slabs inside an open-top container, slot 0 at the bottom, index labels on the left,
// ghost capacity slots above the top item, a coral "top" tag beside the top slab, and an incoming slab on the right.
// sp = stackPic(W, {cap, x, z, w, h, gap}); sp.slotY(i) is the bottom y of slot i; sp.set({...}) every frame.
// The slabs themselves are lib tiles made by the scene (sp.slab()), so each scene animates them its own way.
import { THREE, clamp, lerp, tag, pill, pin, tile } from "./lib.js";

export function stackPic(W, o = {}) {
  const P = W.P, cap = o.cap ?? 6, w = o.w ?? 2.4, h = o.h ?? 0.62, gap = o.gap ?? 0.1, d = o.d ?? 1.0;
  const wallT = 0.08, pad = 0.16, cx = o.x ?? 0, cz = o.z ?? 0, y0 = o.y ?? 0;
  const H = cap * (h + gap) + gap + 0.25;
  // light theme: ink3 walls fell into shadow as a black slab; use the mid-tone wood and lift the shaded faces
  const LIGHT = new THREE.Color(P.ink).getHSL({}).l < 0.5, base = o.color ?? (LIGHT ? P.stone : P.ink3);
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(base), roughness: 0.6, transparent: true });
  const box = () => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat); m.castShadow = true; m.receiveShadow = true; W.scene.add(m); return m; };
  const floor = box(), left = box(), right = box();
  const ghostMat = new THREE.LineBasicMaterial({ color: new THREE.Color(P.ink3), transparent: true });
  const ghostGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
  const ghosts = [...Array(cap)].map(() => { const l = new THREE.LineSegments(ghostGeo, ghostMat); l.scale.set(w, h, d); W.scene.add(l); return l; });
  const idx = [...Array(cap)].map((_, i) => tag(W, String(i), { font: "mono", size: 44, weight: 700, color: P.ink2 }));
  const topTag = pill(W, `<span style="font-family:'JetBrains Mono',monospace">◀ top</span>`, { size: 48, weight: 700, color: P.coralInk, style: `border:2px solid ${P.coral}` });
  const slotY = (i) => y0 + wallT + gap + i * (h + gap);
  const api = {
    x: cx, z: cz, w, h, d, cap, slotY,
    /** centre of slot i (for pinning) */
    at: (i) => [cx, slotY(i) + h / 2, cz],
    /** a slab tile in this picture's size */
    slab: (label = "", so = {}) => paperTile(W, label, { w, h, d, size: so.size ?? 72, font: so.font ?? "mono", ...so }),
    /** s: { fade, n (items, for ghosts), top (slot index of the top tag, may be fractional; <0 hides), topOp, idxOp, ghostOp, refDist, wallOp } */
    set(s = {}) {
      const X = cx + (s.dx ?? 0), fade = s.fade ?? 1, rd = s.refDist ?? 12, n = s.n ?? 0;
      const ww = w + 2 * pad + 2 * wallT;
      floor.scale.set(ww, wallT, d + 0.2); floor.position.set(X, y0 + wallT / 2, cz);
      left.scale.set(wallT, H, d + 0.2); left.position.set(X - ww / 2 + wallT / 2, y0 + H / 2, cz);
      right.scale.set(wallT, H, d + 0.2); right.position.set(X + ww / 2 - wallT / 2, y0 + H / 2, cz);
      const wo = fade * (s.wallOp ?? 1); mat.opacity = wo; [floor, left, right].forEach((m) => (m.visible = wo > 0.01));
      if (s.wallColor) mat.color.set(s.wallColor); else mat.color.set(base);
      mat.emissive.copy(mat.color).multiplyScalar(LIGHT ? 0.32 : 0);
      ghostMat.opacity = 0.35 * fade * (s.ghostOp ?? 1);
      ghosts.forEach((g, i) => { g.position.set(X, slotY(i) + h / 2, cz); g.visible = i >= Math.round(n) && fade * (s.ghostOp ?? 1) > 0.01; });
      idx.forEach((el, i) => pin(W, el, [X - ww / 2 - 0.32, slotY(i) + h / 2, cz + d / 2], fade * (s.idxOp ?? 0) * (s.idxMask ? s.idxMask(i) : 1), { refDist: rd }));
      const tp = s.top ?? -1;
      pin(W, topTag, [X + ww / 2 + 0.25, slotY(Math.max(0, tp)) + h / 2, cz + d / 2], tp < 0 ? 0 : fade * (s.topOp ?? 1), { refDist: rd, ax: 0 });
    },
  };
  return api;
}

/** Shake offset for the signature shudder: a damped tremor that starts at t0. */
export const shudder = (t, t0, amp = 0.09, dur = 0.9) => (t < t0 || t > t0 + dur ? 0 : amp * Math.sin((t - t0) * 70) * Math.exp(-(t - t0) * 4.2));

/** A lib tile on warm paper instead of pure white (white lit faces cross the bloom threshold). Role tints are strong. */
export function paperTile(W, label, o = {}) {
  const T = tile(W, label, o), set0 = T.set.bind(T);
  const paper = W.P.ink === "#F5F5F4" ? "#4A4540" : "#D3CCBF";
  T.set = (s = {}) => {
    const k = s.tintK ?? 0;
    set0({ ...s, tint: k > 0 ? s.tint : paper, tintK: k > 0 ? Math.min(1, 0.45 + k) : 1 });
  };
  return T;
}
