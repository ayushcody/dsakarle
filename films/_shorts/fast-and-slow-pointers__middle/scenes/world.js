// world.js: the Fast & Slow Pointers film's own world (the village station square in morning fog) and its list objects.
//   node(W)      a stepping stone / fair-train carriage that morphs (car 1 -> 0) into the site's node box: value | next
//   arrow(W)     a thick next-link arrow between two world points (quadratic bend), draws on
//   nullBox(W)   the site's "null" box at the end of a list
//   cinder(W)    a red cinder running track laid along any path (instanced slabs), can morph between paths
//   fogBank(W)   low ground fog made of soft billboard puffs; density from a mask; lifts (rises and thins)
//   station(W)   the station square: platform, rails, station house with a clock, lamp posts, the village behind
//   flatPin(W)   the site's pointer marker (a triangle on the floor + name), role-coloured
//   sheets(W)    a growing stack of notebook pages (the hash-set "notebook")
// Everything is a pure function of the values passed to set(): no Math.random, Date or rAF.
import { THREE, clamp, lerp, tag, pin, text, rng, E, ramp } from "./lib.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { backdrop } from "./cine.js";

const G = {};
const geo = () => {
  if (!G.box) {
    G.box = new RoundedBoxGeometry(1, 1, 1, 4, 0.08);
    G.edge = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
    G.wheel = new THREE.CylinderGeometry(0.17, 0.17, 0.1, 24); G.wheel.rotateX(Math.PI / 2);
    G.cyl = new THREE.CylinderGeometry(1, 1, 1, 20);
    G.cone = new THREE.ConeGeometry(1, 1, 28);
    G.sphere = new THREE.SphereGeometry(1, 16, 12);
    G.cube = new THREE.BoxGeometry(1, 1, 1);
    G.tri = new THREE.ConeGeometry(0.34, 0.6, 3);
  }
  return G;
};
export const isDark = (W) => W.P.ink === "#F5F5F4";
/** The face colour of a node: paper in light, a warm mid-grey in dark (black boxes vanish at night). */
export const face = (W) => (isDark(W) ? "#6E665E" : W.P.raised);

// node size: one stone / one node box
export const NW = 1.5, NH = 0.95, ND = 1.0, NY = 0.14; // width, height, depth, bottom above the ground
export const TOPY = NY + NH + 0.02;

/** A stone (or carriage) that is a node box. n.set({x, z, y, fade, value, car, tint, tintK, edge, color, labelOp}) */
export function node(W, o = {}) {
  const P = W.P, g = geo();
  const grp = new THREE.Group(); W.scene.add(grp);
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(face(W)), roughness: 0.75, transparent: true });
  const body = new THREE.Mesh(g.box, mat); body.scale.set(NW, NH, ND); body.position.y = NY + NH / 2; body.castShadow = body.receiveShadow = true;
  const edgeMat = new THREE.LineBasicMaterial({ color: new THREE.Color(P.edge), transparent: true });
  const edges = new THREE.LineSegments(g.edge, edgeMat); edges.scale.set(NW * 0.99, NH * 0.99, ND * 0.99); edges.position.copy(body.position);
  const divMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.ink3), transparent: true });
  const div = new THREE.Mesh(g.cube, divMat); div.scale.set(0.035, NH * 0.8, 0.02); div.position.set(NW * 0.22, NY + NH / 2, ND / 2 + 0.012);
  const dot = new THREE.Mesh(g.sphere, divMat); dot.scale.setScalar(0.07); dot.position.set(NW * 0.36, NY + NH / 2, ND / 2 + 0.02);
  const dark = new THREE.MeshStandardMaterial({ color: new THREE.Color(isDark(W) ? "#2A2522" : "#3A302A"), roughness: 0.6, transparent: true });
  const wheels = [[-0.48, 0.42], [0.48, 0.42], [-0.48, -0.42], [0.48, -0.42]].map(([x, z]) => { const m = new THREE.Mesh(g.wheel, dark); m.position.set(x, 0.12, z); m.castShadow = true; return m; });
  const roofMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.roof ?? P.coral), roughness: 0.7, transparent: true });
  const roof = new THREE.Mesh(g.box, roofMat); roof.scale.set(NW + 0.16, 0.14, ND + 0.16); roof.position.y = NY + NH + 0.07; roof.castShadow = true;
  grp.add(body, edges, div, dot, ...wheels, roof);
  const el = tag(W, "", { font: "mono", size: o.size ?? 72, weight: 700, color: P.ink });
  const base = new THREE.Color(face(W)), tmp = new THREE.Color();
  const st = { x: 0, z: 0, y: 0 };
  return {
    group: grp, el,
    set(s = {}) {
      const fade = s.fade ?? 1, car = clamp(s.car ?? 0);
      st.x = s.x ?? 0; st.z = s.z ?? 0; st.y = s.y ?? 0;
      grp.position.set(st.x, st.y, st.z); grp.rotation.set(0, s.ry ?? 0, s.rz ?? 0);
      grp.visible = fade > 0.002;
      tmp.copy(base).lerp(new THREE.Color(s.tint ?? face(W)), clamp(s.tintK ?? 0));
      if (!isDark(W)) tmp.multiplyScalar(0.86); // keep white faces under the bloom threshold
      mat.color.copy(tmp); mat.opacity = fade; edgeMat.opacity = 0.85 * fade; edgeMat.color.set(s.edge ?? P.edge);
      divMat.opacity = fade;
      dark.opacity = fade * car; wheels.forEach((m) => { m.visible = car > 0.01; m.rotation.z = -(s.roll ?? 0); });
      roofMat.opacity = fade * car; roof.visible = car > 0.01; roof.scale.y = 0.14 * Math.max(0.01, car);
      body.castShadow = fade > 0.5;
      if (s.value !== undefined) text(el, String(s.value).replace("-", "−"));
      // dark theme: the found box is bright green, so its value goes deep green (the light found-ink would vanish)
      el.style.color = isDark(W) && s.color === P.foundInk ? "#0E3B22" : s.color ?? P.ink;
      pin(W, el, [st.x - NW * 0.12, st.y + NY + NH / 2, st.z + ND / 2 + 0.02], fade * (s.labelOp ?? 1), { refDist: s.refDist ?? 12, scale: s.labelScale ?? 1 });
    },
    out: (dy = 0) => [st.x + NW / 2 - 0.02, st.y + NY + NH / 2 + dy, st.z],
    in: (dy = 0) => [st.x - NW / 2 - 0.02, st.y + NY + NH / 2 + dy, st.z],
    back: (dy = 0) => [st.x, st.y + NY + NH / 2 + dy, st.z - ND / 2 - 0.02],
    top: () => [st.x, st.y + TOPY, st.z],
    pos: () => [st.x, st.y, st.z],
  };
}

/** A next-link arrow from a to b (world points). ar.set({a, b, bend, bz, bx, k, fade, color, r}) */
export function arrow(W, o = {}) {
  const P = W.P, g = geo();
  const col = new THREE.Color(o.color ?? P.ink2);
  const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.45, emissive: col, emissiveIntensity: o.glow ?? 0.12, transparent: true });
  const head = new THREE.Mesh(g.cone, mat); head.castShadow = true; W.scene.add(head);
  let mesh = null, key = "", curve = null;
  const rad = 10, seg = 60, per = rad * 6;
  const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
  return {
    set(s) {
      const fade = s.fade ?? 1, k = clamp(s.k ?? 1), r = s.r ?? o.r ?? 0.06, hl = s.hl ?? o.hl ?? 0.42, hr = s.hr ?? o.hr ?? 0.19;
      if (s.color) { mat.color.set(s.color); mat.emissive.set(s.color); }
      mat.emissiveIntensity = s.glow ?? o.glow ?? 0.12;
      mat.opacity = fade;
      const a = s.a, b = s.b;
      const nk = [...a, ...b, s.bend ?? 0, s.bz ?? 0, s.bx ?? 0, r].map((v) => v.toFixed(3)).join(",");
      if (nk !== key) {
        key = nk;
        const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
        const M = A.clone().lerp(B, 0.5).add(new THREE.Vector3(s.bx ?? 0, s.bend ?? 0, s.bz ?? 0));
        const full = new THREE.QuadraticBezierCurve3(A, M, B);
        const len = Math.max(0.01, full.getLength());
        const cut = clamp(1 - hl * 0.8 / len, 0.05, 1);
        const pts = full.getSpacedPoints(80).filter((_, i) => i / 80 <= cut + 1e-6);
        curve = new THREE.CatmullRomCurve3(pts.length > 1 ? pts : [A, B]); curve.__full = full; curve.__cut = cut;
        if (mesh) { mesh.geometry.dispose(); W.scene.remove(mesh); }
        mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, rad, false), mat); mesh.castShadow = true; W.scene.add(mesh);
      }
      const vis = fade > 0.002 && k > 0.005;
      const n = Math.max(1, Math.floor(k * seg));
      mesh.geometry.setDrawRange(0, n * per); mesh.visible = vis;
      const full = curve.__full, u = k * curve.__cut + (k >= 0.999 ? 1 - curve.__cut : 0);
      const tip = full.getPointAt(clamp(u)), tan = full.getTangentAt(clamp(u)).normalize();
      const hk = clamp(k * 3);
      head.scale.set(hr * hk, hl * hk, hr * hk);
      q.setFromUnitVectors(up, tan); head.quaternion.copy(q);
      head.position.copy(tip).addScaledVector(tan, -hl * 0.5 * hk);
      head.visible = vis;
    },
    at: (u) => (curve ? curve.__full.getPointAt(clamp(u)).toArray() : [0, 0, 0]),
  };
}

/** The site's null box. nb.set({x, z, fade, color, shake, tint}) */
export function nullBox(W) {
  const P = W.P, g = geo();
  const boxMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(isDark(W) ? "#3E3934" : "#E4E0DA"), roughness: 0.8, transparent: true });
  const box = new THREE.Mesh(g.box, boxMat); box.scale.set(1.15, 0.75, 0.8); box.position.y = NY + NH / 2; box.castShadow = true;
  const edgeMat = new THREE.LineBasicMaterial({ color: new THREE.Color(P.ink3), transparent: true });
  const edges = new THREE.LineSegments(g.edge, edgeMat); edges.scale.copy(box.scale); edges.position.copy(box.position);
  const grp = new THREE.Group(); grp.add(box, edges); W.scene.add(grp);
  const el = tag(W, "null", { font: "mono", size: 52, weight: 700, color: P.ink2 });
  let st = [0, 0, 0];
  return {
    set(s = {}) {
      const fade = s.fade ?? 1, sh = s.shake ?? 0;
      st = [(s.x ?? 0) + sh * 0.08 * Math.sin((s.t ?? 0) * 60), 0, s.z ?? 0]; grp.position.set(...st); grp.visible = fade > 0.002;
      boxMat.opacity = fade; edgeMat.opacity = fade;
      boxMat.color.set(s.tint ?? (isDark(W) ? "#3E3934" : "#E4E0DA"));
      el.style.color = s.color ?? P.ink2;
      pin(W, el, [st[0], NY + NH / 2, st[2] + 0.42], fade * (s.labelOp ?? 1), { refDist: s.refDist ?? 12 });
    },
    in: () => [st[0] - 0.58, NY + NH / 2, st[2]],
    top: () => [st[0], NY + NH / 2 + 0.4, st[2]],
  };
}

/**
 * A cinder running track along a path. path(u) -> [x, z] for u in 0..1 (arc-length-ish); ct.set({path, fade, len})
 * Slabs are laid at n points with their long side along the tangent.
 */
export function cinder(W, o = {}) {
  const g = geo(), dark = isDark(W), n = o.n ?? 140;
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.color ?? (dark ? "#6A3A2C" : "#B4694C")), roughness: 0.95, transparent: true });
  const lineMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#B9B2A8" : "#F2EDE4"), roughness: 0.8, transparent: true });
  const im = new THREE.InstancedMesh(g.cube, mat, n); im.receiveShadow = true; im.frustumCulled = false; W.scene.add(im);
  const ln = new THREE.InstancedMesh(g.cube, lineMat, n * 2); ln.receiveShadow = true; ln.frustumCulled = false; W.scene.add(ln);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Pv = new THREE.Vector3(), Eu = new THREE.Euler();
  const W0 = o.width ?? 1.9;
  return {
    set(s) {
      const fade = s.fade ?? 1, path = s.path, cnt = Math.round(n * clamp(s.len ?? 1));
      mat.opacity = lineMat.opacity = fade; im.visible = ln.visible = fade > 0.01;
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n, a = path(Math.max(0, u - 0.5 / n)), b = path(Math.min(1, u + 0.5 / n)), c = path(u);
        const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) + 0.03, ang = Math.atan2(-dz, dx);
        Eu.set(0, ang, 0); Q.setFromEuler(Eu);
        const on = i < cnt;
        S.set(on ? L : 0.0001, 0.04, W0); Pv.set(c[0], 0.02, c[1]); M.compose(Pv, Q, S); im.setMatrixAt(i, M);
        const nx = -dz / (L || 1), nz = dx / (L || 1);
        [-1, 1].forEach((sd, k) => { S.set(on ? L : 0.0001, 0.045, 0.06); Pv.set(c[0] + nx * sd * W0 * 0.47, 0.022, c[1] + nz * sd * W0 * 0.47); M.compose(Pv, Q, S); ln.setMatrixAt(i * 2 + k, M); });
      }
      im.instanceMatrix.needsUpdate = true; ln.instanceMatrix.needsUpdate = true;
    },
  };
}

/** A soft radial puff texture (shared). */
let PUFF = null;
function puffTex() {
  if (PUFF) return PUFF;
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  PUFF = new THREE.CanvasTexture(c); PUFF.colorSpace = THREE.SRGBColorSpace;
  return PUFF;
}

/**
 * Low ground fog: puffs on a jittered grid over [x0,x1]x[z0,z1]. fb.set(t, {mask(x,z) -> 0..1, op, lift, wind})
 * lift 0..1: the fog rises, spreads and thins away (the signature).
 */
export function fogBank(W, o = {}) {
  const r = rng(o.seed ?? 17), dark = isDark(W);
  const x0 = o.x0 ?? -12, x1 = o.x1 ?? 13, z0 = o.z0 ?? -10, z1 = o.z1 ?? 3, step = o.step ?? 1.25;
  const col = new THREE.Color(o.color ?? (dark ? "#58646E" : "#E9E4DC"));
  const P = [];
  for (let x = x0; x <= x1; x += step) for (let z = z0; z <= z1; z += step) {
    const m = new THREE.SpriteMaterial({ map: puffTex(), color: col, transparent: true, depthWrite: false, fog: false, opacity: 0 });
    const sp = new THREE.Sprite(m); sp.renderOrder = 5; W.scene.add(sp);
    P.push({ sp, m, x: x + (r() - 0.5) * step, z: z + (r() - 0.5) * step, y: 0.35 + r() * 1.1, s: 2.6 + r() * 1.8, ph: r() * 6.28, k: 0.7 + r() * 0.3 });
  }
  return {
    set(t, s = {}) {
      const mask = s.mask ?? (() => 1), op = s.op ?? (dark ? 0.5 : 0.62), lift = clamp(s.lift ?? 0), wind = s.wind ?? 0.18;
      P.forEach((p) => {
        const dx = Math.sin(t * wind + p.ph) * 0.35 + t * wind * 0.25 * ((p.ph % 1) - 0.5);
        const x = p.x + dx, z = p.z + Math.cos(t * wind * 0.7 + p.ph) * 0.2;
        const d = clamp(mask(x, z)) * (1 - E.inOut(clamp(lift * (0.7 + 0.6 * (p.ph / 6.28))))) ;
        p.m.opacity = op * d * p.k;
        p.sp.visible = p.m.opacity > 0.004;
        const sc = p.s * (1 + lift * 0.8) * (0.95 + 0.05 * Math.sin(t * 0.5 + p.ph));
        p.sp.scale.set(sc * 1.5, sc, 1);
        p.sp.position.set(x, p.y + lift * 3.5 * (0.6 + p.k), z);
      });
    },
  };
}

/** The station square behind the action: platform, rails, station house, clock, lamp posts, village and clouds. st.set(t, {glow, fade}) */
export function station(W, o = {}) {
  const P = W.P, g = geo(), dark = isDark(W), cx = o.cx ?? 0, z = o.z ?? -12;
  const bd = backdrop(W, { cx, z: z - 5, seed: o.seed ?? 33 });
  const add = (m) => { m.castShadow = true; m.receiveShadow = true; W.scene.add(m); return m; };
  const stoneMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#4B4640" : "#B8AE9E"), roughness: 0.9 });
  const plat = add(new THREE.Mesh(g.cube, stoneMat)); plat.scale.set(30, 0.55, 3.2); plat.position.set(cx, 0.27, z - 1.2);
  const railMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#8A8580" : "#6E6660"), roughness: 0.4, metalness: 0.4 });
  [0.42, -0.42].forEach((dz) => { const m = add(new THREE.Mesh(g.cube, railMat)); m.scale.set(34, 0.07, 0.07); m.position.set(cx, 0.08, z + 1.4 + dz); });
  const wallMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#5A524A" : "#EFE6D6"), roughness: 0.9 });
  const house = add(new THREE.Mesh(g.cube, wallMat)); house.scale.set(8, 2.6, 2.4); house.position.set(cx + (o.hx ?? 3), 0.55 + 1.3, z - 2.0);
  const roofMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.coral), roughness: 0.8, flatShading: true });
  const roof = add(new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), roofMat)); roof.rotation.y = Math.PI / 4; roof.scale.set(6.2, 1.4, 2.2); roof.position.set(cx + (o.hx ?? 3), 0.55 + 2.6 + 0.7, z - 2.0);
  const canopyMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#6B4A3A" : "#8C5A44"), roughness: 0.8 });
  const canopy = add(new THREE.Mesh(g.cube, canopyMat)); canopy.scale.set(14, 0.12, 2.2); canopy.position.set(cx + (o.hx ?? 3), 2.9, z - 0.6);
  // windows glow at dawn
  const winMat = new THREE.MeshStandardMaterial({ color: new THREE.Color("#3a2a10"), emissive: new THREE.Color("#FFB347"), emissiveIntensity: 0 });
  [-2.6, -0.9, 0.9, 2.6].forEach((dx) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), winMat); m.position.set(cx + (o.hx ?? 3) + dx, 1.9, z - 0.79); W.scene.add(m); });
  // the clock on a post
  const postMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#2E2A27" : "#3A302A"), roughness: 0.6 });
  const cpost = add(new THREE.Mesh(g.cyl, postMat)); cpost.scale.set(0.08, 3.4, 0.08); cpost.position.set(cx + (o.clockX ?? -4), 1.7, z + 0.2);
  const faceM = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#CFC8BC" : "#F6F1E8").multiplyScalar(dark ? 1 : 0.85), roughness: 0.6 });
  const clock = add(new THREE.Mesh(g.cyl, faceM)); clock.rotation.x = Math.PI / 2; clock.scale.set(0.55, 0.12, 0.55); clock.position.set(cx + (o.clockX ?? -4), 3.6, z + 0.2);
  const handM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#1C1917") });
  const hh = new THREE.Mesh(g.cube, handM); hh.scale.set(0.05, 0.3, 0.02); hh.position.set(cx + (o.clockX ?? -4), 3.6, z + 0.28); W.scene.add(hh);
  const mh = new THREE.Mesh(g.cube, handM); mh.scale.set(0.04, 0.45, 0.02); mh.position.set(cx + (o.clockX ?? -4), 3.6, z + 0.29); W.scene.add(mh);
  // lamp posts around the square
  const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFD38A"), toneMapped: false, transparent: true });
  (o.lamps ?? [[-11, -6.5], [-5.5, -8.5], [9, -8], [12.5, -4.5]]).forEach(([x, lz]) => {
    const p = add(new THREE.Mesh(g.cyl, postMat)); p.scale.set(0.06, 3.0, 0.06); p.position.set(cx + x, 1.5, lz);
    const b = new THREE.Mesh(g.sphere, bulbMat); b.scale.setScalar(0.2); b.position.set(cx + x, 3.1, lz); W.scene.add(b);
  });
  return {
    set(t, s = {}) {
      bd.set(t, { dark: s.dark ?? 0, glow: s.glow ?? 0, cloudFade: s.cloudFade ?? 0.85 });
      const glow = clamp(s.glow ?? 0);
      bulbMat.opacity = 0.35 + 0.65 * glow; bulbMat.color.setRGB(lerp(0.9, 1.8, glow), lerp(0.78, 1.35, glow), lerp(0.55, 0.7, glow));
      winMat.emissiveIntensity = 1.4 * glow;
      const a = (t * 0.02) % (Math.PI * 2); // the clock creeps on
      hh.rotation.z = -1.1 - a / 12; mh.rotation.z = -a;
      hh.position.x = cx + (o.clockX ?? -4) + Math.sin(-hh.rotation.z) * 0.13; hh.position.y = 3.6 + Math.cos(hh.rotation.z) * 0.13;
      mh.position.x = cx + (o.clockX ?? -4) + Math.sin(-mh.rotation.z) * 0.2; mh.position.y = 3.6 + Math.cos(mh.rotation.z) * 0.2;
    },
  };
}

/** The site's pointer marker: a triangle lying in front of a node, pointing at it, with its name. fp.set({x, z, fade, y}) */
export function flatPin(W, name, color, o = {}) {
  const g = geo(), col = new THREE.Color(color);
  const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, emissive: col, emissiveIntensity: 0.18, transparent: true });
  const tri = new THREE.Mesh(g.tri, mat); tri.castShadow = true; W.scene.add(tri);
  const el = tag(W, name, { font: "mono", size: o.size ?? 48, weight: 700, color, style: `background:${isDark(W) ? "rgba(18,17,16,.8)" : "rgba(255,255,255,.9)"};padding:2px 14px;border-radius:10px` });
  return {
    set(s) {
      const fade = s.fade ?? 1, x = s.x ?? 0, z = s.z ?? 1.15, y = s.y ?? 0;
      tri.position.set(x, 0.09 + y, z); tri.rotation.set(-Math.PI / 2, 0, Math.PI); tri.scale.set(1, 1, 0.3);
      mat.opacity = fade; tri.visible = fade > 0.002;
      pin(W, el, [x + (s.dx ?? 0), 0.02 + y, z + (s.lz ?? 0.75)], fade * (s.labelOp ?? 1), { refDist: s.refDist ?? 12 });
    },
    el,
  };
}

/** A stack of notebook pages that grows. sh.set({x, z, k (0..1 of max), fade}) */
export function sheets(W, o = {}) {
  const g = geo(), n = o.n ?? 60, dark = isDark(W);
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#CFC7BA" : "#F3EEE4").multiplyScalar(dark ? 0.85 : 0.82), roughness: 0.9, transparent: true });
  const lineMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(o.line ?? "#7A8FB8"), transparent: true });
  const im = new THREE.InstancedMesh(g.cube, mat, n); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; W.scene.add(im);
  const ln = new THREE.InstancedMesh(g.cube, lineMat, n); ln.frustumCulled = false; W.scene.add(ln);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Pv = new THREE.Vector3(), Eu = new THREE.Euler();
  return {
    set(s) {
      const fade = s.fade ?? 1, k = clamp(s.k ?? 0), cnt = Math.floor(k * n + 1e-6), th = o.th ?? 0.07;
      mat.opacity = lineMat.opacity = fade; im.visible = ln.visible = fade > 0.01;
      for (let i = 0; i < n; i++) {
        const on = i < cnt, jit = (((i * 7919) % 13) / 13 - 0.5) * 0.05;
        Eu.set(0, jit * 1.5, 0); Q.setFromEuler(Eu);
        S.set(on ? 1.3 : 0.0001, th * 0.9, on ? 1.7 : 0.0001); Pv.set((s.x ?? 0) + jit, i * th + th / 2, (s.z ?? 0) + jit * 0.5); M.compose(Pv, Q, S); im.setMatrixAt(i, M);
        S.set(on ? 1.31 : 0.0001, th * 0.3, on ? 0.04 : 0.0001); Pv.set((s.x ?? 0) + jit, i * th + th / 2, (s.z ?? 0) + jit * 0.5 + 0.86); M.compose(Pv, Q, S); ln.setMatrixAt(i, M);
      }
      im.instanceMatrix.needsUpdate = true; ln.instanceMatrix.needsUpdate = true;
    },
    top: (k) => (o.th ?? 0.07) * Math.floor(clamp(k) * n),
  };
}

/** HUD html: a caption over a big mono value (role-coloured border). */
export function counter(P, cap, val, o = {}) {
  return `<div style="text-align:center;background:${P.raised};border:3px solid ${o.edge ?? P.rule};border-radius:18px;padding:12px 34px;box-shadow:0 18px 50px rgba(0,0,0,.18);min-width:${o.min ?? 0}px">
    <div style="font-size:40px;font-weight:650;letter-spacing:0.06em;text-transform:uppercase;color:${P.ink3}">${cap}</div>
    <div style="font-family:'JetBrains Mono',monospace;font-size:${o.size ?? 80}px;font-weight:700;line-height:1.1;color:${o.color ?? P.ink}">${val}</div></div>`;
}
/** A plain docked HUD line on a card. */
export function line1(P, html, o = {}) {
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:16px;padding:12px 30px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:${o.size ?? 48}px;font-weight:${o.weight ?? 600};color:${o.color ?? P.ink};text-align:center">${html}</div>`;
}
export const mono = (s, c) => `<span style="font-family:'JetBrains Mono',monospace;${c ? `color:${c};` : ""}">${String(s).replace(/(^|[ ,(])-(\d)/g, "$1−$2")}</span>`;
export { E, ramp };
