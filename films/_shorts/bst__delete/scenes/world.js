// world.js (BST film only): Arjun's garden of higher-or-lower doors in the forest clearing, the site's tree picture,
// the signature's 1,023-door garden, the post office counter, and HUD helpers.
// Everything is a pure function of the values passed in (seeded layouts; no Math.random, Date or rAF).
//   garden(W, o)        forest clearing: lawn, layered paper trees, the far village, moonlight + lantern light in dark.
//   doorTree(W, nodes)  a BST laid on the lawn (root at the back, children toward the camera, x = in-order rank):
//                       wooden doors with a number plate and a lantern, stone paths; morphs into the site's node tiles.
//   bigGarden(W, D)     the signature: 1,023 small doors as instanced meshes, lanterns that go out branch by branch.
//   postOffice(W)       the post office front and its counter (s01).
import { THREE, clamp, lerp, rng, tag, pill, pin, hud, text, tile, tree, card, E, ramp, win } from "./lib.js";
import { backdrop } from "./cine.js";

export const dark = (W) => W.P.ink === "#F5F5F4";
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: o.r ?? 0.8, metalness: o.m ?? 0, transparent: true, ...(o.e ? { emissive: new THREE.Color(o.e), emissiveIntensity: o.ei ?? 1 } : {}) });
const box = (g, mat, w, h, d, x, y, z, sh = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = true; g.add(m); return m; };
export const COL = (W) => dark(W)
  ? { lawn: "#4F5E45", lawnEdge: "#3F4C38", wood: "#8A6748", woodDark: "#5E4430", panel: "#C9A273", stone: "#8C8172", gone: "#34302C", goneEdge: "#4A4540", tileLive: "#D9CBB0", ink: "#1C1917" }
  : { lawn: "#8FA372", lawnEdge: "#7A8F62", wood: "#7A5A3E", woodDark: "#5A4230", panel: "#D9B98C", stone: "#B5A68C", gone: "#6E6964", goneEdge: "#57524D", tileLive: "#E2D6BC", ink: "#1C1917" };

// ---------------------------------------------------------------- the forest clearing
/** garden(W, {cx, cz, r}) → api.set(t, {lantern 0..1, fade}) */
export function garden(W, o = {}) {
  const C = COL(W), P = W.P, cx = o.cx ?? 0, cz = o.cz ?? 0, R = o.r ?? 15;
  const bd = backdrop(W, { cx, z: cz - R - 9, seed: 41 });
  // lawn: a soft disc of moss over the ground, with a grain texture so it never reads as flat colour
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d");
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256);
  const r = rng(7); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${(0.03 + r() * 0.06).toFixed(3)})`; g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 3); }
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(18, 18); tex.colorSpace = THREE.SRGBColorSpace;
  const lawnM = new THREE.MeshStandardMaterial({ color: new THREE.Color(C.lawn), roughness: 1, map: tex });
  const lawn = new THREE.Mesh(new THREE.CircleGeometry(R + (o.lawnPad ?? 10), 64), lawnM); lawn.rotation.x = -Math.PI / 2; lawn.position.set(cx, 0.003, cz); lawn.receiveShadow = true; W.scene.add(lawn);
  // forest: rings of paper trees around the clearing (seeded)
  const tr = rng(o.seed ?? 11), trees = [];
  const tc = dark(W) ? ["#2F6B5F", "#355E4A", "#3E6E55"] : ["#4F8A6E", "#5E9C82", "#6E9A64"];
  for (let i = 0; i < (o.trees ?? 46); i++) {
    const a = Math.PI * (0.96 + 1.08 * tr()) , rad = R + 2 + tr() * 12;
    const x = cx + Math.cos(a) * rad * 1.25, z = cz + Math.sin(a) * rad * 0.8 - 2;
    if (z > cz + R * 0.55) continue; // keep the camera side open
    const t0 = tree(W, { s: 1.6 + tr() * 1.6, color: tc[i % 3] }); trees.push({ t: t0, x, z, s: 1 + tr() * 0.5 });
  }
  // light the set: moonlight and warm lantern pools in the dark theme, a soft fill in the light theme
  const moon = new THREE.DirectionalLight(new THREE.Color(dark(W) ? "#9DB6E0" : "#FFF1DC"), dark(W) ? 1.1 : 0.25); moon.position.set(cx + 8, 14, cz + 10); W.scene.add(moon);
  const hemi = new THREE.HemisphereLight(new THREE.Color(dark(W) ? "#7F95BC" : "#E4EEF7"), new THREE.Color(dark(W) ? "#5A4A3A" : "#9C8A6A"), dark(W) ? 0.85 : 0.15); W.scene.add(hemi);
  const pools = [[-6, 4], [0, 2], [6, 4], [0, -4]].map(([x, z]) => { const l = new THREE.PointLight(new THREE.Color("#FFB86B"), 0, 16, 1.3); l.position.set(cx + x, 4.5, cz + z); W.scene.add(l); return l; });
  return {
    bd, lawn,
    set(t, s = {}) {
      bd.set(t, { glow: s.lantern ?? 0, cloudFade: s.clouds ?? 0.8, dark: s.cloudDark ?? 0 });
      trees.forEach((k) => k.t.set({ x: k.x, z: k.z, scale: k.s, fade: 1 }));
      const lk = s.lantern ?? (dark(W) ? 1 : 0);
      pools.forEach((l) => (l.intensity = (dark(W) ? 14 : 3) * lk * (s.pool ?? 1)));
    },
  };
}

/** The scene's mood: light theme from morning (k = 0) to golden afternoon, dusk and night (k = 1); dark theme is night. */
export function moodOf(W, k, o = {}) {
  const d = dark(W);
  W.mood({ sun: d ? 0.25 * k : lerp(0.1, 1, clamp(k / 0.8)), storm: d ? 0 : lerp(0, 0.35, clamp((k - 0.8) / 0.2)), aperture: o.aperture ?? 0.0009, bloom: o.bloom ?? 0.4 });
  return d ? 1 : clamp((k - 0.35) / 0.5); // lantern level
}

// ---------------------------------------------------------------- one door
const DOOR = { w: 0.95, h: 1.75 };
function door(W, C) {
  const g = new THREE.Group(); W.scene.add(g);
  const woodM = std(C.wood, { r: 0.75 }), panelM = std(C.panel, { r: 0.7 });
  const lampM = std(W.P.amber, { r: 0.3, e: "#FFB347", ei: 1 });
  const postL = box(g, woodM, 0.13, DOOR.h + 0.1, 0.16, -DOOR.w / 2 - 0.06, (DOOR.h + 0.1) / 2, 0);
  const postR = box(g, woodM, 0.13, DOOR.h + 0.1, 0.16, DOOR.w / 2 + 0.06, (DOOR.h + 0.1) / 2, 0);
  const lintel = box(g, woodM, DOOR.w + 0.4, 0.15, 0.22, 0, DOOR.h + 0.15, 0);
  const sill = box(g, woodM, DOOR.w + 0.3, 0.05, 0.4, 0, 0.025, 0, false);
  const hinge = new THREE.Group(); hinge.position.set(-DOOR.w / 2, 0, 0.02); g.add(hinge);
  const panel = box(hinge, panelM, DOOR.w, DOOR.h, 0.06, DOOR.w / 2, DOOR.h / 2, 0);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), std("#C9A13B", { r: 0.3, m: 0.6 })); knob.position.set(DOOR.w - 0.14, DOOR.h * 0.5, 0.06); hinge.add(knob);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 10), lampM); lamp.position.set(0, DOOR.h + 0.36, 0); g.add(lamp);
  const mats = [woodM, panelM, lampM, knob.material];
  return { g, hinge, panelM, lampM, mats };
}

// ---------------------------------------------------------------- a BST of doors on the lawn
/**
 * doorTree(W, nodes, {SX, SZ, z0, cx, ranks}) where nodes = code layout [{v, d, x, p, side}].
 * api.pos(v) → [x, 0, z]; api.set(t, {
 *   role(v) → "live" | "cmp" | "visited" | "gone" | "found" | "changed" | "new" | "hidden",
 *   open(v) → 0..1 (door swing), lit(v) → 0..1, node: 0 (doors) .. 1 (the site's node tiles), labelOp, refDist,
 *   edge(v) → role of the link from v's parent to v, show(v) → 0..1 (appear), lift(v), text(v), posOf(v) → [x, z] override })
 */
export function doorTree(W, nodes, o = {}) {
  const P = W.P, C = COL(W), SX = o.SX ?? 1.5, SZ = o.SZ ?? 2.6, z0 = o.z0 ?? -4, DS = o.ds ?? 1, TS = o.ts ?? 1;
  const minX = Math.min(...nodes.map((n) => n.x)), maxX = Math.max(...nodes.map((n) => n.x));
  const cx = o.cx ?? 0, mid = (minX + maxX) / 2;
  const base = Object.fromEntries(nodes.map((n) => [n.v, [cx + (n.x - mid) * SX, z0 + n.d * SZ]]));
  const D = Object.fromEntries(nodes.map((n) => [n.v, { n, door: door(W, C),
    tile: tile(W, String(n.v), { w: 1.05, h: 1.05, d: 0.5, size: 72 }),
    plate: tag(W, String(n.v), { font: "mono", size: o.plateSize ?? 64, weight: 700, color: P.ink }) }]));
  // stone paths (one per link), drawn on the ground from the parent's sill to the child's
  const pathMats = {}, paths = {};
  nodes.filter((n) => n.p !== null).forEach((n) => {
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(C.stone), roughness: 0.9, transparent: true, emissive: new THREE.Color("#000000") });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 0.04, 1), m); mesh.receiveShadow = true; W.scene.add(mesh);
    pathMats[n.v] = m; paths[n.v] = mesh;
  });
  const tint = { live: C.panel, cmp: P.coral, visited: P.teal, gone: C.gone, found: P.found, changed: P.changed, new: P.coral, bad: P.error };
  const tileTint = { live: C.tileLive, cmp: P.coral, visited: P.teal, gone: C.gone, found: P.found, changed: P.changed, new: P.coral, bad: P.error };
  const labelCol = (role) => ({ cmp: "#FFFFFF", visited: "#FFFFFF", found: "#FFFFFF", bad: "#FFFFFF", gone: dark(W) ? "#8A847E" : "#4A4540" }[role] ?? C.ink);
  const plateBg = (role) => ({ bad: P.error, cmp: P.coral, visited: P.teal, found: P.found, gone: dark(W) ? "#2A2724" : "#BDB6AE", changed: P.changed, new: P.coral }[role] ?? (dark(W) ? "#EFE6D6" : "#FFFFFF"));
  const tmp = new THREE.Color();
  const api = {
    base, D,
    pos: (v) => [base[v][0], 0, base[v][1]],
    set(t, s = {}) {
      const nodeK = clamp(s.node ?? 0), rd = s.refDist ?? 12;
      const where = (v) => (s.posOf ? s.posOf(v) ?? base[v] : base[v]);
      nodes.forEach((n) => {
        const v = n.v, k = D[v], role = s.role ? s.role(v) : "live", show = s.show ? s.show(v) : 1;
        const hidden = role === "hidden" || show <= 0.002;
        const [x, z] = where(v), lift = s.lift ? s.lift(v) : 0, sink = role === "gone" ? -0.12 : 0;
        const fade = hidden ? 0 : show * (role === "gone" ? (s.goneFade ?? 0.75) : 1);
        // the door: shrinks into the ground as the picture becomes the site's node tiles
        const dk = (1 - nodeK);
        k.door.g.position.set(x, sink + lift, z); k.door.g.scale.set(DS, Math.max(0.001, dk * show) * DS, DS);
        k.door.g.visible = fade * dk > 0.01;
        k.door.hinge.rotation.y = -(s.open ? s.open(v) : role === "gone" ? 0 : role === "visited" ? 1.7 : 0.35);
        tmp.set(tint[role] ?? C.panel); k.door.panelM.color.copy(tmp);
        k.door.panelM.emissive?.set(role === "cmp" || role === "found" ? tint[role] : "#000000"); k.door.panelM.emissiveIntensity = role === "cmp" || role === "found" ? 0.18 : 0;
        const lit = (s.lit ? s.lit(v) : role === "gone" ? 0 : 1) * fade;
        k.door.lampM.emissiveIntensity = 0.05 + 1.6 * lit; k.door.lampM.color.set(lit > 0.3 ? P.amber : C.gone);
        k.door.mats.forEach((m) => (m.opacity = fade));
        // the plate (doors) or the tile label (nodes)
        const txt = s.text ? s.text(v) : String(v);
        text(k.plate, `<span style="display:inline-block;background:${plateBg(role)};color:${labelCol(role)};border:3px solid ${role === "live" ? (dark(W) ? "#C9A13B" : "#B08A2E") : "transparent"};border-radius:14px;padding:0 16px">${txt}</span>`);
        pin(W, k.plate, [x, (DOOR.h + 0.95) * DS * dk * show + sink + lift, z], fade * dk * (s.labelOp ?? 1), { refDist: rd });
        const tk = nodeK * show;
        k.tile.set({ x, z, y: sink + lift, fade: hidden ? 0 : tk * (role === "gone" ? 0.8 : 1), scale: lerp(0.3, 1, tk) * TS, text: txt, tint: tileTint[role] ?? C.tileLive, tintK: 1, color: labelCol(role), refDist: rd, labelOp: tk > 0.5 ? (s.labelOp ?? 1) : 0, edge: role === "cmp" ? P.coral : undefined });
        // the link from the parent
        if (n.p !== null) {
          const m = paths[v], pm = pathMats[v], [px, pz] = where(n.p);
          const er = s.edge ? s.edge(v) : (role === "gone" ? "gone" : "live");
          const pshow = Math.min(show, s.show ? s.show(n.p) : 1);
          const dx = x - px, dz = z - pz, len = Math.hypot(dx, dz) - 0.2;
          m.position.set((x + px) / 2, 0.02 + (s.edgeY ?? 0), (z + pz) / 2); m.rotation.y = Math.atan2(-dz, dx);
          m.scale.set(Math.max(0.01, len * (s.edgeDraw ? s.edgeDraw(v) : 1)), 1, nodeK > 0.5 ? 0.13 : 0.32);
          if (s.edgeDraw) m.position.set(px + dx * 0.5 * s.edgeDraw(v), 0.02, pz + dz * 0.5 * s.edgeDraw(v));
          const col = { live: nodeK > 0.5 ? (dark(W) ? "#B8AE9E" : "#5E574F") : C.stone, path: P.teal, gone: C.goneEdge, found: P.found, new: P.coral, cut: P.error }[er] ?? C.stone;
          pm.color.set(col); pm.emissive.set(er === "path" || er === "found" || er === "new" ? col : "#000000"); pm.emissiveIntensity = 0.25;
          const efade = hidden ? 0 : pshow * (er === "gone" ? 0.6 : 1) * (er === "none" ? 0 : 1);
          pm.opacity = efade; m.visible = efade > 0.01;
        }
      });
    },
  };
  return api;
}

// ---------------------------------------------------------------- the signature: 1,023 doors
/**
 * bigGarden(W, {n, levels, SX, SZ, z0}) → api.set(t, {out(v) → 0..1 lantern-out amount, role(v)}). Values 1..n in a
 * perfect BST (root (n+1)/2); x = (v − root) * SX, z = z0 + depth * SZ. Doors and lanterns are instanced.
 */
export function bigGarden(W, o = {}) {
  const P = W.P, C = COL(W), n = o.n ?? 1023, SX = o.SX ?? 0.075, SZ = o.SZ ?? 3.2, z0 = o.z0 ?? -14, root = (n + 1) / 2;
  const depthOf = (v) => { let lo = 1, hi = n, d = 0; while (true) { const m = (lo + hi) / 2; if (v === m) return d; if (v < m) hi = m - 1; else lo = m + 1; d++; } };
  const parentOf = (v) => { let lo = 1, hi = n, p = null; while (true) { const m = (lo + hi) / 2; if (v === m) return p; p = m; if (v < m) hi = m - 1; else lo = m + 1; } };
  const LV = Math.round(Math.log2(n + 1)) - 1;
  // doors near the root have more room, so they are drawn bigger (a fan of lights that narrows to the leaves)
  const fac = (d) => Math.min(o.maxF ?? 5, 1.5 ** (LV - d));
  const nodes = [...Array(n)].map((_, i) => { const v = i + 1, d = depthOf(v); return { v, d, f: fac(d), x: (v - root) * SX, z: z0 + d * SZ, p: parentOf(v) }; });
  const doorG = new THREE.BoxGeometry(0.075, 0.24, 0.03), lampG = new THREE.SphereGeometry(0.055, 10, 8), edgeG = new THREE.BoxGeometry(1, 0.012, 0.035);
  const doorM = new THREE.MeshStandardMaterial({ roughness: 0.7 }), lampM = new THREE.MeshBasicMaterial({ toneMapped: false }), edgeM = new THREE.MeshStandardMaterial({ roughness: 0.9 });
  const doors = new THREE.InstancedMesh(doorG, doorM, n), lamps = new THREE.InstancedMesh(lampG, lampM, n), edges = new THREE.InstancedMesh(edgeG, edgeM, n);
  [doors, lamps, edges].forEach((m) => { m.frustumCulled = false; W.scene.add(m); }); doors.castShadow = true;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q0 = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  const lampOn = new THREE.Color(2.6, 1.75, 0.75), lampOff = new THREE.Color(dark(W) ? "#2A2622" : "#4E4843"), coral = new THREE.Color(P.coral), found = new THREE.Color(P.found);
  const woodC = new THREE.Color(C.panel), goneC = new THREE.Color(C.gone), stoneC = new THREE.Color(dark(W) ? "#9A8E7C" : "#C9BBA0"), tealC = new THREE.Color(P.teal);
  const byV = Object.fromEntries(nodes.map((k) => [k.v, k]));
  return {
    nodes, byV, depthOf, root, fac,
    pos: (v) => [byV[v].x, 0, byV[v].z],
    set(t, s = {}) {
      nodes.forEach((k, i) => {
        const out = clamp(s.out ? s.out(k.v) : 0), role = s.role ? s.role(k.v) : null, show = s.show ? s.show(k.v) : 1, f = k.f;
        // doors
        const hy = f * Math.max(0.001, show) * (1 - 0.4 * out);
        S.set(f, hy, f); V.set(k.x, 0.12 * hy, k.z); M.compose(V, Q0, S); doors.setMatrixAt(i, M);
        c.copy(woodC).lerp(goneC, out); if (role === "cmp") c.copy(coral); else if (role === "found") c.copy(found); else if (role === "path") c.copy(tealC);
        doors.setColorAt(i, c);
        // lanterns: warm on, grey when out; the asked door burns coral, the answer green, the walked path teal
        const big = role ? 2.4 : 1, lf = f ** 0.75;
        S.setScalar(lf * big * show * (1 - 0.45 * out)); V.set(k.x, (0.24 * f + 0.07 * lf * big) * show, k.z); M.compose(V, Q0, S); lamps.setMatrixAt(i, M);
        c.copy(lampOn).lerp(lampOff, out); if (role === "cmp") c.set(P.coral).multiplyScalar(2.4); else if (role === "found") c.set(P.found).multiplyScalar(2.4); else if (role === "path") c.set(P.teal).multiplyScalar(1.8);
        lamps.setColorAt(i, c);
        // the stone path from the parent
        if (k.p !== null) {
          const p = byV[k.p], dx = k.x - p.x, dz = k.z - p.z, len = Math.hypot(dx, dz);
          Q.setFromAxisAngle(Y, Math.atan2(-dz, dx)); S.set(len, 1, (f ** 0.6) * (role === "path" || role === "found" ? 2.6 : 1) * show); V.set((k.x + p.x) / 2, 0.012, (k.z + p.z) / 2);
          M.compose(V, Q, S);
          c.copy(stoneC).lerp(goneC, out * 0.8); if (role === "path" || role === "found") c.copy(role === "found" ? found : tealC);
        } else { S.set(0.0001, 0.0001, 0.0001); M.compose(V, Q0, S); c.copy(stoneC); }
        edges.setMatrixAt(i, M); edges.setColorAt(i, c);
      });
      [doors, lamps, edges].forEach((m) => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
    },
  };
}

// ---------------------------------------------------------------- s01: the post office and its counter
/** postOffice(W, {x, z}) → api.set(t, {lantern}) : a big paper house with a POST sign, a red post box, a long counter. */
export function postOffice(W, o = {}) {
  const P = W.P, C = COL(W), g = new THREE.Group(); W.scene.add(g); g.position.set(o.x ?? 0, 0, o.z ?? -3.2);
  const wallM = std(dark(W) ? "#6A6056" : "#E2D5BC", { r: 0.9 }), roofM = std(dark(W) ? "#7A3A2A" : "#9C4A32", { r: 0.85 }), woodM = std(C.wood, { r: 0.75 });
  box(g, wallM, 12, 4.2, 2.4, 0, 2.1, -1.4);
  [-1, 1].forEach((sd) => { const r = box(g, roofM, 13.4, 0.16, 2.1, 0, 4.72, -1.4 + sd * 0.92); r.rotation.x = sd * 0.52; });
  box(g, std(C.woodDark, { r: 0.7 }), 5.2, 0.9, 0.1, 0, 3.55, -0.15, false);
  [-4.2, 4.2].forEach((x) => { box(g, std("#3a2a10", { e: "#FFB347", ei: dark(W) ? 1.0 : 0.35 }), 1.6, 1.3, 0.04, x, 2.3, -0.18, false); box(g, std(C.wood), 1.8, 0.12, 0.12, x, 1.6, -0.12, false); });
  const sign = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:700;letter-spacing:0.12em">POST OFFICE</span>`, { size: 52, color: "#F2E6CF" });
  // the counter the name tiles sit on
  box(g, woodM, 13.5, 0.95, 1.4, 0, 0.475, 1.3); box(g, std(C.woodDark, { r: 0.7 }), 13.7, 0.08, 1.55, 0, 0.99, 1.3);
  // a red post box
  const pb = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.3, 20), std("#B8352E", { r: 0.5 })); pb.position.set(7.4, 0.65, 1.6); pb.castShadow = true; g.add(pb);
  const pbt = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), pb.material); pbt.position.set(7.4, 1.3, 1.6); g.add(pbt);
  return { g, top: 1.03, z: (o.z ?? -3.2) + 1.3, set(t, s = {}) { pin(W, sign, [o.x ?? 0, 3.55, (o.z ?? -3.2) - 0.05], s.signOp ?? 1, { refDist: s.refDist ?? 12 }); } };
}

// ---------------------------------------------------------------- HUD helpers (docked cards)
export function card2(W, o = {}) {
  const P = W.P;
  const el = tag(W, "", { size: o.size ?? 48, weight: o.weight ?? 600, color: P.ink });
  return {
    el,
    set(html, x, y, op, opt = {}) {
      text(el, `<div style="background:${P.raised};border:2px solid ${opt.edge ?? P.rule};border-radius:18px;padding:${opt.pad ?? "16px 34px"};box-shadow:0 18px 50px rgba(0,0,0,.2);text-align:center;${opt.style ?? ""}">${html}</div>`);
      hud(el, x, y, op, { ax: opt.ax ?? -50, ay: opt.ay ?? -50, scale: opt.scale ?? 1 });
    },
  };
}
export const mono = (s, c, px = 72, w = 700) => `<span style="font-family:'JetBrains Mono',monospace;font-size:${px}px;font-weight:${w};color:${c}">${s}</span>`;
export const cap = (s, c, px = 30) => `<div style="font-size:${px}px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${c}">${s}</div>`;
export const ring = (P, k) => `<svg width="56" height="56" viewBox="0 0 56 56" style="vertical-align:middle;margin-right:14px"><circle cx="28" cy="28" r="22" stroke="${P.rule}" stroke-width="6" fill="none"/><circle cx="28" cy="28" r="22" stroke="${P.coral}" stroke-width="6" fill="none" stroke-dasharray="138.2" stroke-dashoffset="${(138.2 * (1 - clamp(k))).toFixed(1)}" transform="rotate(-90 28 28)"/></svg>`;
/** The satchel of tool cards (left column), used in s02 and s11. */
export function satchelHtml(P, k1 = 1, k2 = 1) {
  return `${cap("Tara's satchel", P.ink3, 28)}<div style="font-size:46px;font-weight:650;text-align:left;margin-top:6px;opacity:${k1.toFixed(2)}">${mono("1", P.coral, 46)} Tree</div><div style="font-size:46px;font-weight:650;text-align:left;opacity:${k2.toFixed(2)}">${mono("2", P.coral, 46)} Halving</div>`;
}
/** A flat translucent pad on the lawn under a subtree (s04 callouts). pad.set({x0, x1, z0, z1, fade, color}) */
export function pad(W, color) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); mesh.rotation.x = -Math.PI / 2; W.scene.add(mesh);
  const edgeM = new THREE.LineBasicMaterial({ color: new THREE.Color(color), transparent: true });
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(1, 1)), edgeM); edge.rotation.x = -Math.PI / 2; W.scene.add(edge);
  return { set(s) { const f = s.fade ?? 1; mesh.visible = edge.visible = f > 0.01; mesh.scale.set(s.x1 - s.x0, s.z1 - s.z0, 1); mesh.position.set((s.x0 + s.x1) / 2, 0.03, (s.z0 + s.z1) / 2); edge.scale.copy(mesh.scale); edge.position.copy(mesh.position); edge.position.y = 0.035; m.opacity = 0.28 * f; edgeM.opacity = 0.9 * f; } };
}
export { tag, pill, pin, hud, text };
