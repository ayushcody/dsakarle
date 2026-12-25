// fair.js: the Linked Lists film's own world (the village fair) and its list objects.
//   node(W)      a fair-train carriage that morphs (car 1 → 0) into the site's node box: value | next
//   arrow(W)     a thick next-link arrow (or coupling) between two world points, with a big head; draws on
//   nullStop(W)  the buffer stop at the end of the track that morphs into the site's "null" box
//   track(W)     rails and sleepers under the train
//   lockerRow(W) the arrays lesson's locker corridor (static lockers; cargo tiles move in front)
//   fair(W)      striped tents, bunting and string lights behind the action, plus the village backdrop
//   cluePost(W)  a treasure-hunt clue on a post
// Everything is a pure function of the values passed to set(): no Math.random, Date or rAF.
import { THREE, clamp, lerp, tag, pin, text, pill, rng, E, ramp } from "./lib.js";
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
  }
  return G;
};
const isDark = (W) => W.P.ink === "#F5F5F4";
/** The face colour of a node / card: paper in light, a warm mid-grey in dark (black boxes vanish at night). */
export const face = (W) => (isDark(W) ? "#7C746A" : W.P.raised);

// node size: one carriage / one node box
export const NW = 1.5, NH = 1.0, ND = 1.0, NY = 0.36; // width, height, depth, bottom above the ground

/** A carriage that becomes a node box. n.set({x, z, y, fade, value, car, tint, tintK, edge, ry, roll, labelOp, roof}) */
export function node(W, o = {}) {
  const P = W.P, g = geo();
  const grp = new THREE.Group(); W.scene.add(grp);
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(face(W)), roughness: 0.75, transparent: true });
  const body = new THREE.Mesh(g.box, mat); body.scale.set(NW, NH, ND); body.position.y = NY + NH / 2; body.castShadow = body.receiveShadow = true;
  const edgeMat = new THREE.LineBasicMaterial({ color: new THREE.Color(P.edge), transparent: true });
  const edges = new THREE.LineSegments(g.edge, edgeMat); edges.scale.set(NW * 0.99, NH * 0.99, ND * 0.99); edges.position.copy(body.position);
  // the "next" compartment: a divider and a dot on the front face (the arrow leaves from the right side)
  const divMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.ink3), transparent: true });
  const div = new THREE.Mesh(g.cube, divMat); div.scale.set(0.035, NH * 0.8, 0.02); div.position.set(NW * 0.22, NY + NH / 2, ND / 2 + 0.012);
  const dot = new THREE.Mesh(g.sphere, divMat); dot.scale.setScalar(0.07); dot.position.set(NW * 0.36, NY + NH / 2, ND / 2 + 0.02);
  // carriage parts: wheels, roof, chassis
  const dark = new THREE.MeshStandardMaterial({ color: new THREE.Color(isDark(W) ? "#2A2522" : "#3A302A"), roughness: 0.6, transparent: true });
  const wheels = [[-0.48, 0.42], [0.48, 0.42], [-0.48, -0.42], [0.48, -0.42]].map(([x, z]) => { const m = new THREE.Mesh(g.wheel, dark); m.position.set(x, 0.18, z); m.castShadow = true; return m; });
  const roofMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.roof ?? P.coral), roughness: 0.7, transparent: true });
  const roof = new THREE.Mesh(g.box, roofMat); roof.scale.set(NW + 0.16, 0.14, ND + 0.16); roof.position.y = NY + NH + 0.07; roof.castShadow = true;
  const chassis = new THREE.Mesh(g.cube, dark); chassis.scale.set(NW - 0.1, 0.08, ND - 0.3); chassis.position.y = NY - 0.02;
  grp.add(body, edges, div, dot, ...wheels, roof, chassis);
  const el = tag(W, "", { font: "mono", size: o.size ?? 72, weight: 700, color: P.ink });
  const base = new THREE.Color(face(W)), tmp = new THREE.Color();
  const st = { x: 0, z: 0, y: 0 };
  const N = {
    group: grp,
    set(s = {}) {
      const fade = s.fade ?? 1, car = clamp(s.car ?? 0);
      st.x = s.x ?? 0; st.z = s.z ?? 0; st.y = s.y ?? 0;
      grp.position.set(st.x, st.y, st.z); grp.rotation.set(s.rx ?? 0, s.ry ?? 0, s.rz ?? 0);
      grp.visible = fade > 0.002;
      tmp.copy(base).lerp(new THREE.Color(s.tint ?? face(W)), clamp(s.tintK ?? 0));
      if (!isDark(W)) tmp.multiplyScalar(0.85); // keep white faces under the bloom threshold
      mat.color.copy(tmp); mat.opacity = fade; edgeMat.opacity = 0.8 * fade; edgeMat.color.set(s.edge ?? P.edge);
      divMat.opacity = fade * (s.slotOp ?? 1);
      dark.opacity = fade * car; wheels.forEach((m) => { m.visible = car > 0.01; m.rotation.z = -(s.roll ?? st.x / 0.17); }); chassis.visible = car > 0.01;
      roofMat.opacity = fade * car; roof.visible = car > 0.01; roof.scale.y = 0.14 * Math.max(0.01, car); if (s.roof) roofMat.color.set(s.roof);
      body.castShadow = fade > 0.5;
      if (s.value !== undefined) text(el, String(s.value));
      if (s.color) el.style.color = s.color;
      pin(W, el, [st.x - NW * 0.12, st.y + NY + NH / 2, st.z + ND / 2 + 0.02], fade * (s.labelOp ?? 1), { refDist: s.refDist ?? 12, scale: s.labelScale ?? 1 });
    },
    /** where this node's next arrow leaves (right side) and where an arrow into it lands (left side) */
    out: (dy = 0) => [st.x + NW / 2 - 0.02, st.y + NY + NH / 2 + dy, st.z],
    in: (dy = 0) => [st.x - NW / 2 - 0.02, st.y + NY + NH / 2 + dy, st.z],
    top: () => [st.x, st.y + NY + NH + 0.2, st.z],
    pos: () => [st.x, st.y, st.z],
    el,
  };
  return N;
}

/** A next-link arrow from a to b (world points). ar.set({a, b, bend, bz, k, fade, color, r}) */
export function arrow(W, o = {}) {
  const P = W.P, g = geo();
  const col = new THREE.Color(o.color ?? P.ink2);
  const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.45, emissive: col, emissiveIntensity: 0.12, transparent: true });
  const head = new THREE.Mesh(g.cone, mat); head.castShadow = true; W.scene.add(head);
  let mesh = null, key = "", curve = null, len = 1;
  const rad = 10, seg = 40, per = rad * 6;
  const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
  return {
    set(s) {
      const fade = s.fade ?? 1, k = clamp(s.k ?? 1), r = s.r ?? o.r ?? 0.06, hl = s.hl ?? o.hl ?? 0.42, hr = s.hr ?? o.hr ?? 0.19;
      if (s.color) { mat.color.set(s.color); mat.emissive.set(s.color); }
      mat.opacity = fade;
      const a = s.a, b = s.b;
      const nk = [...a, ...b, s.bend ?? 0, s.bz ?? 0, r].map((v) => v.toFixed(3)).join(",");
      if (nk !== key) {
        key = nk;
        const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
        const M = A.clone().lerp(B, 0.5).add(new THREE.Vector3(0, s.bend ?? 0, s.bz ?? 0));
        const full = new THREE.QuadraticBezierCurve3(A, M, B);
        len = Math.max(0.01, full.getLength());
        // stop the shaft where the head starts
        const cut = clamp(1 - hl * 0.8 / len, 0.05, 1);
        const pts = full.getSpacedPoints(60).filter((_, i) => i / 60 <= cut + 1e-6);
        curve = new THREE.CatmullRomCurve3(pts.length > 1 ? pts : [A, B]); curve.__full = full; curve.__cut = cut;
        if (mesh) { mesh.geometry.dispose(); W.scene.remove(mesh); }
        mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, rad, false), mat); mesh.castShadow = true; W.scene.add(mesh);
      }
      const vis = fade > 0.002 && k > 0.005;
      const n = Math.max(1, Math.floor(k * seg));
      mesh.geometry.setDrawRange(0, n * per); mesh.visible = vis;
      // the head rides the tip while drawing, and sits at b when done
      const full = curve.__full, u = k * curve.__cut + (k >= 0.999 ? 1 - curve.__cut : 0);
      const tip = full.getPointAt(clamp(u)), tan = full.getTangentAt(clamp(u)).normalize();
      const hk = clamp(k * 3);
      head.scale.set(hr * hk, hl * hk, hr * hk);
      q.setFromUnitVectors(up, tan); head.quaternion.copy(q);
      head.position.copy(tip).addScaledVector(tan, -hl * 0.5 * hk);
      head.visible = vis;
    },
    mid: () => (curve ? curve.__full.getPointAt(0.5).toArray() : [0, 0, 0]),
  };
}

/** The buffer stop at the end of the line; morphs into the site's null box. ns.set({x, z, fade, car, labelOp, color}) */
export function nullStop(W) {
  const P = W.P, g = geo();
  const boxMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(isDark(W) ? "#5A534C" : P.sunken), roughness: 0.8, transparent: true });
  const box = new THREE.Mesh(g.box, boxMat); box.scale.set(1.0, 0.8, 0.8); box.position.y = NY + NH / 2;
  const edgeMat = new THREE.LineBasicMaterial({ color: new THREE.Color(P.ink3), transparent: true });
  const edges = new THREE.LineSegments(g.edge, edgeMat); edges.scale.copy(box.scale); edges.position.copy(box.position);
  const redMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.error), roughness: 0.6, transparent: true });
  const posts = [-0.32, 0.32].map((z) => { const m = new THREE.Mesh(g.cube, redMat); m.scale.set(0.16, 1.2, 0.16); m.position.set(0.2, 0.6, z); m.castShadow = true; return m; });
  const beamM = new THREE.Mesh(g.cube, redMat); beamM.scale.set(0.22, 0.3, 1.1); beamM.position.set(-0.05, NY + NH / 2, 0); beamM.castShadow = true;
  const grp = new THREE.Group(); grp.add(box, edges, ...posts, beamM); W.scene.add(grp);
  const el = tag(W, "null", { font: "mono", size: 52, weight: 700, color: P.ink2 });
  let st = [0, 0, 0];
  return {
    set(s = {}) {
      const fade = s.fade ?? 1, car = clamp(s.car ?? 0);
      st = [s.x ?? 0, 0, s.z ?? 0]; grp.position.set(...st); grp.visible = fade > 0.002;
      boxMat.opacity = fade * (1 - car); edgeMat.opacity = fade * (1 - car); box.visible = edges.visible = car < 0.99;
      redMat.opacity = fade * car; [...posts, beamM].forEach((m) => (m.visible = car > 0.01));
      if (s.color) el.style.color = s.color;
      pin(W, el, [st[0], NY + NH / 2 + (car > 0.5 ? 1.0 * car : 0), st[2] + 0.45], fade * (s.labelOp ?? 1), { refDist: s.refDist ?? 12 });
    },
    in: () => [st[0] - 0.5, NY + NH / 2, st[2]],
  };
}

/** Rails and sleepers from x0 to x1 at z. tr.set({x0, x1, z, fade}) */
export function track(W, o = {}) {
  const g = geo(), dark = isDark(W);
  const railMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#8A8580" : "#6E6660"), roughness: 0.4, metalness: 0.4, transparent: true });
  const sleeperMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#4A3B30" : "#8C6A50"), roughness: 0.9, transparent: true });
  const rails = [-0.42, 0.42].map(() => { const m = new THREE.Mesh(g.cube, railMat); m.receiveShadow = true; W.scene.add(m); return m; });
  const n = o.n ?? 60;
  const sl = new THREE.InstancedMesh(g.cube, sleeperMat, n); sl.receiveShadow = true; W.scene.add(sl);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(0.22, 0.06, 1.25), Pv = new THREE.Vector3();
  return {
    set(s) {
      const fade = s.fade ?? 1, x0 = s.x0, x1 = s.x1, z = s.z ?? 0, w = x1 - x0;
      rails.forEach((m, i) => { m.scale.set(w, 0.07, 0.07); m.position.set((x0 + x1) / 2, 0.08, z + (i ? 0.42 : -0.42)); m.visible = fade > 0.01; });
      railMat.opacity = sleeperMat.opacity = fade; sl.visible = fade > 0.01;
      for (let i = 0; i < n; i++) { Pv.set(x0 + (i + 0.5) * (w / n), 0.03, z); M.compose(Pv, Q, i * (w / n) < w ? S : new THREE.Vector3()); sl.setMatrixAt(i, M); }
      sl.instanceMatrix.needsUpdate = true;
    },
  };
}

/** The locker corridor: n lockers side by side, index plates on top. lr.set({fade, x0, gap, z, hi (index to highlight), hiColor}) */
export function lockerRow(W, n, o = {}) {
  const P = W.P, g = geo(), dark = isDark(W);
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#46525C" : "#8DA0AE"), roughness: 0.5, metalness: 0.25, transparent: true });
  const inMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#2A3238" : "#5E707D"), roughness: 0.8, transparent: true });
  const L = [...Array(n)].map(() => {
    const back = new THREE.Mesh(g.cube, inMat), side = new THREE.Mesh(g.cube, mat), top = new THREE.Mesh(g.cube, mat), bot = new THREE.Mesh(g.cube, mat);
    [back, side, top, bot].forEach((m) => { m.castShadow = m.receiveShadow = true; W.scene.add(m); });
    return { back, side, top, bot };
  });
  const idx = [...Array(n)].map((_, i) => pill(W, String(i), { font: "mono", size: 48, weight: 700, color: P.ink2 }));
  const LW = o.w ?? 1.5, LH = o.h ?? 2.2, LD = o.d ?? 1.1;
  const api = {
    X: (i, s = {}) => (s.x0 ?? o.x0 ?? 0) + i * (s.gap ?? o.gap ?? LW),
    set(s = {}) {
      const fade = s.fade ?? 1, z = s.z ?? o.z ?? 0;
      mat.opacity = inMat.opacity = fade;
      L.forEach((l, i) => {
        const x = api.X(i, s), vis = fade > 0.01 && (s.count ?? n) > i;
        l.back.scale.set(LW, LH, 0.12); l.back.position.set(x, LH / 2, z - LD / 2);
        l.side.scale.set(0.08, LH, LD); l.side.position.set(x - LW / 2, LH / 2, z);
        l.top.scale.set(LW, 0.1, LD); l.top.position.set(x, LH, z);
        l.bot.scale.set(LW, 0.1, LD); l.bot.position.set(x, 0.05, z);
        Object.values(l).forEach((m) => (m.visible = vis));
        pin(W, idx[i], [x, LH + 0.35, z], vis ? fade * (s.idxOp ?? 1) : 0, { refDist: s.refDist ?? 12 });
        idx[i].style.color = s.hi === i ? (s.hiColor ?? P.coralInk) : P.ink2;
      });
    },
  };
  return api;
}

/** A treasure-hunt clue: a post with a paper card. cp.set({x, z, fade, k (rise), label, tint}) */
export function cluePost(W, o = {}) {
  const P = W.P, g = geo();
  const wood = new THREE.MeshStandardMaterial({ color: new THREE.Color(isDark(W) ? "#5A4434" : "#8C6A50"), roughness: 0.9, transparent: true });
  const post = new THREE.Mesh(g.cyl, wood); post.scale.set(0.07, 1.6, 0.07); post.position.y = 0.8; post.castShadow = true;
  const cmat = new THREE.MeshStandardMaterial({ color: new THREE.Color(face(W)).multiplyScalar(isDark(W) ? 1 : 0.92), roughness: 0.85, transparent: true });
  const cardM = new THREE.Mesh(g.box, cmat); cardM.scale.set(1.3, 0.95, 0.06); cardM.position.y = 1.9; cardM.castShadow = true;
  const grp = new THREE.Group(); grp.add(post, cardM); W.scene.add(grp);
  const el = tag(W, o.label ?? "", { font: "mono", size: 64, weight: 700, color: P.ink });
  let st = [0, 0, 0];
  return {
    set(s = {}) {
      const fade = s.fade ?? 1, k = s.k ?? 1;
      st = [s.x ?? 0, 0, s.z ?? 0]; grp.position.set(...st); grp.rotation.y = s.ry ?? 0; grp.scale.set(1, Math.max(0.01, k), 1);
      grp.visible = fade > 0.01 && k > 0.01; wood.opacity = cmat.opacity = fade;
      if (s.tint) cmat.color.set(s.tint);
      if (s.label !== undefined) text(el, s.label);
      if (s.color) el.style.color = s.color;
      pin(W, el, [st[0], 1.9 * k, st[2] + 0.06], fade * k, { refDist: s.refDist ?? 12 });
    },
    card: () => [st[0], 1.9, st[2]],
  };
}

/** The fair behind the action: striped tents, bunting, string lights, the village and clouds. fr.set(t, {fade, glow, dark}) */
export function fair(W, o = {}) {
  const P = W.P, g = geo(), r = rng(o.seed ?? 5), dark = isDark(W);
  const cx = o.cx ?? 0, z = o.z ?? -6;
  const bd = backdrop(W, { cx, z: z - 3, seed: o.seed ?? 21 });
  const cols = [P.coral, P.amber, dark ? "#3F8F82" : "#5E9C82", P.indigo];
  const tents = [];
  for (let k = 0; k < (o.tents ?? 5); k++) {
    const x = cx + (k - ((o.tents ?? 5) - 1) / 2) * (o.spread ?? 5.2) + (r() - 0.5) * 1.2, tz = z - r() * 2.2, s = 0.9 + r() * 0.5;
    const wall = new THREE.Mesh(g.cyl, new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#4A433D" : "#F1E8DA"), roughness: 0.9 }));
    wall.scale.set(1.1 * s, 1.0 * s, 1.1 * s); wall.position.set(x, 0.5 * s, tz);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 8), new THREE.MeshStandardMaterial({ color: new THREE.Color(cols[k % cols.length]), roughness: 0.8, flatShading: true }));
    roof.scale.set(1.35 * s, 1.1 * s, 1.35 * s); roof.position.set(x, 1.0 * s + 0.55 * s, tz);
    const flag = new THREE.Mesh(g.cube, new THREE.MeshStandardMaterial({ color: new THREE.Color(cols[(k + 1) % cols.length]) }));
    flag.scale.set(0.3, 0.18, 0.02); flag.position.set(x + 0.15, 2.3 * s + 0.2, tz);
    [wall, roof].forEach((m) => { m.castShadow = true; m.receiveShadow = true; W.scene.add(m); }); W.scene.add(flag);
    tents.push({ wall, roof, flag, x, tz, s });
  }
  // bunting and string lights between two poles across the back
  const x0 = cx - (o.width ?? 13), x1 = cx + (o.width ?? 13), bz = z + 1.5, topY = 3.6;
  const poleMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#5A4434" : "#8C6A50"), roughness: 0.9 });
  [x0, x1].forEach((x) => { const p = new THREE.Mesh(g.cyl, poleMat); p.scale.set(0.06, topY, 0.06); p.position.set(x, topY / 2, bz); p.castShadow = true; W.scene.add(p); });
  const sag = (u) => topY - 0.7 * Math.sin(Math.PI * u);
  const nf = 34, triG = new THREE.ConeGeometry(0.16, 0.34, 3); triG.rotateX(Math.PI);
  const flags = new THREE.InstancedMesh(triG, new THREE.MeshStandardMaterial({ roughness: 0.8 }), nf); W.scene.add(flags);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 0.25), Pv = new THREE.Vector3(), C = new THREE.Color();
  const nl = 40;
  const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFD38A"), toneMapped: false, transparent: true });
  const bulbs = new THREE.InstancedMesh(g.sphere, bulbMat, nl); W.scene.add(bulbs);
  const wireMat = new THREE.LineBasicMaterial({ color: new THREE.Color(P.ink3), transparent: true, opacity: 0.6 });
  const wpts = [...Array(41)].map((_, i) => new THREE.Vector3(lerp(x0, x1, i / 40), sag(i / 40), bz));
  W.scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(wpts), wireMat));
  const wpts2 = [...Array(41)].map((_, i) => new THREE.Vector3(lerp(x0, x1, i / 40), sag(i / 40) - 0.35, bz + 0.1));
  W.scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(wpts2), wireMat));
  for (let i = 0; i < nl; i++) { const u = (i + 0.5) / nl; Pv.set(lerp(x0, x1, u), sag(u) - 0.42, bz + 0.1); M.compose(Pv, Q, new THREE.Vector3(0.06, 0.06, 0.06)); bulbs.setMatrixAt(i, M); }
  return {
    set(t, s = {}) {
      bd.set(t, { dark: s.dark ?? 0, glow: s.glow ?? 0, cloudFade: s.cloudFade ?? 0.85 });
      for (let i = 0; i < nf; i++) {
        const u = (i + 0.5) / nf, sw = Math.sin(t * 2.1 + i * 0.9) * 0.18; // the flags flutter
        Pv.set(lerp(x0, x1, u), sag(u) - 0.18, bz); Q.setFromEuler(new THREE.Euler(sw, 0, 0)); M.compose(Pv, Q, S); flags.setMatrixAt(i, M);
        flags.setColorAt(i, C.set(cols[i % cols.length]));
      }
      flags.instanceMatrix.needsUpdate = true; if (flags.instanceColor) flags.instanceColor.needsUpdate = true;
      const glow = clamp(s.glow ?? 0);
      bulbMat.opacity = 0.35 + 0.65 * glow; bulbMat.color.setRGB(lerp(0.9, 1.7, glow), lerp(0.78, 1.3, glow), lerp(0.55, 0.7, glow));
      tents.forEach((tn, k) => { tn.flag.rotation.y = Math.sin(t * 1.7 + k) * 0.3; });
    },
  };
}

/** A small HUD card: caption over a big mono value (role-coloured border). Returns html. */
export function counter(P, cap, val, o = {}) {
  return `<div style="text-align:center;background:${P.raised};border:3px solid ${o.edge ?? P.rule};border-radius:18px;padding:12px 34px;box-shadow:0 18px 50px rgba(0,0,0,.18)">
    <div style="font-size:32px;font-weight:650;letter-spacing:0.06em;text-transform:uppercase;color:${P.ink3}">${cap}</div>
    <div style="font-family:'JetBrains Mono',monospace;font-size:${o.size ?? 80}px;font-weight:700;line-height:1.1;color:${o.color ?? P.ink}">${val}</div></div>`;
}
/** A plain docked HUD line on a card. */
export function line1(P, html, o = {}) {
  return `<div style="background:${P.raised};border:2px solid ${o.edge ?? P.rule};border-radius:16px;padding:12px 30px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:${o.size ?? 48}px;font-weight:${o.weight ?? 600};color:${o.color ?? P.ink};text-align:center">${html}</div>`;
}
export const mono = (s, c) => `<span style="font-family:'JetBrains Mono',monospace;${c ? `color:${c};` : ""}">${s}</span>`;
export { E, ramp };
