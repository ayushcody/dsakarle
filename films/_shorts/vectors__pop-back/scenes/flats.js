// flats.js: the Moving House world for the Dynamic Arrays film (film-only helpers; the kit stays untouched).
//   flat(W, n, o)      a row of n rooms (paper blocks with warm windows) under one roof: one flat = one array block
//   neighbour(W, o)    a grey "taken" flat on either side (someone else's memory)
//   person(W, color)   a small villager (family member, cousin)
//   truck(W)           the moving truck, with a load of boxes
//   bricks(W, n)       an instanced stack of amber copy-bricks (the tower) + line(W) the glowing 2n line
//   arrayRow(W, n, o)  the lesson page's array: value tiles, index digits, empty slots
//   arc(a, b, k, h)    a point along a hop from a to b (copy arcs, boxes)
// Everything is a pure function of the arguments to set() (no Math.random / Date / rAF).
import { THREE, clamp, lerp, E, tag, pin, pill, tile, text } from "./lib.js";

const dark = (W) => W.P.ink === "#F5F5F4";
export const RW = 1.5, RH = 1.7, RD = 1.6; // room width, height, depth
export const FAMILY = ["#8C6A56", "#6F7F5A"]; // the parents: muted, so the role colours stay free

/** A point on a parabolic hop from a to b (arrays [x,y,z]), k in 0..1, peak height h. */
export const arc = (a, b, k, h = 1.2) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + h * Math.sin(Math.PI * clamp(k)), lerp(a[2], b[2], k)];

/** A flat: n rooms side by side, one roof. f.set({x0, z, count, fade, occ:[0..1], glow, roof, lift, sink}) */
export function flat(W, n, o = {}) {
  const P = W.P, g = new THREE.Group(); W.scene.add(g);
  const wallC = new THREE.Color(o.wall ?? (dark(W) ? "#8C8073" : "#EFE6D6"));
  const rooms = [], wins = [], doors = [];
  const box = new THREE.BoxGeometry(1, 1, 1), plane = new THREE.PlaneGeometry(1, 1);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(box, new THREE.MeshStandardMaterial({ color: wallC, roughness: 0.92, transparent: true }));
    m.castShadow = m.receiveShadow = true; g.add(m); rooms.push(m);
    const w = new THREE.Mesh(plane, new THREE.MeshStandardMaterial({ color: new THREE.Color("#2E2A26"), emissive: new THREE.Color("#FFB347"), emissiveIntensity: 0, transparent: true }));
    g.add(w); wins.push(w);
    const d = new THREE.Mesh(plane, new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#2A2420" : "#8C6A56"), roughness: 0.8, transparent: true }));
    g.add(d); doors.push(d);
  }
  const roofMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.roof ?? P.coral), roughness: 0.8, transparent: true });
  const roof = new THREE.Mesh(box, roofMat); roof.castShadow = true; g.add(roof);
  const sepMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#2A2622" : "#B9A88F"), roughness: 0.9, transparent: true });
  const seps = [...Array(n + 1)].map(() => { const s = new THREE.Mesh(box, sepMat); g.add(s); return s; });
  const X = (s, i) => (s.x0 ?? 0) + (i + 0.5) * RW;
  return {
    group: g, X: (i, x0 = o.x0 ?? 0) => x0 + (i + 0.5) * RW, n,
    set(s = {}) {
      const fade = s.fade ?? 1, count = s.count ?? n, z = s.z ?? 0, rise = s.rise ?? 1, y0 = s.y ?? 0;
      g.visible = fade > 0.002;
      for (let i = 0; i < n; i++) {
        const k = clamp(count - i) * rise, on = k > 0.002 && fade > 0.002, h = RH * Math.max(0.001, k);
        rooms[i].visible = wins[i].visible = doors[i].visible = on;
        const x = X(s, i);
        rooms[i].scale.set(RW * 0.98, h, RD); rooms[i].position.set(x, y0 + h / 2, z); rooms[i].material.opacity = fade;
        if (s.tint && s.tint[i]) rooms[i].material.color.copy(wallC).lerp(new THREE.Color(s.tint[i]), s.tintK ?? 0.35); else rooms[i].material.color.copy(wallC);
        const occ = s.occ ? clamp(s.occ[i] ?? 0) : 0;
        wins[i].scale.set(0.5, 0.55, 1); wins[i].position.set(x + 0.28, y0 + h * 0.62, z + RD / 2 + 0.005);
        wins[i].material.emissiveIntensity = (0.25 + 1.1 * (s.glow ?? 0.4)) * occ; wins[i].material.opacity = fade * clamp(k * 2 - 1);
        doors[i].scale.set(0.42, 0.95 * Math.min(1, k), 1); doors[i].position.set(x - 0.3, y0 + 0.48 * Math.min(1, k), z + RD / 2 + 0.006); doors[i].material.opacity = fade * clamp(k * 2 - 1);
      }
      const w = RW * Math.max(0.001, clamp(count, 0, n));
      roof.visible = fade > 0.002 && count > 0.01 && rise > 0.98;
      roof.scale.set(w + 0.25, 0.16, RD + 0.3); roof.position.set((s.x0 ?? 0) + w / 2, y0 + RH + 0.08, z); roofMat.opacity = fade;
      if (s.roof) roofMat.color.set(s.roof);
      seps.forEach((m, i) => { const on = i <= count + 1e-6 && fade > 0.002 && rise > 0.98; m.visible = on; m.scale.set(0.06, RH, RD + 0.04); m.position.set((s.x0 ?? 0) + i * RW, y0 + RH / 2, z); });
    },
  };
}

/** A neighbour's flat: grey, with a "taken" plate. nb.set({x0, z, n, fade, labelOp}) */
export function neighbour(W, o = {}) {
  const f = flat(W, o.n ?? 3, { wall: dark(W) ? "#4A4744" : "#9C968E", roof: dark(W) ? "#3A3734" : "#6E6862" });
  const lbl = o.label === false ? null : pill(W, o.label ?? "neighbours", { size: 44, weight: 650, color: W.P.ink2 });
  return {
    f,
    set(s = {}) {
      f.set({ x0: s.x0, z: s.z ?? 0, fade: s.fade ?? 1, occ: [0.3, 0.3, 0.3, 0.3], glow: 0 });
      if (lbl) pin(W, lbl, [(s.x0 ?? 0) + (o.n ?? 3) * RW / 2, RH + 0.75, s.z ?? 0], (s.fade ?? 1) * (s.labelOp ?? 1), { refDist: s.refDist ?? 12 });
    },
  };
}

/** A small villager. p.set({x, z, y, fade, hop, face, scale, case}) case: carries a suitcase. */
export function person(W, color, o = {}) {
  const col = new THREE.Color(color);
  const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.6, transparent: true });
  const skin = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.skin ?? "#C98E62"), roughness: 0.6, transparent: true });
  const hairM = new THREE.MeshStandardMaterial({ color: new THREE.Color("#241812"), roughness: 0.7, transparent: true });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.36, 6, 14), mat); body.position.y = 0.36;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), skin); head.position.y = 0.77;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.158, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairM); hair.position.y = 0.785; hair.rotation.x = -0.25;
  const caseM = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.caseColor ?? W.P.coral), roughness: 0.5, transparent: true });
  const suit = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.24, 0.12), caseM); suit.position.set(0.3, 0.17, 0.05);
  const g = new THREE.Group(); [body, head, hair, suit].forEach((m) => { m.castShadow = true; g.add(m); }); W.scene.add(g);
  const mats = [mat, skin, hairM, caseM];
  const name = o.name ? pill(W, o.name, { size: 40, weight: 700, color }) : null;
  return {
    group: g,
    set(s = {}) {
      const fade = s.fade ?? 1, sc = s.scale ?? 1;
      g.visible = fade > 0.002; mats.forEach((m) => (m.opacity = fade));
      g.position.set(s.x ?? 0, (s.y ?? 0) + (s.hop ?? 0), s.z ?? 0); g.scale.set((s.face ?? 1) * sc, sc, sc);
      suit.visible = !!s.case;
      if (name) pin(W, name, [s.x ?? 0, (s.y ?? 0) + 1.25 * sc, s.z ?? 0], fade * (s.nameOp ?? 0), { refDist: s.refDist ?? 12 });
    },
  };
}

/** A cardboard box (one copy). bx.set({x, y, z, fade, rot, scale}) */
export function cbox(W) {
  const t = tile(W, null, { w: 0.42, h: 0.34, d: 0.42 });
  return { set(s = {}) { t.set({ x: s.x, y: s.y ?? 0, z: s.z, fade: s.fade ?? 1, tint: dark(W) ? "#9C7A50" : "#C9A170", tintK: 1, ry: s.rot ?? 0, scale: s.scale ?? 1, edge: dark(W) ? "#5A4630" : "#8A6A43" }); } };
}

/** The moving truck. tr.set({x, z, fade, face}) */
export function truck(W, o = {}) {
  const P = W.P, g = new THREE.Group(); W.scene.add(g);
  const bodyM = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.color ?? P.amber), roughness: 0.55, transparent: true });
  const cabM = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#D8D2CA" : "#F4EEE3"), roughness: 0.6, transparent: true });
  const glassM = new THREE.MeshStandardMaterial({ color: new THREE.Color("#5C7A93"), roughness: 0.2, transparent: true });
  const tyreM = new THREE.MeshStandardMaterial({ color: new THREE.Color("#2B2622"), roughness: 0.9, transparent: true });
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 1.2), bodyM); bed.position.set(-0.35, 0.42, 0);
  const sideA = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, 0.06), bodyM); sideA.position.set(-0.35, 0.6, 0.57);
  const sideB = sideA.clone(); sideB.position.z = -0.57;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 1.2), bodyM); back.position.set(-1.42, 0.6, 0);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 1.15), cabM); cab.position.set(1.15, 0.78, 0);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 0.95), glassM); glass.position.set(1.56, 0.92, 0);
  const wheels = [[-1, 0.62], [-1, -0.62], [1.05, 0.62], [1.05, -0.62]].map(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 20), tyreM); w.rotation.x = Math.PI / 2; w.position.set(x, 0.24, z); return w; });
  [bed, sideA, sideB, back, cab, glass, ...wheels].forEach((m) => { m.castShadow = true; g.add(m); });
  const mats = [bodyM, cabM, glassM, tyreM];
  return {
    group: g, bedTop: 0.48,
    set(s = {}) {
      const fade = s.fade ?? 1; g.visible = fade > 0.002; mats.forEach((m) => (m.opacity = fade));
      g.position.set(s.x ?? 0, s.bounce ?? 0, s.z ?? 0); g.rotation.y = (s.face ?? 1) > 0 ? 0 : Math.PI; g.scale.setScalar(s.scale ?? 1);
      wheels.forEach((w) => (w.rotation.y = (s.x ?? 0) / 0.24));
    },
  };
}

/** A tower of amber copy-bricks (instanced). tw.set({x, z, count, fade, color, bh, drop:[k for top brick]}) */
export function bricks(W, max = 120, o = {}) {
  const P = W.P, bw = o.w ?? 0.9, bd = o.d ?? 0.6;
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const BR = dark(W) ? P.amber : "#B4701C"; // darker than the sand, so the tower reads in grayscale
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.color ?? BR), roughness: 0.6, transparent: true });
  const im = new THREE.InstancedMesh(geo, mat, max); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; W.scene.add(im);
  const edgeM = new THREE.MeshBasicMaterial({ color: new THREE.Color(dark(W) ? "#5E4513" : "#A2711A"), transparent: true });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Pp = new THREE.Vector3();
  return {
    mat,
    /** count may be fractional: the top brick falls in from above as the fraction grows. Pass rate (bricks a second)
     *  when the count runs fast: the drop shortens so the brick never moves more than ~0.15 units a frame (at 45 bricks
     *  a second a full 2.2 drop put the brick somewhere new every frame and its thin shadow strobed on the ground) */
    set(s = {}) {
      const fade = s.fade ?? 1, count = Math.max(0, s.count ?? 0), bh = s.bh ?? 0.11, x = s.x ?? 0, z = s.z ?? 0;
      const fall = Math.min(2.2, 1.5 / Math.max(1e-3, s.rate ?? 0));
      im.visible = fade > 0.002 && count > 0.001; mat.opacity = fade;
      if (s.color) mat.color.set(s.color);
      const full = Math.floor(count), part = count - full;
      for (let i = 0; i < max; i++) {
        let sc = 0.0001, y = 0;
        if (i < full) { sc = 1; y = i * bh + bh / 2; }
        else if (i === full && part > 0.001) { sc = 1; y = i * bh + bh / 2 + (1 - E.out(part)) * fall; }
        const off = (i % 2 ? 0.05 : -0.05);
        S.set(bw * 0.96 * sc, bh * 0.86 * sc, bd * sc); Pp.set(x + off * sc, y, z); M.compose(Pp, Q, S); im.setMatrixAt(i, M);
      }
      im.instanceMatrix.needsUpdate = true;
    },
    top: (count, bh = 0.11) => count * bh,
  };
}

/** The glowing limit line (a coral rod with a halo) and its label. ln.set({x0, x1, y, z, fade, label}) */
export function limitLine(W, o = {}) {
  const col = new THREE.Color(o.color ?? W.P.coral);
  const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, toneMapped: false });
  const core = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 12), mat); core.rotation.z = Math.PI / 2; W.scene.add(core);
  const hmat = new THREE.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false });
  const halo = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 12), hmat); halo.rotation.z = Math.PI / 2; W.scene.add(halo);
  const lbl = pill(W, "", { size: o.size ?? 46, weight: 700, color: W.P.coralInk, font: "mono" });
  return {
    set(s = {}) {
      const fade = s.fade ?? 1, a = s.x0, b = s.x1, y = s.y ?? 1, z = s.z ?? 0;
      core.visible = halo.visible = fade > 0.002;
      core.scale.set(0.035, Math.abs(b - a), 0.035); core.position.set((a + b) / 2, y, z); mat.opacity = 0.95 * fade;
      halo.scale.set(0.12, Math.abs(b - a), 0.12); halo.position.copy(core.position); hmat.opacity = 0.2 * fade;
      if (s.label !== undefined) text(lbl, s.label);
      if (s.left) pin(W, lbl, [a - (s.ldx ?? 0.25), y, z], fade * (s.labelOp ?? 1), { refDist: s.refDist ?? 12, ax: -100 });
      else pin(W, lbl, [b + (s.ldx ?? 0.25), y, z], fade * (s.labelOp ?? 1), { refDist: s.refDist ?? 12, ax: 0 });
    },
  };
}

/** The lesson page's array: n value tiles in a row with index digits under them.
 *  a.set({x0, z, y, gap, cells:[v|null], fade, tint:[color|null], tintK, lift:[..], show:[0..1], idxOp, ghost:[0..1]}) */
export function arrayRow(W, n, o = {}) {
  const P = W.P, gap = o.gap ?? 1.15;
  const tiles = [...Array(n)].map(() => tile(W, "", { w: o.w ?? 1.0, h: o.h ?? 1.0, d: 0.5, size: o.size ?? 80, weight: 700 }));
  const slots = [...Array(n)].map(() => tile(W, null, { w: o.w ?? 1.0, h: 0.06, d: 0.9 }));
  const idx = [...Array(n)].map((_, i) => tag(W, String(i), { font: "mono", size: o.idxSize ?? 44, weight: 600, color: P.ink3 }));
  const X = (i, x0 = o.x0 ?? 0) => x0 + i * gap;
  const PAPER = dark(W) ? "#6A6157" : "#E9E1D3"; // a warm paper tone: white tiles bloom under the sun
  return {
    X, n, tiles,
    set(s = {}) {
      const fade = s.fade ?? 1, x0 = s.x0 ?? o.x0 ?? 0, z = s.z ?? 0, y = s.y ?? 0;
      for (let i = 0; i < n; i++) {
        const sh = s.show ? clamp(s.show[i] ?? 0) : 1, v = s.cells ? s.cells[i] : null, has = v !== null && v !== undefined;
        const lift = s.lift ? (s.lift[i] ?? 0) : 0, x = x0 + i * (s.gap ?? gap);
        const ghost = s.ghost ? clamp(s.ghost[i] ?? 0) : 0;
        slots[i].set({ x, y, z, fade: fade * sh * 0.9, tint: P.ink3, tintK: 0.25 });
        tiles[i].set({ x, y: y + 0.07, z, lift, fade: has ? fade * sh * lerp(1, 0.35, ghost) : 0, tint: s.tint?.[i] ?? PAPER, tintK: s.tint?.[i] ? (s.tintK ?? 0.4) : 1, text: has ? String(v) : "", color: ghost > 0.5 ? P.ink3 : P.ink, refDist: s.refDist ?? 12, labelOp: s.labelOp ?? 1 });
        pin(W, idx[i], [x, y + 0.02, z + 0.95], fade * sh * (s.idxOp ?? 1), { refDist: s.refDist ?? 12 });
      }
    },
  };
}

/** The copy-brick colour (amber, darkened in the light theme so it separates from the sand in grayscale). */
export const brickColor = (W) => (dark(W) ? W.P.amber : "#B4701C");

/** Dark theme only: lift the night lighting so the subject reads (call right after every W.mood()). */
export function lift(W, k = 1) {
  if (!dark(W)) return;
  const amb = W.scene.children.find((c) => c.isAmbientLight), hemi = W.scene.children.find((c) => c.isHemisphereLight);
  W.key.intensity *= 1 + 0.7 * k;
  if (amb) amb.intensity *= 1 + 1.2 * k;
  if (hemi) hemi.intensity *= 1 + 1.2 * k;
}
