// library.js (Hash Maps film only): the village library and its props, all pure in t.
//  shelfField   10,000 paper bookcases (instanced) on the graph-paper ground; shelf s sits at column floor(s/100), row s%100
//  bookcase     one detailed bookcase (the lit one, or the five-shelf bucket case)
//  hashMachine  the brass "little arithmetic" machine: hopper, three turning gears, a number window, an output slot
//  lightBeam    a shaft of light from the sky onto one spot
//  lockers      the arrays film's corridor, as a moving window of lockers around the camera
//  satchel      Tara's bag, which the tool cards drop into
//  bucketCase   the diagram: a bookcase whose five shelves are buckets 0..4, entries as key:value tiles in chains
import { THREE, E, clamp, lerp, ramp, rng, tag, pin, pill, text, tile } from "./lib.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const dark = (W) => W.P.ink === "#F5F5F4";
export const WOOD = (W) => (dark(W) ? "#6A4E3A" : "#A57A57");
export const WOOD2 = (W) => (dark(W) ? "#4A3528" : "#7E5A3F");
const SPINES_L = ["#B5543A", "#2F7D6D", "#4C55B8", "#D99B26", "#7A4E8C", "#3E6E9E", "#9C3F4F", "#5E8C4A", "#C8794A", "#2E5E5A"];
const SPINES_D = ["#C46A4E", "#3E9A88", "#6F78D8", "#E0AE45", "#9468A8", "#5688BC", "#B85A6A", "#78A862", "#D88E60", "#4A807C"];

/** A canvas texture of book spines on `rows` shelves (the front of a bookcase). */
function spineTexture(W, seed = 1, rows = 4) {
  const r = rng(seed), c = document.createElement("canvas"); c.width = 256; c.height = 360;
  const g = c.getContext("2d"), cols = dark(W) ? SPINES_D : SPINES_L;
  g.fillStyle = WOOD2(W); g.fillRect(0, 0, 256, 360);
  const rh = 360 / rows;
  for (let k = 0; k < rows; k++) {
    let x = 10; const y1 = (k + 1) * rh - 10;
    while (x < 246) {
      const w = 9 + r() * 12, h = rh * (0.55 + r() * 0.3);
      g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x, y1 - h, Math.min(w, 246 - x), h);
      g.fillStyle = dark(W) ? "rgba(40,30,22,0.30)" : "rgba(150,110,80,0.38)"; g.fillRect(x, y1 - h, Math.min(w, 246 - x), h); // calmer spines
      g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(x + 2, y1 - h + 6, 2, h - 12);
      x += w + 1.5;
    }
    g.fillStyle = WOOD(W); g.fillRect(0, y1, 256, 10);
  }
  g.fillStyle = WOOD(W); g.fillRect(0, 0, 8, 360); g.fillRect(248, 0, 8, 360); g.fillRect(0, 0, 256, 8);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

/** The field: n = cols x rows bookcases. Shelf s → column floor(s/rowsPer), row s % rowsPer (row 0 at the front). */
export function shelfField(W, o = {}) {
  const cols = o.cols ?? 100, rows = o.rows ?? 100, n = cols * rows;
  const sx = o.sx ?? 1.5, sz = o.sz ?? 3.0, bw = 1.42, bh = o.h ?? 2.1, bd = 0.5;
  const c0 = o.c0 ?? 60; // the column placed at x = 0
  const every = o.every ?? 10, gapW = o.gap ?? 1.7; // a cross aisle after every 10 columns
  const colX = (c) => (c - c0) * sx + (Math.floor(c / every) - Math.floor(c0 / every)) * gapW;
  const geo = new THREE.BoxGeometry(bw, bh, bd);
  const wood = new THREE.MeshStandardMaterial({ color: new THREE.Color(WOOD(W)), roughness: 0.85 });
  const front = new THREE.MeshStandardMaterial({ map: spineTexture(W, o.seed ?? 5), roughness: 0.8 });
  // BoxGeometry groups: +x, -x, +y, -y, +z (front), -z (back)
  const im = new THREE.InstancedMesh(geo, [wood, wood, wood, wood, front, front], n);
  im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; W.scene.add(im);
  const X = (s) => colX(Math.floor(s / rows)), Z = (s) => -(s % rows) * sz + (o.z0 ?? 0);
  const M = new THREE.Matrix4(), base = [], r = rng(o.seed ?? 5), col = new THREE.Color();
  for (let s = 0; s < n; s++) {
    M.makeTranslation(X(s), bh / 2, Z(s)); im.setMatrixAt(s, M);
    const v = 0.9 + r() * 0.2; base.push(v); im.setColorAt(s, col.setRGB(v, v, v));
  }
  im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
  let lastDim = -1, lastHi = -2;
  return {
    im, X, Z, n, h: bh, colX,
    /** x of the cross aisle just left of column c's block */
    aisleX: (c) => colX(Math.floor(c / every) * every) - sx / 2 - gapW / 2,
    /** dim: 0..1 darkens every shelf but `hi`; fade hides the field */
    set(s = {}) {
      const dim = Math.round(clamp(s.dim ?? 0) * 40) / 40, hi = s.hi ?? -1;
      im.visible = (s.fade ?? 1) > 0.01;
      if (dim !== lastDim || hi !== lastHi) {
        for (let k = 0; k < n; k++) { const v = k === hi ? base[k] : base[k] * lerp(1, 0.32, dim); im.setColorAt(k, col.setRGB(v, v, v * lerp(1, 1.15, dim))); }
        im.instanceColor.needsUpdate = true; lastDim = dim; lastHi = hi;
      }
    },
  };
}

/** One bookcase with its own spines (for the lit shelf and hero shots). bc.set({x, y, z, ry, s, fade, glow, color}) */
export function bookcase(W, o = {}) {
  const bw = o.w ?? 1.42, bh = o.h ?? 2.1, bd = o.d ?? 0.5;
  const wood = new THREE.MeshStandardMaterial({ color: new THREE.Color(WOOD(W)), roughness: 0.85, transparent: true, emissive: new THREE.Color(W.P.amber), emissiveIntensity: 0 });
  const front = new THREE.MeshStandardMaterial({ map: spineTexture(W, o.seed ?? 11), roughness: 0.8, transparent: true, emissive: new THREE.Color("#FFE3A8"), emissiveIntensity: 0 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), [wood, wood, wood, wood, front, front]);
  m.castShadow = true; m.receiveShadow = true; W.scene.add(m);
  return {
    mesh: m,
    set(s = {}) {
      const f = s.fade ?? 1, sc = s.s ?? 1; m.visible = f > 0.01;
      m.position.set(s.x ?? 0, (s.y ?? 0) + (bh * sc) / 2, s.z ?? 0); m.rotation.y = s.ry ?? 0; m.scale.setScalar(sc);
      wood.opacity = front.opacity = f; wood.emissiveIntensity = 0.35 * (s.glow ?? 0); front.emissiveIntensity = 0.45 * (s.glow ?? 0);
    },
  };
}

/** A gear shape (teeth around a disc) extruded thin. */
function gearGeo(r = 0.4, teeth = 10, depth = 0.08) {
  const sh = new THREE.Shape(), ri = r * 0.8;
  for (let i = 0; i < teeth * 2; i++) {
    const a0 = (i / (teeth * 2)) * Math.PI * 2, a1 = ((i + 1) / (teeth * 2)) * Math.PI * 2, rr = i % 2 ? ri : r;
    const p0 = [Math.cos(a0) * rr, Math.sin(a0) * rr], p1 = [Math.cos(a1) * rr, Math.sin(a1) * rr];
    if (i === 0) sh.moveTo(...p0); else sh.lineTo(...p0);
    sh.lineTo(...p1);
  }
  const hole = new THREE.Path(); hole.absarc(0, 0, r * 0.22, 0, Math.PI * 2, true); sh.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 6 });
  g.translate(0, 0, -depth / 2);
  return g;
}

/**
 * The hash machine. m.set(t, {x, y, z, s, spin (turns), fade, display (string), dispOp, ry})
 * m.hopper(): world point above the hopper (where a card drops in); m.slot(): world point of the output slot.
 */
export function hashMachine(W, o = {}) {
  const P = W.P, g = new THREE.Group(); W.scene.add(g);
  const bodyMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#7A5A44" : "#9A6B4A"), roughness: 0.55, metalness: 0.15, transparent: true });
  const brass = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#D8A848" : "#C9962E"), roughness: 0.35, metalness: 0.6, transparent: true });
  const trim = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.coral), roughness: 0.5, transparent: true });
  const body = new THREE.Mesh(new RoundedBoxGeometry(2.0, 1.5, 1.1, 4, 0.12), bodyMat); body.position.y = 0.95;
  const base = new THREE.Mesh(new RoundedBoxGeometry(2.3, 0.2, 1.3, 3, 0.06), trim); base.position.y = 0.1;
  const hop = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.22, 0.55, 28, 1, true), brass); hop.position.set(-0.45, 1.95, 0);
  hop.material.side = THREE.DoubleSide;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.25, 20), brass); neck.position.set(-0.45, 1.62, 0);
  const gears = [[0.42, 10, -0.5, 0.95, 1], [0.3, 8, 0.12, 1.22, -1.33], [0.26, 7, 0.18, 0.66, -1.54]].map(([r, n, x, y, ratio]) => {
    const m = new THREE.Mesh(gearGeo(r, n), brass); m.position.set(x, y, 0.58); m.userData.ratio = ratio; return m;
  });
  const win = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.5, 0.06, 3, 0.04), new THREE.MeshStandardMaterial({ color: new THREE.Color("#1F1A16"), roughness: 0.3, transparent: true }));
  win.position.set(0.62, 1.05, 0.56);
  const slotM = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.1), new THREE.MeshStandardMaterial({ color: new THREE.Color("#1F1A16"), transparent: true }));
  slotM.position.set(1.0, 0.45, 0.4); slotM.rotation.y = Math.PI / 2;
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 10), new THREE.MeshStandardMaterial({ color: new THREE.Color(P.amber), emissive: new THREE.Color(P.amber), emissiveIntensity: 0.4, transparent: true }));
  lamp.position.set(0.75, 1.82, 0.2);
  const all = [body, base, hop, neck, ...gears, win, slotM, lamp];
  all.forEach((m) => { m.castShadow = true; m.receiveShadow = true; g.add(m); });
  const mats = [bodyMat, brass, trim, win.material, slotM.material, lamp.material];
  const disp = tag(W, "", { font: "mono", size: o.dispSize ?? 56, weight: 700, color: "#FFD27A", style: "text-shadow:0 0 18px rgba(255,190,90,.55)" });
  const name = o.name ? pill(W, o.name, { size: 44, weight: 650, color: P.ink2 }) : null;
  const v = new THREE.Vector3();
  const api = {
    group: g,
    hopper: () => g.localToWorld(v.set(-0.45, 2.5, 0)).toArray(),
    slot: () => g.localToWorld(v.set(1.15, 0.45, 0.4)).toArray(),
    window: () => g.localToWorld(v.set(0.62, 1.05, 0.62)).toArray(),
    set(t, s = {}) {
      const f = s.fade ?? 1, sc = s.s ?? 1;
      g.visible = f > 0.01; g.position.set(s.x ?? 0, s.y ?? 0, s.z ?? 0); g.rotation.y = s.ry ?? 0; g.scale.setScalar(sc);
      g.updateMatrixWorld(true);
      mats.forEach((m) => (m.opacity = f));
      const spin = s.spin ?? 0;
      // a spin of 1 turns the big gear a fifth of a turn: at full speed the teeth (7-10 per gear) moved 60-140% of their
      // spacing per frame and strobed backwards at 30 fps (the wagon-wheel effect); now at most ~28%
      gears.forEach((m) => (m.rotation.z = 0.2 * spin * Math.PI * 2 * m.userData.ratio));
      lamp.material.emissiveIntensity = 0.4 + 1.4 * (s.glow ?? 0);
      if (s.display !== undefined) text(disp, s.display);
      pin(W, disp, api.window(), f * (s.dispOp ?? 0), { refDist: s.refDist ?? 10, scale: sc, minPx: 44 });
      if (name) pin(W, name, g.localToWorld(v.set(0, -0.15, 0.9)).toArray(), f * (s.nameOp ?? 0), { refDist: s.refDist ?? 10 });
    },
  };
  return api;
}

/** A shaft of light from high above onto (x, z): a soft cone with a bright pool on the ground. */
export function lightBeam(W, o = {}) {
  const col = new THREE.Color(o.color ?? "#FFE2A0");
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { k: { value: 0 }, col: { value: col.clone().multiplyScalar(dark(W) ? 0.3 : 0.5) } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    // soft volumetric look: bright in the middle of the shaft, fading to nothing at its silhouette and towards the sky
    fragmentShader: `uniform float k; uniform vec3 col; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float rim = pow(abs(dot(normalize(vN), normalize(vV))), 1.6); float a = k * rim * (0.12 + 0.6 * pow(1.0 - vUv.y, 2.0)) * smoothstep(1.0, 0.55, vUv.y); gl_FragColor = vec4(col * a * 2.4, a); }`,
  });
  const H = o.height ?? 40;
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(o.top ?? 2.2, o.bottom ?? 1.0, H, 40, 1, true), mat); W.scene.add(cone);
  const poolMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1.3, 40), poolMat); pool.rotation.x = -Math.PI / 2; W.scene.add(pool);
  return {
    set(s = {}) {
      const k = clamp(s.k ?? 0); cone.visible = pool.visible = k > 0.005;
      const drop = s.drop ?? 1; // 0..1: the beam grows down from the sky
      cone.scale.set(1, Math.max(0.001, drop), 1); cone.position.set(s.x ?? 0, H - (H * drop) / 2 + (s.y ?? 0), s.z ?? 0);
      mat.uniforms.k.value = k; pool.position.set(s.x ?? 0, 0.02, s.z ?? 0); poolMat.opacity = (dark(W) ? 0.3 : 0.5) * k * clamp((drop - 0.9) * 10);
    },
  };
}

/**
 * The locker corridor (arrays callback): lockers numbered from 0 at the door, each `w` wide. Only a window of
 * `n` lockers around world x = cx exists at any time; their numbers are their true indexes. lk.set({cx, fade, hi, labels})
 */
export function lockers(W, o = {}) {
  const P = W.P, n = o.n ?? 120, w = o.w ?? 0.62, h = 2.0;
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#4E6170" : "#7F98AC"), roughness: 0.5, metalness: 0.25 });
  const geo = new RoundedBoxGeometry(w * 0.94, h, 0.55, 2, 0.03);
  const im = new THREE.InstancedMesh(geo, mat, n); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; W.scene.add(im);
  const hiMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.coral), emissive: new THREE.Color(P.coral), emissiveIntensity: 0.25, roughness: 0.45 });
  const hiM = new THREE.Mesh(geo, hiMat); hiM.castShadow = true; W.scene.add(hiM);
  const vents = new THREE.InstancedMesh(new THREE.BoxGeometry(w * 0.5, 0.05, 0.02), new THREE.MeshBasicMaterial({ color: new THREE.Color("#2A3138") }), n * 3); vents.frustumCulled = false; W.scene.add(vents);
  const labs = [...Array(o.labels ?? 7)].map(() => tag(W, "", { font: "mono", size: 44, weight: 700, color: P.ink, style: `background:${dark(W) ? "rgba(18,17,16,.82)" : "rgba(255,255,255,.92)"};padding:2px 12px;border-radius:10px` }));
  const hiLab = tag(W, "", { font: "mono", size: 64, weight: 700, color: P.coralInk, style: `background:${P.raised};border:3px solid ${P.coral};padding:2px 16px;border-radius:12px` });
  const M = new THREE.Matrix4(), Z = new THREE.Matrix4().makeScale(0, 0, 0);
  let cx = 0;
  /** world x of locker i: the corridor scrolls past a fixed camera (locker cx sits at world x = 0) */
  const X = (i) => i * w - cx;
  return {
    X, w,
    set(s = {}) {
      cx = s.cx ?? 0;
      const first = Math.floor(cx / w) - Math.floor(n / 2), fade = s.fade ?? 1;
      im.visible = vents.visible = fade > 0.01;
      for (let k = 0; k < n; k++) {
        const i = first + k;
        if (i < 0 || i === s.hi) { im.setMatrixAt(k, Z); for (let v = 0; v < 3; v++) vents.setMatrixAt(k * 3 + v, Z); continue; }
        M.makeTranslation(X(i), h / 2, 0); im.setMatrixAt(k, M);
        for (let v = 0; v < 3; v++) { M.makeTranslation(X(i), h * 0.82 - v * 0.09, 0.28); vents.setMatrixAt(k * 3 + v, M); }
      }
      im.instanceMatrix.needsUpdate = true; vents.instanceMatrix.needsUpdate = true;
      const hv = s.hi !== undefined && s.hi >= 0 && fade > 0.01 && Math.abs(X(s.hi)) < 40;
      hiM.visible = hv; if (hv) hiM.position.set(X(s.hi), h / 2 + (s.hiLift ?? 0), (s.hiPop ?? 0) * 0.35);
      hiMat.emissiveIntensity = 0.25 + 0.6 * (s.hiGlow ?? 0);
      if (hv) { text(hiLab, Number(s.hi).toLocaleString("en-US")); pin(W, hiLab, [X(s.hi), h + 0.45, 0.3], fade * (s.hiLabelOp ?? 0), { refDist: s.refDist ?? 7 }); } else hiLab.style.opacity = 0;
      const c0 = Math.round(cx / w);
      labs.forEach((el, j) => {
        const i = c0 + (j - Math.floor(labs.length / 2));
        if (i < 0 || i === s.hi) { el.style.opacity = 0; return; }
        text(el, i.toLocaleString("en-US"));
        pin(W, el, [X(i), h * (i % 2 ? 0.66 : 0.4), 0.3], fade * (s.labelOp ?? 1), { refDist: s.refDist ?? 7 });
      });
    },
  };
}

/** Tara's satchel: a leather bag with a flap. sa.set({x, y, z, s, open (0..1), fade}); sa.mouth() world point. */
export function satchel(W) {
  const g = new THREE.Group(); W.scene.add(g);
  const leather = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#8A5A3A" : "#8C5634"), roughness: 0.7, transparent: true });
  const bag = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.8, 0.4, 3, 0.12), leather); bag.position.y = 0.4;
  const flap = new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.06, 0.5, 2, 0.03), leather); flap.geometry.translate(0, 0, 0.25);
  const flapG = new THREE.Group(); flapG.position.set(0, 0.82, -0.22); flapG.add(flap);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.04), new THREE.MeshStandardMaterial({ color: new THREE.Color(W.P.amber), metalness: 0.6, roughness: 0.3, transparent: true }));
  buckle.position.set(0, 0.5, 0.22);
  [bag, flap, buckle].forEach((m) => { m.castShadow = true; }); g.add(bag, flapG, buckle);
  const v = new THREE.Vector3();
  return {
    mouth: () => g.localToWorld(v.set(0, 0.9, 0)).toArray(),
    set(s = {}) {
      const f = s.fade ?? 1; g.visible = f > 0.01; leather.opacity = buckle.material.opacity = f;
      g.position.set(s.x ?? 0, s.y ?? 0, s.z ?? 0); g.scale.setScalar(s.s ?? 1); g.rotation.y = s.ry ?? 0; g.updateMatrixWorld(true);
      flapG.rotation.x = -1.9 * clamp(s.open ?? 0); buckle.visible = (s.open ?? 0) < 0.3;
    },
  };
}

/**
 * The bucket case (the diagram): five shelves stacked top to bottom (bucket 0 at the top, like the Stage), index
 * plates on the left, entries as key:value tiles chained left to right. Geometry in local units; set() places it.
 * bc.set(t, { x, y, z, s, fade, view: {buckets: [[{key, value}]], marks: [...]} , appear: {"b:slot": t0}, roleK,
 *            idxOp, showBuckets (0..1 per-bucket reveal), hi (bucket to focus), labels })
 */
export function bucketCase(W, o = {}) {
  const P = W.P, NB = o.n ?? 5, SH = o.shelfH ?? 1.05, SW = o.width ?? 7.2, TW = o.tileW ?? 1.75, TH = o.tileH ?? 0.78, GAP = o.gap ?? 0.32;
  const g = new THREE.Group(); W.scene.add(g);
  const woodM = new THREE.MeshStandardMaterial({ color: new THREE.Color(WOOD(W)), roughness: 0.8, transparent: true });
  const backM = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#2E2620" : "#B89E7E"), roughness: 0.9, transparent: true });
  const H = NB * SH + 0.15;
  const back = new THREE.Mesh(new THREE.BoxGeometry(SW + 0.3, H, 0.08), backM); back.position.set(SW / 2, H / 2, -0.42);
  const sides = [0, SW].map((x) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, H + 0.1, 0.9), woodM); m.position.set(x, H / 2, 0); return m; });
  const boards = [...Array(NB + 1)].map((_, k) => { const m = new THREE.Mesh(new RoundedBoxGeometry(SW + 0.2, 0.1, 0.9, 2, 0.03), woodM); m.position.set(SW / 2, k * SH + 0.05, 0); return m; });
  [back, ...sides, ...boards].forEach((m) => { m.castShadow = true; m.receiveShadow = true; g.add(m); });
  // a wash per bucket for its role (focus coral, error red)
  const wash = [...Array(NB)].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(SW - 0.2, SH - 0.14), new THREE.MeshBasicMaterial({ color: new THREE.Color(P.coral), transparent: true, opacity: 0, depthWrite: false })); g.add(m); return m; });
  const rim = [...Array(NB)].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(SW - 0.1, 0.06, 0.06), new THREE.MeshStandardMaterial({ color: new THREE.Color(P.coral), emissive: new THREE.Color(P.coral), emissiveIntensity: 0.4, transparent: true })); g.add(m); return m; });
  const idxBg = dark(W) ? "rgba(18,17,16,.8)" : "rgba(255,255,255,.88)";
  const idx = [...Array(NB)].map((_, b) => tag(W, String(b), { font: "mono", size: o.idxSize ?? 64, weight: 700, color: P.ink2, style: `background:${idxBg};padding:0 16px;border-radius:12px` }));
  const yOf = (b) => (NB - 1 - b) * SH + 0.1; // bucket 0 on the top shelf
  const pool = [...Array(o.pool ?? 8)].map(() => tile(W, "", { w: TW, h: TH, d: 0.5, size: o.tileSize ?? 54 }));
  const links = [...Array(o.pool ?? 8)].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.06, 0.06), new THREE.MeshStandardMaterial({ color: new THREE.Color(P.ink3), transparent: true })); g.add(m); return m; });
  const tmp = new THREE.Vector3();
  const roleCol = { focus: P.coral, compare: P.coral, changed: P.changed, found: P.found, visited: P.sunken, error: P.error };
  const TILE = dark(W) ? "#4A4440" : "#E8E1D6";
  const api = {
    group: g, NB, SH, SW,
    /** world position of bucket b's shelf (left end) and of slot k in it */
    bucketY: (b) => g.localToWorld(tmp.set(0, yOf(b) + SH / 2, 0)).toArray(),
    slotPos: (b, k) => g.localToWorld(tmp.set(0.55 + TW / 2 + k * (TW + GAP), yOf(b) + 0.05, 0.05)).toArray(),
    set(t, s = {}) {
      const f = s.fade ?? 1, sc = s.s ?? 1;
      g.visible = f > 0.01; g.position.set(s.x ?? 0, s.y ?? 0, s.z ?? 0); g.scale.setScalar(sc); g.rotation.y = s.ry ?? 0; g.updateMatrixWorld(true);
      woodM.opacity = backM.opacity = f;
      const view = s.view ?? { buckets: [...Array(NB)].map(() => []), marks: [] };
      const marks = view.marks ?? [];
      const bRole = (b) => marks.find((m) => m.bucket === b && m.slot === undefined)?.role;
      const sRole = (b, k) => marks.find((m) => m.bucket === b && m.slot === k)?.role;
      for (let b = 0; b < NB; b++) {
        const role = bRole(b) ?? (s.hi === b ? "focus" : null), rk = role ? (s.roleK ?? 1) : 0;
        const c = roleCol[role] ?? P.coral;
        wash[b].position.set(SW / 2, yOf(b) + SH / 2, -0.36); wash[b].material.color.set(c); wash[b].material.opacity = (dark(W) ? 0.32 : 0.45) * rk * f;
        rim[b].position.set(SW / 2, yOf(b) + 0.02, 0.47); rim[b].material.color.set(c); rim[b].material.emissive.set(c); rim[b].material.opacity = rk * f; rim[b].visible = rk * f > 0.01;
        const dimB = s.dimOthers && s.dimOthers > 0 && role === undefined && s.hi !== b ? s.dimOthers : 0;
        pin(W, idx[b], g.localToWorld(tmp.set(-0.55, yOf(b) + SH / 2, 0.2)).toArray(), f * (s.idxOp ?? 1) * (Array.isArray(s.show) ? s.show[b] : 1) * lerp(1, 0.4, dimB), { refDist: s.refDist ?? 12 });
        if (role) idx[b].style.color = c === P.sunken ? P.ink2 : (role === "focus" || role === "compare" ? P.coralInk : c); else idx[b].style.color = P.ink2;
      }
      let used = 0;
      view.buckets.forEach((chain, b) => chain.forEach((e, k) => {
        if (used >= pool.length) return;
        const T = pool[used], L = links[used]; used++;
        const id = `${b}:${k}`, a = s.appear?.[id] ?? -1e9;
        const ak = ramp(t, a, 0.7, E.outBack), role = sRole(b, k);
        const [px, py, pz] = api.slotPos(b, k);
        const from = s.from ?? [px - 3, py + 2.5, pz];
        const label = e.label ?? (e.value === undefined || e.value === null ? String(e.key) : `${e.key}:${e.value}`);
        const pop = s.popAt?.[id] !== undefined ? Math.sin(Math.PI * clamp((t - s.popAt[id]) / 0.5)) : 0;
        const rc = roleCol[role];
        T.set({ x: lerp(from[0], px, ak), y: lerp(from[1], py, ak), z: lerp(from[2], pz, ak) - (T.h / 2) * 0, fade: f * clamp(ak * 3) * (s.entryFade ?? 1), scale: sc * (1 + 0.12 * pop), lift: 0.12 * pop,
          tint: rc ?? TILE, tintK: rc ? (role === "visited" ? 0.5 : 0.55) : 1, edge: rc && rc !== P.sunken ? rc : P.edge, text: label,
          color: role === "found" ? P.foundInk : role === "error" ? P.error : role === "visited" ? P.ink3 : P.ink, refDist: s.tileRef ?? 11 });
                // the chain link to the previous entry
        if (k > 0) {
          const x0 = 0.55 + TW + (k - 1) * (TW + GAP), x1 = x0 + GAP;
          L.position.set((x0 + x1) / 2, yOf(b) + 0.05 + TH / 2, 0.05); L.scale.set(GAP, 1, 1); L.visible = ak > 0.6 && f > 0.01; L.material.opacity = f;
        } else L.visible = false;
      }));
      for (let u = used; u < pool.length; u++) { pool[u].set({ fade: 0 }); links[u].visible = false; }
    },
  };
  return api;
}

/** A book with a title pill: bk.set({x, y, z, rx, ry, rz, fade, s, titleOp, color}). */
export function book(W, title, o = {}) {
  const P = W.P;
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.color ?? P.teal), roughness: 0.6, transparent: true });
  const pages = new THREE.MeshStandardMaterial({ color: new THREE.Color("#F3EBDD"), roughness: 0.9, transparent: true });
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.95, 0.16), [pages, mat, pages, pages, mat, mat]); m.castShadow = true; W.scene.add(m);
  const el = pill(W, title, { size: o.size ?? 44, weight: 650, color: P.ink, font: o.font ?? "sans" });
  return {
    mesh: m, el,
    set(s = {}) {
      const f = s.fade ?? 1; m.visible = f > 0.01; mat.opacity = pages.opacity = f;
      m.position.set(s.x ?? 0, s.y ?? 1, s.z ?? 0); m.rotation.set(s.rx ?? 0, s.ry ?? 0, s.rz ?? 0); m.scale.setScalar(s.s ?? 1);
      if (s.title !== undefined) text(el, s.title);
      pin(W, el, [s.x ?? 0, (s.y ?? 1) + (s.labelDy ?? 0.85) * (s.s ?? 1), s.z ?? 0], f * (s.titleOp ?? 1), { refDist: s.refDist ?? 10 });
    },
  };
}

/** Ticket: a small paper slip with a number (comes out of the machine). */
export function ticket(W, o = {}) {
  const P = W.P;
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#EDE3D0" : "#FFF8EA"), roughness: 0.8, transparent: true });
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.02), mat); m.castShadow = true; W.scene.add(m);
  const el = tag(W, "", { font: "mono", size: o.size ?? 72, weight: 700, color: P.coralInk, style: `background:${P.raised};border:3px solid ${P.coral};border-radius:14px;padding:2px 20px;box-shadow:0 10px 30px rgba(0,0,0,.2)` });
  return {
    set(s = {}) {
      const f = s.fade ?? 1; m.visible = false;
      if (s.value !== undefined) text(el, s.value);
      pin(W, el, [s.x ?? 0, (s.y ?? 1) + (s.dy ?? 0.55), s.z ?? 0], f * (s.labelOp ?? 1), { refDist: s.refDist ?? 9, scale: s.scale ?? 1 });
    },
  };
}

/** HUD helpers (site look): a raised card with an uppercase caption and a big mono value. */
export function statCard(P, caption, value, o = {}) {
  return `<div style="text-align:center;background:${P.raised};border:2px solid ${o.edge ?? P.rule};border-radius:16px;padding:12px 30px;box-shadow:0 18px 50px rgba(0,0,0,.18)">
    <div style="font-size:${o.capSize ?? 30}px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">${caption}</div>
    <div style="font-family:'JetBrains Mono',monospace;font-size:${o.size ?? 80}px;font-weight:700;color:${o.color ?? P.ink}">${value}</div></div>`;
}
export const mono = (s, c, size) => `<span style="font-family:'JetBrains Mono',monospace;${c ? `color:${c};` : ""}${size ? `font-size:${size}px;` : ""}">${s}</span>`;

/** Point at k (0..1) along a polyline, by length: [[x, z], ...] → [x, z, heading]. */
export function pathAt(pts, k) {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), L = seg.reduce((a, b) => a + b, 0);
  let d = clamp(k) * L;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i] || i === seg.length - 1) { const u = seg[i] ? clamp(d / seg[i]) : 1, a = pts[i], b = pts[i + 1]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[0] - a[0], b[1] - a[1])]; }
    d -= seg[i];
  }
  return [...pts.at(-1), 0];
}

/** A lamp post whose bulb glows (blooms) at dusk. lp.set({x, z, k (0..1 glow), fade}) */
export function lampPost(W) {
  const g = new THREE.Group(); W.scene.add(g);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.6, 10), new THREE.MeshStandardMaterial({ color: new THREE.Color("#3A3129"), roughness: 0.6 }));
  pole.position.y = 1.3; pole.castShadow = true;
  const bmat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFD9A0"), toneMapped: false });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), bmat); bulb.position.y = 2.7;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 12), pole.material); cap.position.y = 2.9;
  g.add(pole, bulb, cap);
  const light = new THREE.PointLight(new THREE.Color("#FFC680"), 0, 7, 1.6); light.position.y = 2.6; g.add(light);
  return { set(s = {}) { const k = clamp(s.k ?? 0); g.visible = (s.fade ?? 1) > 0.01; g.position.set(s.x ?? 0, 0, s.z ?? 0); bmat.color.setRGB(lerp(0.75, 2.2, k), lerp(0.7, 1.7, k), lerp(0.6, 1.0, k)); light.intensity = 3.2 * k; } };
}

/** A row of number tiles with index labels under them (the Stage's array). r.set(t, {x0, z, gap, fade, roles: [role|null], idxOp, rise}) */
export function numRow(W, vals, o = {}) {
  const P = W.P;
  const tiles = vals.map((v) => tile(W, String(v), { w: o.w ?? 1.1, h: o.h ?? 1.0, d: 0.6, size: o.size ?? 72 }));
  const idx = vals.map((_, i) => tag(W, String(i), { font: "mono", size: o.idxSize ?? 46, weight: 600, color: P.ink2, style: `background:${dark(W) ? "rgba(18,17,16,.8)" : "rgba(255,255,255,.88)"};padding:0 12px;border-radius:10px` }));
  const TILE = dark(W) ? "#4A4440" : "#E8E1D6";
  const roleCol = { focus: P.coral, visited: P.sunken, found: P.found, error: P.error, changed: P.changed };
  const gap = o.gap ?? 1.35;
  return {
    X: (i, x0 = 0) => x0 + i * gap,
    set(t, s = {}) {
      const x0 = s.x0 ?? 0, z = s.z ?? 0, f = s.fade ?? 1;
      vals.forEach((v, i) => {
        const role = s.roles?.[i], rc = roleCol[role], rise = Array.isArray(s.rise) ? s.rise[i] : (s.rise ?? 1);
        tiles[i].set({ x: x0 + i * gap, z, y: s.y ?? 0, fade: f * clamp(rise * 2), scale: lerp(0.6, 1, rise), tint: rc ?? TILE, tintK: rc ? (role === "visited" ? 0.6 : 0.5) : 1, edge: rc && role !== "visited" ? rc : P.edge,
          color: role === "found" ? P.foundInk : role === "visited" ? P.ink3 : P.ink, refDist: s.refDist ?? 11, lift: (role === "focus" ? 0.15 : 0) + (s.hop?.[i] ?? 0) });
        pin(W, idx[i], [x0 + i * gap, (s.y ?? 0) + 0.02, z + 0.95], f * (s.idxOp ?? 1) * rise, { refDist: s.refDist ?? 11 });
      });
    },
  };
}
