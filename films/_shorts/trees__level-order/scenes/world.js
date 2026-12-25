// world.js (Trees film only): the forest clearing on lantern-festival night, the site's binary-tree picture as paper
// lanterns on ropes, the call stack as sticky notes, the festival crew, and docked HUD helpers.
// Everything is a pure function of the values passed in (seeded layouts; no Math.random, Date or rAF).
//   moodOf(W, k)     golden dusk (k = 0) -> evening / night (k = 1); re-grades the kit sky so the dark theme is a blue
//                    moonlit night (never black) and lights the set with a moon and lantern light. Returns the lantern level.
//   forest(W, o)     layered paper forest around the clearing, the giant festival tree with its bough, fireflies at night.
//   btree(W, lay, o) the binary-tree picture: lantern nodes (value on the front), rope links, null stubs, role rings.
//   notes(W, max)    the call stack: sticky notes stacked upward, "dfs(7)" etc.
//   crew(W)          the festival crew (walkers with number badges).
import { THREE, clamp, lerp, rng, tag, pill, pin as pinKit, hud, text, tile, walker, E, ramp, win } from "./lib.js";

export const dark = (W) => W.P.ink === "#F5F5F4";
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: o.r ?? 0.85, metalness: 0, transparent: !!o.t, flatShading: !!o.flat, ...(o.e ? { emissive: new THREE.Color(o.e), emissiveIntensity: o.ei ?? 1 } : {}) });

// ---------------------------------------------------------------- mood: sky re-grade + set lighting
const SKYS = {
  light: { top0: "#86A9C6", hor0: "#F1CFA0", top1: "#6584AA", hor1: "#D7BFA8" },
  dark: { top0: "#3E5F92", hor0: "#93808F", top1: "#35538A", hor1: "#7484AA" }, // a lifted blue night: never near-black
};
export function moodOf(W, k, o = {}) {
  const d = dark(W);
  W.mood({ sun: d ? 0.15 * (1 - k) : lerp(0.75, 0.25, k), aperture: o.aperture ?? 0.0010, bloom: o.bloom ?? 0.45 });
  if (!W.__dome) {
    W.__dome = W.scene.children.find((c) => c.material && c.material.uniforms && c.material.uniforms.sunK);
    W.__hemi = W.scene.children.find((c) => c.isHemisphereLight);
    W.__amb = W.scene.children.find((c) => c.isAmbientLight);
    W.__moon = new THREE.DirectionalLight(new THREE.Color("#B8C8FF"), 0); W.__moon.position.set(8, 14, 10); W.scene.add(W.__moon);
    W.__warm = new THREE.PointLight(new THREE.Color("#FFB86B"), 0, 26, 1.3); W.__warm.position.set(0, 7.5, 3); W.scene.add(W.__warm);
  }
  const S = SKYS[d ? "dark" : "light"], u = W.__dome?.material.uniforms;
  if (u) {
    u.top.value.set(S.top0).lerp(new THREE.Color(S.top1), k);
    u.hor.value.set(S.hor0).lerp(new THREE.Color(S.hor1), k);
    W.scene.fog.color.copy(u.hor.value);
  }
  if (d) {
    // the set is lit: a cool moon key, a bright sky fill, and warm lantern light from the tree
    W.__hemi.color.set("#9FB4E0"); W.__hemi.groundColor.set("#6B5A48"); W.__hemi.intensity = 1.25;
    W.__amb.intensity = 0.55; W.key.intensity = 1.1; W.__moon.intensity = 0.9;
    W.floor.material.color.set("#74665A"); // a mid-dark ground, never black
  } else {
    W.__moon.intensity = 0.25 * k;
  }
  const lan = o.lantern ?? (d ? 1 : lerp(0.15, 0.85, k));
  W.__warm.intensity = (d ? 18 : 5) * lan * (o.warm ?? 1);
  return lan;
}

// ---------------------------------------------------------------- the forest and the giant festival tree
/** forest(W, {cx, cz, giant: true|false}) → api.set(t, {fireflies 0..1, lantern 0..1}) */
export function forest(W, o = {}) {
  const d = dark(W), r = rng(o.seed ?? 41), cx = o.cx ?? 0, cz = o.cz ?? -2;
  const greens = d ? ["#3B6E5C", "#467A63", "#2F5E50", "#55856A"] : ["#5E8F6B", "#6E9C72", "#4E7E62", "#7FA77A"];
  const trunkC = d ? "#6A5240" : "#7A5A42";
  const spots = [];
  for (let i = 0; i < 90; i++) {
    const a = lerp(-Math.PI * 1.02, 0.02, r()), rad = lerp(11, 34, Math.pow(r(), 0.8));
    const x = cx + Math.cos(a) * rad * 1.25, z = cz + Math.sin(a) * rad;
    if (z > -6 && Math.abs(x - cx) < 13) continue; // keep the clearing open
    spots.push({ x, z, s: 0.9 + r() * 1.3, pine: r() < 0.55, c: greens[Math.floor(r() * greens.length)], ry: r() * 6 });
  }
  const N = spots.length, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Pv = new THREE.Vector3(), col = new THREE.Color();
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.24, 1, 7), std(trunkC), N);
  const cones = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7), std("#ffffff", { flat: true }), N * 2);
  const balls = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), std("#ffffff", { flat: true }), N);
  let nc = 0, nb = 0;
  spots.forEach((p, i) => {
    const s = p.s;
    M.compose(Pv.set(p.x, 1.1 * s, p.z), Q.identity(), S.set(s, 2.2 * s, s)); trunks.setMatrixAt(i, M);
    if (p.pine) {
      [[2.6, 1.5, 2.4], [3.9, 1.1, 1.9]].forEach(([y, w, h]) => { M.compose(Pv.set(p.x, y * s, p.z), Q.identity(), S.set(w * s, h * s, w * s)); cones.setMatrixAt(nc, M); cones.setColorAt(nc++, col.set(p.c)); });
    } else {
      M.compose(Pv.set(p.x, 3.0 * s, p.z), Q.identity(), S.set(1.5 * s, 1.35 * s, 1.5 * s)); balls.setMatrixAt(nb, M); balls.setColorAt(nb++, col.set(p.c));
    }
  });
  cones.count = nc; balls.count = nb;
  [trunks, cones, balls].forEach((m) => { m.castShadow = true; m.receiveShadow = true; W.scene.add(m); });
  // grass tufts on the clearing's edge (low, dark-green paper)
  const tufts = new THREE.InstancedMesh(new THREE.ConeGeometry(0.18, 0.5, 4), std(d ? "#3E6B4E" : "#6E9466", { flat: true }), 160);
  for (let i = 0; i < 160; i++) { const a = r() * Math.PI * 2, rad = lerp(7, 16, r()); M.compose(Pv.set(cx + Math.cos(a) * rad * 1.3, 0.2, cz + Math.sin(a) * rad * 0.9 - 2), Q.identity(), S.set(1, 0.6 + r(), 1)); tufts.setMatrixAt(i, M); }
  W.scene.add(tufts);
  // the giant festival tree behind the clearing, and the bough the lantern ropes hang from
  const g = new THREE.Group(); W.scene.add(g);
  if (o.giant !== false) {
    const bark = std(d ? "#7A5E48" : "#6E5040");
    const add = (geo, m, x, y, z, rx = 0, rz = 0) => { const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); mesh.rotation.set(rx, 0, rz); mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh); return mesh; };
    add(new THREE.CylinderGeometry(0.9, 1.5, 11, 10), bark, 0, 5.5, -7.5);
    add(new THREE.CylinderGeometry(0.28, 0.45, 9, 8), bark, -3.2, 9.0, -6.5, 0.2, 0.9);
    add(new THREE.CylinderGeometry(0.28, 0.45, 9, 8), bark, 3.2, 9.0, -6.5, 0.2, -0.9);
    add(new THREE.CylinderGeometry(0.2, 0.32, 8.5, 8), bark, 0, 9.4, -3.6, 1.15, 0);           // the bough, reaching over the clearing
    add(new THREE.CylinderGeometry(0.16, 0.2, 15, 8), bark, 0, 10.2, 0.0, 0, Math.PI / 2);     // the crossbar the ropes hang from
    const leaf = std(d ? "#3F735F" : "#5A8C68", { flat: true }), r2 = rng(7);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; add(new THREE.IcosahedronGeometry(2.2 + r2() * 1.4, 1), leaf, Math.cos(a) * (4 + r2() * 4), 12.5 + r2() * 2.5, -6 + Math.sin(a) * 3.5); }
    // roots spreading on the ground
    for (let i = 0; i < 6; i++) { const a = -0.3 + i * 0.75; add(new THREE.CylinderGeometry(0.12, 0.35, 3, 6), bark, Math.cos(a) * 1.6, 0.25, -7.5 + Math.sin(a) * 1.2, Math.PI / 2 - 0.15, a); }
  }
  // fireflies at night: tiny emissive dots drifting in slow loops
  const ff = new THREE.InstancedMesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.6, 0.7), transparent: true, toneMapped: false }), 60);
  ff.frustumCulled = false; W.scene.add(ff);
  const F = [...Array(60)].map(() => ({ x: cx + (r() - 0.5) * 26, y: 0.6 + r() * 4.5, z: cz + (r() - 0.5) * 12 - 1, ph: r() * 6, sp: 0.3 + r() * 0.5 }));
  return {
    group: g,
    set(t, s = {}) {
      const fk = s.fireflies ?? (d ? 1 : 0);
      ff.visible = fk > 0.01; ff.material.opacity = fk;
      F.forEach((f, i) => { M.compose(Pv.set(f.x + Math.sin(t * f.sp + f.ph) * 0.8, f.y + Math.sin(t * f.sp * 1.7 + f.ph) * 0.3, f.z + Math.cos(t * f.sp + f.ph) * 0.6), Q.identity(), S.setScalar(0.6 + 0.4 * Math.sin(t * 3 + f.ph * 3))); ff.setMatrixAt(i, M); });
      ff.instanceMatrix.needsUpdate = true;
    },
  };
}

// ---------------------------------------------------------------- the binary-tree picture
const ROLE = (P) => ({ focus: P.coral, visited: null, changed: P.amber, found: P.found, error: P.error, lit: P.amber });
/**
 * btree(W, layout, {cx, top, dy, span, z, R}) where layout = code/examples.json *_layout ([{v, d, p, parent, side}]).
 * api.pos(i) → [x, y, z]; api.slot(d, p) → the position of a (maybe empty) slot.
 * api.set(t, {fade, nodeOp(i), linkK(i) 0..1 (draws the link from its parent), role(i): focus|visited|changed|found|error|null,
 *   lit(i) 0..1 (lantern glow), ropes 0..1, nullOp, nullRole(i, side), labelOp(i), text(i), refDist, mode: "lantern"|"diagram"})
 */
export function btree(W, lay, o = {}) {
  const P = W.P, d = dark(W), R = o.R ?? 0.55, z0 = o.z ?? 0;
  const conf = { cx: o.cx ?? 0, top: o.top ?? 6.0, dy: o.dy ?? 1.75, span: o.span ?? 8.4 };
  const slot = (dd, p) => [conf.cx + ((p + 0.5) / 2 ** dd - 0.5) * conf.span, conf.top - dd * conf.dy, z0];
  const pos = (i) => slot(lay[i].d, lay[i].p);
  const CREAM = d ? "#E8DCC2" : "#F1E6CC", VIS = d ? "#9D937F" : "#BDB19A";
  const lanGeo = new THREE.SphereGeometry(R, 32, 20);
  const ringGeo = new THREE.TorusGeometry(R + 0.07, 0.075, 10, 40);
  const capGeo = new THREE.CylinderGeometry(R * 0.42, R * 0.5, 0.14, 20);
  const nodes = lay.map((n) => {
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(CREAM), roughness: 0.7, transparent: true, emissive: new THREE.Color(P.amber), emissiveIntensity: 0 });
    const mesh = new THREE.Mesh(lanGeo, m); mesh.castShadow = true; mesh.scale.set(1, 0.92, 0.72); W.scene.add(mesh);
    const rm = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.coral), roughness: 0.45, emissive: new THREE.Color(P.coral), emissiveIntensity: 0.3, transparent: true });
    const ring = new THREE.Mesh(ringGeo, rm); W.scene.add(ring);
    const cm = std(d ? "#3A2E25" : "#4A3A2E", { t: true });
    const capT = new THREE.Mesh(capGeo, cm), capB = new THREE.Mesh(capGeo, cm); W.scene.add(capT, capB);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 6), cm); W.scene.add(rope);
    const el = tag(W, String(n.v), { font: "mono", size: o.size ?? 64, weight: 700, color: "#1C1917" });
    return { n, mesh, m, ring, rm, capT, capB, rope, el };
  });
  // links (parent -> child) and null stubs
  const linkM = std(d ? "#D8C9AE" : "#5C4A3A", { t: true });
  const cyl = new THREE.CylinderGeometry(0.055, 0.055, 1, 8), up = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), Bv = new THREE.Vector3(), Dv = new THREE.Vector3();
  const place = (mesh, a, b, k) => {
    A.set(...a); Bv.set(...b); Dv.subVectors(Bv, A); const L = Dv.length() * k;
    mesh.visible = L > 0.01; if (!mesh.visible) return;
    mesh.scale.set(1, L, 1); mesh.position.copy(A).addScaledVector(Dv.normalize(), L / 2); mesh.quaternion.setFromUnitVectors(up, Dv);
  };
  const links = lay.map((n) => (n.parent === null ? null : (() => { const m = new THREE.Mesh(cyl, linkM.clone()); m.castShadow = true; W.scene.add(m); return m; })()));
  const stubs = [];
  lay.forEach((n, i) => ["left", "right"].forEach((side) => {
    if (lay.some((c) => c.parent === i && c.side === side)) return;
    const m = new THREE.Mesh(cyl, linkM.clone()); W.scene.add(m);
    const dotM = std(d ? "#6B6560" : "#8E8780", { t: true });
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 20), dotM); dot.rotation.x = Math.PI / 2; W.scene.add(dot);
    const lab = pill(W, "null", { font: "mono", size: 40, color: P.ink3 });
    stubs.push({ i, side, m, dot, dotM, lab, slot: slot(n.d + 1, 2 * n.p + (side === "right")) });
  }));
  const tmp = new THREE.Color();
  return {
    pos, slot, conf, stubs, nodes,
    set(t, s = {}) {
      const fade = s.fade ?? 1, rd = s.refDist ?? 12, lantern = s.mode === "lantern";
      nodes.forEach((N, i) => {
        const op = fade * (s.nodeOp ? s.nodeOp(i) : 1), vis = op > 0.01;
        const [x, y, z] = s.posOf ? s.posOf(i) : pos(i), sway = lantern ? 0.04 * Math.sin(t * 1.3 + i * 1.7) : 0, sc = s.scale ? s.scale(i) : 1;
        N.mesh.visible = vis; N.mesh.position.set(x + sway, y, z); N.mesh.scale.set(sc, 0.92 * sc, 0.72 * sc); N.m.opacity = op;
        const role = s.role ? s.role(i) : null, lit = s.lit ? s.lit(i) : 0;
        tmp.set(CREAM);
        if (role === "visited") tmp.set(VIS);
        if (role === "found") tmp.lerp(new THREE.Color(P.found), 0.6);
        if (role === "error") tmp.lerp(new THREE.Color(P.error), 0.55);
        if (role === "changed") tmp.lerp(new THREE.Color(P.amber), 0.55);
        tmp.lerp(new THREE.Color("#FFD27A"), 0.5 * lit);
        N.m.color.copy(tmp).multiplyScalar(d ? 1 : 0.86); N.m.emissiveIntensity = 0.95 * lit;
        const rc = role && ROLE(P)[role];
        N.ring.visible = vis && !!rc; if (rc) { N.rm.color.set(rc); N.rm.emissive.set(rc); }
        N.ring.position.set(x + sway, y, z + 0.02); N.ring.scale.setScalar(sc * (1 + 0.04 * Math.sin(t * 5) * (role === "focus" ? 1 : 0))); N.rm.opacity = op;
        const capOp = lantern ? op : 0;
        N.capT.visible = N.capB.visible = capOp > 0.01; N.capT.material.opacity = capOp;
        N.capT.position.set(x + sway, y + R * 0.92 * sc, z); N.capB.position.set(x + sway, y - R * 0.92 * sc, z);
        const ropeOp = fade * (s.ropes ?? 0) * (s.nodeOp ? s.nodeOp(i) : 1), top = s.ropeTop ?? 10.2;
        N.rope.visible = ropeOp > 0.01; N.rope.scale.set(1, top - y, 1); N.rope.position.set(x + sway / 2, (top + y) / 2, z);
        if (s.text) text(N.el, String(s.text(i)));
        N.el.style.color = lit > 0.5 && d ? "#1C1917" : "#1C1917";
        pin(W, N.el, [x + sway, y, z + R * 0.72 + 0.02], op * (s.labelOp ? s.labelOp(i) : 1), { refDist: rd, scale: sc });
      });
      lay.forEach((n, i) => {
        const L = links[i]; if (!L) return;
        const k = s.linkK ? s.linkK(i) : 1, op = fade * (s.linkOp ? s.linkOp(i) : 1);
        const a = s.posOf ? s.posOf(n.parent) : pos(n.parent), b = s.posOf ? s.posOf(i) : pos(i);
        place(L, [a[0], a[1] - R * 0.8, a[2] - 0.05], [b[0], b[1] + R * 0.8, b[2] - 0.05], k); L.material.opacity = op; if (op < 0.01) L.visible = false;
        if (s.linkColor) { const c = s.linkColor(i); L.material.color.set(c ?? (d ? "#D8C9AE" : "#5C4A3A")); }
      });
      stubs.forEach((st) => {
        const op = fade * (s.nullOp ?? 0) * (s.nodeOp ? s.nodeOp(st.i) : 1), a = s.posOf ? s.posOf(st.i) : pos(st.i);
        const role = s.nullRole ? s.nullRole(st.i, st.side) : null;
        const b = [lerp(a[0], st.slot[0], s.stubK ?? 0.5), lerp(a[1], st.slot[1], s.stubK ?? 0.5), a[2]];
        place(st.m, [a[0], a[1] - R * 0.8, a[2] - 0.05], b, 1); st.m.visible = op > 0.01; st.m.material.opacity = op * 0.8;
        st.dot.position.set(...b); st.dot.visible = op > 0.01; st.dotM.opacity = op; st.dotM.color.set(role === "error" ? P.error : role === "hot" ? P.coral : (d ? "#6B6560" : "#8E8780"));
        const pair = stubs.some((o2) => o2.i === st.i && o2 !== st), lx = pair ? (st.side === "left" ? a[0] : null) : b[0];
        const want = s.nullLabel ? s.nullLabel(st.i, st.side) : (pair && st.side === "right" ? 0 : 1);
        pin(W, st.lab, [s.nullLabel ? b[0] : (lx ?? b[0]), b[1] - 0.45, b[2]], op * (s.nullLabelOp ?? 1) * want, { refDist: rd });
        if (role === "error") st.lab.style.color = P.error; else st.lab.style.color = P.ink3;
      });
    },
  };
}

// ---------------------------------------------------------------- the call stack: sticky notes stacked upward
export function notes(W, max = 6, o = {}) {
  const P = W.P, d = dark(W);
  const T = [...Array(max)].map(() => tile(W, "", { w: o.w ?? 2.5, h: o.h ?? 0.66, d: 0.14, size: o.size ?? 50, font: "mono" }));
  const cap = pill(W, o.title ?? "call stack", { size: 40, color: P.ink2 });
  return {
    tiles: T,
    /** s.items: labels bottom-first; s.k(i) 0..1 appear; s.hot index (coral edge) */
    set(t, s = {}) {
      const fade = s.fade ?? 1, x = s.x ?? 6.4, y0 = s.y ?? 0, z = s.z ?? 0.5, h = (o.h ?? 0.66) + 0.08, items = s.items ?? [];
      T.forEach((tl, i) => {
        const k = i < items.length ? (s.k ? s.k(i) : 1) : 0;
        if (k <= 0.001) { tl.set({ fade: 0, labelOp: 0 }); return; }
        const top = i === items.length - 1;
        tl.set({ x: x + (i % 2 ? 0.05 : -0.05), y: y0 + i * h, z, lift: 0.9 * (1 - k), fade: fade * clamp(k * 1.6), text: items[i], tint: top && s.hot !== false ? P.amber : (d ? "#C9B98F" : "#EBDDB0"), tintK: 1, color: "#1C1917", refDist: s.refDist ?? 12, edge: top && s.hot !== false ? P.coral : undefined, rz: (i % 2 ? 0.03 : -0.03) });
      });
      if (s.capText) text(cap, s.capText);
      pin(W, cap, [x, y0 + Math.max(1, items.length) * h + 0.35, z], fade * (s.capOp ?? 1), { refDist: s.refDist ?? 12 });
    },
  };
}

// ---------------------------------------------------------------- the festival crew (walkers with number badges)
export function crew(W, values) {
  const P = W.P, cols = [P.coral, "#8C6A56", P.amber, "#5E7F9A", "#9A6E8C", "#6E8C5A"];
  return values.map((v, i) => walker(W, cols[i % cols.length], { lantern: false, scarf: i === 0 ? P.amber : P.raised }));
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
/** pin() with this film's label floor: every pinned label renders at least 50 px on a 1920 frame. */
export const LABEL_PX = 50;
export function pin(W, el, p, op = 1, o = {}) { return pinKit(W, el, p, op, { minPx: LABEL_PX, ...o }); }
export const mono = (s, c, px = 72, w = 700) => `<span style="font-family:'JetBrains Mono',monospace;font-size:${px}px;font-weight:${w};color:${c}">${s}</span>`;
export const cap = (s, c, px = 40) => `<div style="font-size:${px}px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${c}">${s}</div>`;
export const ring = (P, k) => `<svg width="56" height="56" viewBox="0 0 56 56" style="vertical-align:middle;margin-right:14px"><circle cx="28" cy="28" r="22" stroke="${P.rule}" stroke-width="6" fill="none"/><circle cx="28" cy="28" r="22" stroke="${P.coral}" stroke-width="6" fill="none" stroke-dasharray="138.2" stroke-dashoffset="${(138.2 * (1 - clamp(k))).toFixed(1)}" transform="rotate(-90 28 28)"/></svg>`;
/** A row of value cells for the HUD (output lists, queues). vals: array; n: total cells; hot: index; col: colour */
export function cells(P, vals, n, o = {}) {
  let h = "";
  for (let i = 0; i < n; i++) {
    const v = vals[i], has = v !== undefined && v !== null;
    const bg = has ? (o.bg?.(i) ?? P.sunken) : "transparent", bd = has ? (o.edge?.(i) ?? P.rule) : P.rule;
    h += `<span style="display:inline-block;min-width:${o.w ?? 92}px;margin:0 6px;padding:6px 10px;border-radius:12px;border:3px ${has ? "solid" : "dashed"} ${bd};background:${bg};opacity:${has ? 1 : 0.55}">${has ? mono(String(v), o.color?.(i) ?? P.ink, o.px ?? 60) : `<span style="font-size:${o.px ?? 60}px">&nbsp;</span>`}</span>`;
  }
  return h;
}
export const panel = (W) => (dark(W) ? "rgba(18,17,16,.74)" : "rgba(250,250,249,.84)");
