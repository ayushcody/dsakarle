// world.js (Tries film only): Arjun's signpost trail in the forest, the lesson's trie picture, Tara's phone, the
// dictionary row and hash buckets of the cold open, and docked HUD helpers. Every text element is >= 40 px.
// Everything is a pure function of the values passed in (seeded layouts; no Math.random, Date or rAF).
//   moodOf(W, k)       morning (k = 0) -> midday (0.3) -> dusk (0.7) -> night (1). The dark theme is a moonlit blue night
//                      with the set lit by a moon key, a bright sky fill and warm lantern pools (never mostly black).
//   forest(W, o)       mossy forest floor, layered paper trees around an open clearing, grass tufts, fireflies at night.
//   trail(W, lay, o)   a trie laid on the ground (root at the back, children toward the camera; x = leaf order):
//                      trail mode (sandy roads, wooden signposts with a lantern, a letter sign on each road, a brass ring
//                      on word posts) morphing into the lesson's picture (node circles, inked edges with the letter on the
//                      edge, a double ring on word nodes).
//   phone(W)           the phone screen HUD: the typed letters and the suggestion chips.
import { THREE, clamp, lerp, rng, tag, pill, pin, hud, text, tile, E, ramp, win } from "./lib.js";

export const dark = (W) => W.P.ink === "#F5F5F4";
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: o.r ?? 0.85, metalness: o.m ?? 0, transparent: true, flatShading: !!o.flat, ...(o.e ? { emissive: new THREE.Color(o.e), emissiveIntensity: o.ei ?? 1 } : {}) });
export const COL = (W) => dark(W)
  ? { moss: "#55684A", sand: "#B49E7C", sandEdge: "#8E7B5E", wood: "#9A7552", woodDark: "#6A4E36", brass: "#E0B65A", node: "#E8DCC2", nodeDim: "#5E5850", ink: "#1C1917", lineLive: "#C9BEA9", lantOff: "#3C3631" }
  : { moss: "#97A57A", sand: "#E2CDA2", sandEdge: "#B89E72", wood: "#80603F", woodDark: "#5A4230", brass: "#C99A2E", node: "#EFE5CE", nodeDim: "#A8A096", ink: "#1C1917", lineLive: "#5E574F", lantOff: "#7A716A" };

// ---------------------------------------------------------------- mood: sky re-grade + set lighting
const SKYS = {
  light: [[0, "#88AACB", "#EEDDBD"], [0.3, "#7FA6CE", "#E6E2CF"], [0.7, "#7685AE", "#EDB98C"], [1, "#4E6390", "#B7A9A4"]],
  dark: [[0, "#2A3E64", "#6B6F86"], [0.3, "#2A3E64", "#6B6F86"], [0.7, "#24365A", "#6A5560"], [1, "#1C2C4C", "#46557A"]],
};
const skyAt = (list, k) => { let i = 0; while (i < list.length - 2 && k > list[i + 1][0]) i++; const a = list[i], b = list[i + 1], f = clamp((k - a[0]) / (b[0] - a[0])); return [new THREE.Color(a[1]).lerp(new THREE.Color(b[1]), f), new THREE.Color(a[2]).lerp(new THREE.Color(b[2]), f)]; };
/** moodOf(W, k, {lantern, warm, bloom, aperture}) → lantern level 0..1 */
export function moodOf(W, k, o = {}) {
  const d = dark(W);
  W.mood({ sun: d ? 0.12 : clamp(1 - Math.abs(k - 0.7) / 0.35) * 0.8 + (k < 0.2 ? 0.25 : 0), aperture: o.aperture ?? 0.0008, bloom: o.bloom ?? 0.42 });
  if (!W.__dome) {
    W.__dome = W.scene.children.find((c) => c.material && c.material.uniforms && c.material.uniforms.sunK);
    W.__hemi = W.scene.children.find((c) => c.isHemisphereLight);
    W.__amb = W.scene.children.find((c) => c.isAmbientLight);
    W.__moon = new THREE.DirectionalLight(new THREE.Color("#B8C8FF"), 0); W.__moon.position.set(8, 14, 10); W.scene.add(W.__moon);
    W.__warm = new THREE.PointLight(new THREE.Color("#FFB86B"), 0, 30, 1.2); W.__warm.position.set(0, 6.5, 2); W.scene.add(W.__warm);
  }
  const [top, hor] = skyAt(SKYS[d ? "dark" : "light"], k), u = W.__dome?.material.uniforms;
  if (u) { u.top.value.copy(top); u.hor.value.copy(hor); W.scene.fog.color.copy(hor); }
  if (d) {
    W.__hemi.color.set("#A3B8E4"); W.__hemi.groundColor.set("#6B5A48"); W.__hemi.intensity = 1.15;
    W.__amb.intensity = 0.5; W.key.intensity = 1.15; W.__moon.intensity = 0.95;
    W.floor.material.color.set("#5E5346");
  } else {
    W.__moon.intensity = 0.3 * clamp((k - 0.6) / 0.4);
    W.key.intensity = W.P.key * lerp(1, 0.7, clamp((k - 0.6) / 0.4));
  }
  const lan = o.lantern ?? (d ? 1 : clamp((k - 0.55) / 0.4));
  W.__warm.intensity = (d ? 16 : 6) * lan * (o.warm ?? 1);
  return lan;
}

// ---------------------------------------------------------------- the forest
/** forest(W, {cx, cz, clear: [x0, x1, z0, z1], seed}) → api.set(t, {fireflies}) */
export function forest(W, o = {}) {
  const d = dark(W), C = COL(W), r = rng(o.seed ?? 41), cx = o.cx ?? 0, cz = o.cz ?? 0;
  const [cx0, cx1, cz0, cz1] = o.clear ?? [-11, 11, -9, 12];
  // the mossy floor, with a grain so it never reads as flat colour
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d");
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256);
  const rr = rng(7);
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${rr() < 0.5 ? "60,40,10" : "0,30,0"},${(0.025 + rr() * 0.035).toFixed(3)})`; g.beginPath(); g.arc(rr() * 256, rr() * 256, 10 + rr() * 22, 0, 7); g.fill(); } for (let i = 0; i < 1100; i++) { g.fillStyle = `rgba(0,0,0,${(0.03 + rr() * 0.07).toFixed(3)})`; g.fillRect(rr() * 256, rr() * 256, 2 + rr() * 3, 2 + rr() * 3); }
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(14, 14); tex.colorSpace = THREE.SRGBColorSpace;
  const moss = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ color: new THREE.Color(C.moss), roughness: 1, map: tex }));
  moss.rotation.x = -Math.PI / 2; moss.position.set(cx, 0.002, cz); moss.receiveShadow = true; W.scene.add(moss);
  const greens = d ? ["#3B6E5C", "#467A63", "#2F5E50", "#55856A"] : ["#5E8F6B", "#6E9C72", "#4E7E62", "#7FA77A"];
  const spots = [];
  for (let i = 0; i < (o.n ?? 130); i++) {
    const x = cx + (r() - 0.5) * 80, z = cz - 40 + r() * 52;
    if (x > cx0 - 1 && x < cx1 + 1 && z > cz0 - 1) continue; // keep the clearing (and the camera side) open
    if (z > cz1) continue;
    spots.push({ x, z, s: 0.9 + r() * 1.4, pine: r() < 0.6, c: greens[Math.floor(r() * greens.length)] });
  }
  const N = spots.length, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Pv = new THREE.Vector3(), col = new THREE.Color();
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.24, 1, 7), std(d ? "#6A5240" : "#7A5A42"), N);
  const cones = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7), std("#ffffff", { flat: true }), N * 2);
  const balls = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), std("#ffffff", { flat: true }), N);
  let nc = 0, nb = 0;
  spots.forEach((p, i) => {
    const s = p.s;
    M.compose(Pv.set(p.x, 1.1 * s, p.z), Q.identity(), S.set(s, 2.2 * s, s)); trunks.setMatrixAt(i, M);
    if (p.pine) [[2.6, 1.5, 2.4], [3.9, 1.1, 1.9]].forEach(([y, w, h]) => { M.compose(Pv.set(p.x, y * s, p.z), Q.identity(), S.set(w * s, h * s, w * s)); cones.setMatrixAt(nc, M); cones.setColorAt(nc++, col.set(p.c)); });
    else { M.compose(Pv.set(p.x, 3.0 * s, p.z), Q.identity(), S.set(1.5 * s, 1.35 * s, 1.5 * s)); balls.setMatrixAt(nb, M); balls.setColorAt(nb++, col.set(p.c)); }
  });
  cones.count = nc; balls.count = nb;
  [trunks, cones, balls].forEach((m) => { m.castShadow = true; m.receiveShadow = true; W.scene.add(m); });
  // grass tufts and a few stones scattered over the floor
  const tufts = new THREE.InstancedMesh(new THREE.ConeGeometry(0.16, 0.45, 4), std(d ? "#4C7A56" : "#6E9466", { flat: true }), 260);
  const tc = o.noTufts; for (let i = 0; i < 260; i++) { const x = cx + (r() - 0.5) * 40, z = cz - 14 + r() * 26, sy = 0.6 + r(); const off = tc && x > tc[0] && x < tc[1] && z > tc[2] && z < tc[3]; M.compose(Pv.set(x, off ? -5 : 0.18, z), Q.identity(), S.set(1, sy, 1)); tufts.setMatrixAt(i, M); }
  W.scene.add(tufts);
  // fireflies at night
  const ff = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.6, 0.7), transparent: true, toneMapped: false }), 70);
  ff.frustumCulled = false; W.scene.add(ff);
  const F = [...Array(70)].map(() => ({ x: cx + (r() - 0.5) * 30, y: 0.6 + r() * 4.5, z: cz + (r() - 0.5) * 18 - 2, ph: r() * 6, sp: 0.3 + r() * 0.5 }));
  return {
    set(t, s = {}) {
      const fk = s.fireflies ?? (d ? 1 : 0);
      ff.visible = fk > 0.01; ff.material.opacity = fk;
      F.forEach((f, i) => { M.compose(Pv.set(f.x + Math.sin(t * f.sp + f.ph) * 0.8, f.y + Math.sin(t * f.sp * 1.7 + f.ph) * 0.3, f.z + Math.cos(t * f.sp + f.ph) * 0.6), Q.identity(), S.setScalar(0.6 + 0.4 * Math.sin(t * 3 + f.ph * 3))); ff.setMatrixAt(i, M); });
      ff.instanceMatrix.needsUpdate = true;
    },
  };
}

// ---------------------------------------------------------------- the trail / the trie picture
const X = new THREE.Vector3(1, 0, 0), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3();
/**
 * trail(W, lay, {SX, SZ, z0, cx, y0, vertical, SY, top, nodeR, letters, size, lantern})
 *   lay = code layout [{id, prefix, ch, d, x, p, term}].
 * api.pos(id) → [x, y, z]; api.along(ids, k) → a point k (0..ids.length-1) along a path of node ids.
 * api.set(t, { mode 0 (trail) .. 1 (diagram), show(id) 0..1, role(id): live|focus|visited|changed|found|error|dim,
 *   edge(id): role of the road from id's parent, edgeDraw(id) 0..1, ring(id) 0..1 (word marker shown), lit(id) 0..1,
 *   letterOp(id), labelOp, refDist, text(id) (a label inside the node, diagram mode), textOp })
 */
export function trail(W, lay, o = {}) {
  const P = W.P, C = COL(W), d = dark(W);
  const SX = o.SX ?? 2.6, SZ = o.SZ ?? 2.4, z0 = o.z0 ?? -4, cx = o.cx ?? 0, R = o.nodeR ?? 0.5, vert = !!o.vertical;
  const xs = lay.map((n) => n.x), mid = (Math.min(...xs) + Math.max(...xs)) / 2;
  const base = Object.fromEntries(lay.map((n) => [n.id, vert ? [cx + (n.x - mid) * SX, (o.top ?? 6) - n.d * (o.SY ?? 1.6), z0] : [cx + (n.x - mid) * SX, o.y0 ?? 0, z0 + n.d * SZ]]));
  const byId = Object.fromEntries(lay.map((n) => [n.id, n]));
  const PS = o.postScale ?? 1;
  const roleCol = { focus: P.coral, visited: P.teal, changed: P.amber, found: P.found, error: P.error, path: P.teal };
  const discG = new THREE.CylinderGeometry(R, R, 0.2, 40), rimG = new THREE.CylinderGeometry(R * 1.1, R * 1.1, 0.12, 40), ringG = new THREE.TorusGeometry(R * 1.32, R * 0.12, 10, 48);
  const postG = new THREE.BoxGeometry(0.14, 1, 0.14), lampG = new THREE.SphereGeometry(0.17, 18, 12), wringG = new THREE.TorusGeometry(0.2, 0.04, 8, 28);
  const forkG = new THREE.CylinderGeometry(0.62, 0.66, 0.04, 32), edgeG = new THREE.BoxGeometry(1, 1, 1), signG = new THREE.BoxGeometry(0.62, 0.48, 0.05), stakeG = new THREE.BoxGeometry(0.06, 0.8, 0.06);
  const N = Object.fromEntries(lay.map((n) => {
    const discM = std(C.node, { r: 0.6 }), ringM = std(P.ink2, { r: 0.5 }), rimM = std(d ? "#2A2622" : "#4A3F35", { r: 0.7 });
    const disc = new THREE.Mesh(discG, discM), ring = new THREE.Mesh(ringG, ringM), rim = new THREE.Mesh(rimG, rimM); W.scene.add(rim);
    disc.castShadow = true; disc.receiveShadow = true; ring.castShadow = true;
    if (vert) { disc.rotation.x = Math.PI / 2; } else { ring.rotation.x = Math.PI / 2; }
    const postM = std(C.wood, { r: 0.8 }), lampM = std(C.lantOff, { r: 0.3, e: "#FFB347", ei: 0 }), wringM = std(C.brass, { r: 0.3, m: 0.6, e: C.brass, ei: 0.15 });
    const post = new THREE.Mesh(postG, postM), lamp = new THREE.Mesh(lampG, lampM), wring = new THREE.Mesh(wringG, wringM);
    post.castShadow = lamp.castShadow = wring.castShadow = true;
    W.scene.add(disc, ring, post, lamp, wring);
    const el = tag(W, "", { font: "mono", size: o.textSize ?? 48, weight: 700, color: C.ink });
    const forkM = std(C.sand, { r: 0.95 }), fork = new THREE.Mesh(forkG, forkM); fork.receiveShadow = true; W.scene.add(fork);
    // the road from the parent, its letter sign and the letter
    let edge = null;
    if (n.p !== null) {
      const em = std(C.sand, { r: 0.95 }), mesh = new THREE.Mesh(edgeG, em); mesh.receiveShadow = true; W.scene.add(mesh);
      const sm = std(C.wood, { r: 0.8 }), sign = new THREE.Mesh(signG, sm), stake = new THREE.Mesh(stakeG, sm); sign.castShadow = stake.castShadow = true; W.scene.add(sign, stake);
      const lt = tag(W, "", { font: "mono", size: o.size ?? 56, weight: 700, color: C.ink });
      edge = { mesh, em, sign, stake, sm, lt };
    }
    return [n.id, { n, rim, rimM, fork, forkM, disc, discM, ring, ringM, post, postM, lamp, lampM, wring, wringM, el, edge }];
  }));
  const pos = (id) => base[id];
  const tmp = new THREE.Color(), tmp2 = new THREE.Color();
  const api = {
    base, byId, N, lay,
    pos,
    along(ids, k) {
      const i = Math.min(ids.length - 2, Math.max(0, Math.floor(k))), f = clamp(k - i);
      if (ids.length < 2) return pos(ids[0]);
      const a = pos(ids[i]), b = pos(ids[i + 1]);
      return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
    },
    set(t, s = {}) {
      const mk = clamp(s.mode ?? 0), rd = s.refDist ?? 12, tk = 1 - mk;
      lay.forEach((n) => {
        const k = N[n.id], [x, y, z] = pos(n.id), show = clamp(s.show ? s.show(n.id) : 1);
        const role = s.role ? s.role(n.id) ?? "live" : "live", dim = role === "dim";
        const vis = show > 0.002;
        // --- diagram node: a disc, coloured by role; the double ring on word nodes
        const ds = mk * show;
        k.disc.visible = vis && ds > 0.01; k.disc.position.set(x, vert ? y : y + 0.1 * ds, z); k.disc.scale.setScalar(Math.max(0.001, lerp(0.4, 1, ds)) * (s.nodeScale ?? 1));
        k.rim.visible = k.disc.visible; k.rim.position.set(x, vert ? y : y + 0.05 * ds, vert ? z - 0.05 : z); k.rim.rotation.copy(k.disc.rotation); k.rim.scale.copy(k.disc.scale); k.rimM.opacity = ds * (dim ? 0.5 : 1);
        tmp.set(roleCol[role] ?? (dim ? C.nodeDim : C.node)); k.discM.color.copy(tmp); k.discM.opacity = ds * (dim ? 0.8 : 1);
        k.discM.emissive.set(roleCol[role] ? roleCol[role] : "#000000"); k.discM.emissiveIntensity = roleCol[role] ? 0.22 : 0;
        const rk = clamp(s.ring ? s.ring(n.id) : n.term ? 1 : 0);
        k.ring.visible = vis && ds * rk > 0.01; k.ring.position.set(x, vert ? y : y + 0.1, z); k.ring.scale.setScalar(Math.max(0.001, lerp(1.4, 1, rk)) * (s.nodeScale ?? 1));
        k.ringM.color.set(role === "found" ? P.found : role === "error" ? P.error : role === "changed" && rk < 1 ? P.amber : dim ? C.nodeDim : (d ? "#E9DFC9" : P.ink2)); k.ringM.opacity = ds * rk;
        // --- trail post: wood, a lantern on top, a brass ring for word posts
        const ph = 1.25 * PS * tk * show, qx = x - 0.62 * PS * tk, qz = z - 0.25 * PS * tk;
        k.fork.visible = vis && tk > 0.01 && !vert; k.fork.position.set(x, y + 0.02, z); k.fork.scale.set(PS * show, 1, PS * show); k.forkM.opacity = tk * show;
        { const er0 = s.edge ? s.edge(n.id) : null; k.forkM.color.set(C.sand); if (roleCol[er0]) k.forkM.color.lerp(tmp2.set(roleCol[er0]), 0.75); k.forkM.emissive.set(roleCol[er0] ?? "#000000"); k.forkM.emissiveIntensity = roleCol[er0] ? 0.25 : 0; }
        k.post.visible = k.lamp.visible = vis && tk > 0.01;
        k.post.scale.set(PS, Math.max(0.001, ph), PS); k.post.position.set(qx, y + ph / 2, qz);
        k.postM.opacity = show;
        const lit = clamp(s.lit ? s.lit(n.id) : 0);
        k.lamp.position.set(qx, y + ph + 0.12 * PS, qz); k.lamp.scale.setScalar(0.85 * PS * tk * show * (1 + 0.35 * lit));
        tmp.set(roleCol[role] ?? P.amber); k.lampM.color.copy(lit > 0.02 || roleCol[role] ? tmp : tmp2.set(C.lantOff)); k.lampM.emissive.copy(tmp); k.lampM.emissiveIntensity = 0.05 + 2.2 * lit + (roleCol[role] ? 0.8 : 0);
        k.lampM.opacity = show;
        k.wring.visible = vis && tk * rk > 0.01; k.wring.position.set(qx, y + ph * 0.62, qz + 0.09 * PS + 0.02); k.wring.scale.setScalar(PS * tk * rk * show * (1 + 0.4 * (s.ringPop ? s.ringPop(n.id) : 0)));
        k.wringM.emissiveIntensity = 0.15 + (s.ringPop ? 1.2 * s.ringPop(n.id) : 0);
        // label inside the node (diagram mode)
        const tx = s.text ? s.text(n.id) : null;
        if (tx) text(k.el, tx);
        pin(W, k.el, vert ? [x, y, z + 0.2] : [x, y + 0.25, z + 0.05], tx ? ds * (s.textOp ?? 1) : 0, { refDist: rd });
        // --- the road from the parent
        if (k.edge) {
          const e = k.edge, [px, py, pz] = pos(n.p), er = s.edge ? s.edge(n.id) ?? "live" : "live";
          const pshow = Math.min(show, s.show ? clamp(s.show(n.p)) : 1), draw = clamp(s.edgeDraw ? s.edgeDraw(n.id) : 1) * (show > 0.002 ? 1 : 0);
          _a.set(px, py, pz); _b.set(x, y, z); _d.subVectors(_b, _a); const L = _d.length(); _d.normalize();
          const inset = lerp(0.0, R * 1.0, mk), len = Math.max(0.001, (L - 2 * inset) * draw);
          const w = lerp(0.85 * PS, 0.11, mk), th = lerp(0.03, 0.06, mk);
          e.mesh.quaternion.setFromUnitVectors(X, _d);
          e.mesh.scale.set(len, vert ? w : th, vert ? th : w);
          e.mesh.position.copy(_a).addScaledVector(_d, inset + len / 2); if (!vert) e.mesh.position.y = py + th / 2 + 0.004 + (roleCol[er] ? 0.012 + 0.008 * Object.keys(roleCol).indexOf(er) : 0) + (n.d % 2) * 0.005;   // no two overlapping road tops at one height (z-fight flicker)
          const ecol = roleCol[er] ?? (er === "dim" ? C.nodeDim : null);
          tmp.set(ecol ?? (mk > 0.5 ? C.lineLive : C.sand)); if (!ecol) tmp.lerp(tmp2.set(C.lineLive), mk);
          e.em.color.copy(tmp); e.em.emissive.set(ecol ?? "#000000"); e.em.emissiveIntensity = ecol ? 0.3 : 0;
          const efade = pshow * (er === "none" ? 0 : 1);
          e.em.opacity = efade; e.mesh.visible = efade > 0.01 && draw > 0.005;
          // the letter sign: 40% down the road, standing (trail) / the letter on the edge (diagram)
          const f = 0.45, sx = lerp(px, x, f), sz = lerp(pz, z, f), sy = lerp(py, y, f);
          const lop0 = n.ch ? clamp(s.letterOp ? s.letterOp(n.id) : 1) : 0;
          e.sign.visible = e.stake.visible = efade * tk > 0.01 && draw > 0.9 && !vert && lop0 > 0.01;
          e.stake.scale.set(PS, PS, PS); e.stake.position.set(sx + 0.62 * PS, 0.4 * PS, sz); e.sign.scale.setScalar(PS); e.sign.position.set(sx + 0.62 * PS, 0.95 * PS, sz + 0.02);
          e.sm.opacity = efade;
          const lop = n.ch ? efade * clamp(s.letterOp ? s.letterOp(n.id) : 1) * (s.labelOp ?? 1) * (draw > 0.6 ? 1 : 0) : 0;
          const bg = ecol ?? (d ? "#F2E8D4" : "#FFFFFF"), fg = ecol ? "#FFFFFF" : C.ink;
          text(e.lt, `<span style="display:inline-block;min-width:1.1em;text-align:center;background:${bg};color:${fg};border:3px solid ${ecol ?? (d ? "#B49E7C" : "#8C7B66")};border-radius:12px;padding:0 10px;line-height:1.2">${n.ch}</span>`);
          const lx = vert ? sx + 0.32 : lerp(sx + 0.62 * PS, sx + 0.28, mk), ly = vert ? sy : lerp(0.98 * PS, 0.15, mk), lz = vert ? z + 0.2 : lerp(sz + 0.1, sz, mk);
          pin(W, e.lt, [lx, ly, lz], lop, { refDist: rd });
        }
      });
    },
  };
  return api;
}

// ---------------------------------------------------------------- the Stage board under the lesson's picture
/** A kraft-paper board laid on the forest floor (the site's Stage): bd.set({x0, x1, z0, z1, fade}) rises from the ground. */
export function board(W) {
  const d = dark(W);
  const m = std(d ? "#7C7160" : "#BFAF8E", { r: 0.95 }), em = std(d ? "#5A5144" : "#9C8C6E", { r: 0.9 });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), m), rim = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), em);
  slab.receiveShadow = true; rim.receiveShadow = true; rim.castShadow = true; W.scene.add(rim, slab);
  return {
    set(s) {
      const f = clamp(s.fade ?? 1), w = s.x1 - s.x0, h = s.z1 - s.z0, cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2;
      slab.visible = rim.visible = f > 0.01; m.opacity = em.opacity = f;
      const y = -0.2 * (1 - f);
      slab.scale.set(w, 0.06, h); slab.position.set(cx, y + 0.03, cz);
      rim.scale.set(w + 0.3, 0.05, h + 0.3); rim.position.set(cx, y + 0.02, cz);
    },
  };
}

// ---------------------------------------------------------------- Tara's phone (a small prop in her hand, and the screen HUD)
export function phoneProp(W) {
  const g = new THREE.Group(); W.scene.add(g);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.22, 0.02), std("#22252B", { r: 0.4 }));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.19), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.5, 1.7), toneMapped: false }));
  scr.position.z = 0.011; g.add(body, scr);
  return { set(s) { g.visible = (s.fade ?? 1) > 0.01; g.position.set(s.x, s.y, s.z); g.scale.setScalar(s.scale ?? 1); g.rotation.set(-0.5, 0, 0); } };
}
/** The phone screen: a docked HUD card. html(P, typed, chips [{w, k, hi}], caretOn) */
export function phoneHtml(P, typed, chips, caret = true) {
  const d = P.ink === "#F5F5F4";
  const chip = (c) => `<span style="display:inline-block;margin:6px 6px;padding:6px 22px;border-radius:999px;font-size:46px;font-weight:650;background:${c.hi ? P.coral : (d ? "#2A2724" : "#EFEAE3")};color:${c.hi ? "#fff" : P.ink};opacity:${c.k.toFixed(2)};transform:translateY(${(18 * (1 - c.k)).toFixed(1)}px) scale(${(0.85 + 0.15 * c.k).toFixed(3)})">${c.w}</span>`;
  return `<div style="width:640px;border-radius:44px;padding:26px 26px 30px;background:${d ? "#1B1A18" : "#FFFFFF"};border:6px solid ${d ? "#4A4540" : "#3A3633"};box-shadow:0 24px 60px rgba(0,0,0,.28)">
    <div style="font-size:40px;font-weight:600;color:${P.ink3};text-align:left;margin:0 6px 10px">To: cousin</div>
    <div style="text-align:left;font-size:60px;font-weight:600;color:${P.ink};padding:10px 24px;border-radius:22px;background:${d ? "#121110" : "#F5F5F4"};border:3px solid ${P.rule};min-height:84px">${typed}<span style="display:inline-block;width:5px;height:58px;vertical-align:-8px;margin-left:4px;background:${P.coral};opacity:${caret ? 1 : 0}"></span></div>
    <div style="margin-top:14px;min-height:76px;text-align:left;white-space:normal">${chips.map(chip).join("")}</div></div>`;
}

// ---------------------------------------------------------------- HUD helpers
export function card2(W, o = {}) {
  const P = W.P;
  const el = tag(W, "", { size: o.size ?? 48, weight: o.weight ?? 600, color: P.ink });
  return {
    el,
    set(html, x, y, op, opt = {}) {
      text(el, `<div style="background:${P.raised};border:3px solid ${opt.edge ?? P.rule};border-radius:20px;padding:${opt.pad ?? "16px 34px"};box-shadow:0 18px 50px rgba(0,0,0,.2);text-align:center;${opt.style ?? ""}">${html}</div>`);
      hud(el, x, y, op, { ax: opt.ax ?? -50, ay: opt.ay ?? -50, scale: opt.scale ?? 1 });
    },
  };
}
export const mono = (s, c, px = 72, w = 700) => `<span style="font-family:'JetBrains Mono',monospace;font-size:${px}px;font-weight:${w};color:${c}">${s}</span>`;
export const cap = (s, c, px = 40) => `<div style="font-size:${px}px;font-weight:650;letter-spacing:0.06em;text-transform:uppercase;color:${c}">${s}</div>`;
export const ringSvg = (P, k) => `<svg width="56" height="56" viewBox="0 0 56 56" style="vertical-align:middle;margin-right:14px"><circle cx="28" cy="28" r="22" stroke="${P.rule}" stroke-width="6" fill="none"/><circle cx="28" cy="28" r="22" stroke="${P.coral}" stroke-width="6" fill="none" stroke-dasharray="138.2" stroke-dashoffset="${(138.2 * (1 - clamp(k))).toFixed(1)}" transform="rotate(-90 28 28)"/></svg>`;
/** A letter chip: the trie's edge letter, in HUD text. */
export const chipL = (P, ch, c) => `<span style="display:inline-block;font-family:'JetBrains Mono',monospace;font-size:56px;font-weight:700;padding:0 14px;margin:0 4px;border-radius:12px;background:${c ?? P.sunken};color:${c ? "#fff" : P.ink};border:3px solid ${c ?? P.rule}">${ch}</span>`;
/** The film's eyebrow (top left), at >= 40 px: "TRIES 05 Watch it run". */
export function eyebrow40(W, index, title) {
  const P = W.P;
  const el = tag(W, `<span style="letter-spacing:0.08em;text-transform:uppercase;font-size:40px;font-weight:650;color:${P.ink3}">Tries</span><span style="display:inline-block;width:16px"></span><span style="font-family:'JetBrains Mono',monospace;font-size:40px;color:${P.coral}">${String(index).padStart(2, "0")}</span><span style="display:inline-block;width:16px"></span><span style="font-size:42px;font-weight:650;color:${P.ink2}">${title}</span>`, { size: 42 });
  el.style.background = dark(W) ? "rgba(18,17,16,0.66)" : "rgba(250,250,249,0.82)"; el.style.padding = "10px 22px"; el.style.borderRadius = "14px";
  return (t, dur) => hud(el, 64, 44, win(t, 0.25, dur - 0.6));
}
/** Tara's satchel of tool cards (s02, s11). */
export function satchelHtml(P, k1 = 1, k2 = 1) {
  return `${cap("Tara's satchel", P.ink3, 40)}<div style="font-size:48px;font-weight:650;text-align:left;margin-top:6px;opacity:${k1.toFixed(2)}">${mono("1", P.coral, 48)} Trees</div><div style="font-size:48px;font-weight:650;text-align:left;opacity:${k2.toFixed(2)}">${mono("2", P.coral, 48)} Prefixes</div>`;
}
export const panel = (W) => (dark(W) ? "rgba(18,17,16,.78)" : "rgba(250,250,249,.88)");

/** A row of crates (hash buckets), numbered. bk.set({x0, z, dx, fade, hi(i) 0..1}) */
export function buckets(W, n) {
  const C = COL(W), P = W.P;
  const items = [...Array(n)].map((_, i) => {
    const g = new THREE.Group(); W.scene.add(g);
    const m = std(C.wood, { r: 0.8 }), mi = std(C.woodDark, { r: 0.9 });
    const add = (w, h, dd, x, y, z, mm) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), mm); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; g.add(b); };
    add(1.28, 0.12, 0.98, 0, 0.06, 0, mi);   /* floor inset 1 cm: its faces were coplanar with the walls' outer faces (z-fight flicker) */ add(1.3, 0.7, 0.1, 0, 0.35, 0.45, m); add(1.3, 0.7, 0.1, 0, 0.35, -0.45, m); add(0.1, 0.7, 1.0, 0.6, 0.35, 0, m); add(0.1, 0.7, 1.0, -0.6, 0.35, 0, m);
    const el = tag(W, String(i), { font: "mono", size: 48, weight: 700, color: P.ink });
    return { g, m, el };
  });
  return {
    set(s) {
      items.forEach((it, i) => {
        const x = s.x0 + i * (s.dx ?? 1.7), f = s.fade ?? 1, h = s.hi ? s.hi(i) : 0;
        it.g.position.set(x, 0, s.z); it.g.visible = f > 0.01; it.g.scale.setScalar(lerp(0.5, 1, f));
        it.m.emissive.set(P.coral); it.m.emissiveIntensity = 0.35 * h;
        text(it.el, `<span style="display:inline-block;background:${h > 0.5 ? P.coral : W.P.raised};color:${h > 0.5 ? "#fff" : P.ink};border-radius:10px;padding:0 12px">${i}</span>`);
        pin(W, it.el, [x, 0.05, s.z + 0.9], f, { refDist: s.refDist ?? 12 });
      });
    },
  };
}
export { tag, pill, pin, hud, text, tile };
