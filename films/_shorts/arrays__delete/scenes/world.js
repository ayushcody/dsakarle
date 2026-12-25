// world.js (Arrays film only): the village school's locker corridor, the memory street, and the site's array picture.
// Everything here is a pure function of the values passed in (seeded layouts; no Math.random, Date or rAF).
//   corridor(W, o)  an open verandah: limewashed back wall, wooden lockers bolted side by side (instanced, up to 10,000),
//                   stone pillars, a tiled roof, hanging lanterns, a courtyard of trees, the doorway with its clock.
//   street(W, o)    memory as a street of identical plots with addresses on their gates.
//   arrayRow(W, o)  the site's picture: same-size boxes, no gaps, index below, address above.
import { THREE, clamp, lerp, rng, tag, pill, pin, hud, text, tile, tree, E, ramp, win } from "./lib.js";

export const LW = 1.0;          // one locker width (world units)
export const LH = 2.3;          // locker height
const LD = 0.62;                // locker depth
export const LZ = 0;            // locker front plane sits at z = LZ + LD/2
export const lockerX = (k) => k * LW;

const dark = (W) => W.P.ink === "#F5F5F4";
const COL = (W) => dark(W)
  ? { wood: "#5A4232", door: "#664C3A", plate: "#E9DFC9", vent: "#2A1D14", brass: "#D8B04A", wall: "#5A5048", band: "#6B4E2E", floor: "#4E463F", pillar: "#7A6E62", roof: "#5B3A2C", ceil: "#3B332D", sign: "#E9DFC9" }
  : { wood: "#6A4E3B", door: "#7A5C47", plate: "#F1E8D4", vent: "#3B2A1E", brass: "#C9A13B", wall: "#E6DAC4", band: "#B98B4E", floor: "#A8957A", pillar: "#D9CDBA", roof: "#8C5A44", ceil: "#B8A58C", sign: "#F1E8D4" };

const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: o.r ?? 0.8, metalness: o.m ?? 0, ...(o.e ? { emissive: new THREE.Color(o.e), emissiveIntensity: o.ei ?? 1 } : {}) });

/** Instanced box helper: n boxes of one material; place(i, x, y, z, sx, sy, sz). */
function boxes(W, n, mat, o = {}) {
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, n);
  im.castShadow = o.shadow ?? true; im.receiveShadow = true; im.frustumCulled = false; W.scene.add(im);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
  return { im, place(i, x, y, z, sx, sy, sz) { P.set(x, y, z); S.set(sx, sy, sz); M.compose(P, Q, S); im.setMatrixAt(i, M); }, done() { im.instanceMatrix.needsUpdate = true; } };
}

/**
 * The locker corridor. o.n lockers (default 10,000) numbered 0.. from the door at x = -1.2.
 * api.set(t, {camX, heroes: [{k, open, glow, color}], labels: {from, to, every, op}, lanterns, fade})
 */
export function corridor(W, o = {}) {
  const C = COL(W), N = o.n ?? 10000, P = W.P;
  const g = new THREE.Group(); W.scene.add(g);
  // ---- lockers: body, door panel, three vents, a brass handle, a cream number plate
  const body = boxes(W, N, std("#FFFFFF", { r: 0.7 }));
  const door = boxes(W, N, std("#FFFFFF", { r: 0.62 }));
  const vent = boxes(W, N * 3, std(C.vent, { r: 0.9 }), { shadow: false });
  const handle = boxes(W, N, std(C.brass, { r: 0.35, m: 0.6 }), { shadow: false });
  const plate = boxes(W, N, std(C.plate, { r: 0.6 }), { shadow: false });
  const r = rng(o.seed ?? 5);
  const tintW = new THREE.Color(), base = new THREE.Color(C.wood), baseD = new THREE.Color(C.door);
  const fz = LZ + LD / 2; // front face
  const placeLocker = (k, hide) => {
    const x = lockerX(k), s = hide ? 0.0001 : 1;
    body.place(k, x, LH / 2, LZ, (LW - 0.02) * s, LH * s, LD * s);
    door.place(k, x, LH / 2 + 0.02, fz + 0.012, (LW - 0.12) * s, (LH - 0.16) * s, 0.03 * s);
    for (let v = 0; v < 3; v++) vent.place(k * 3 + v, x, LH - 0.42 - v * 0.09, fz + 0.03, 0.46 * s, 0.035 * s, 0.01 * s);
    handle.place(k, x + 0.33, LH * 0.48, fz + 0.05, 0.05 * s, 0.24 * s, 0.05 * s);
    plate.place(k, x, LH - 0.78, fz + 0.03, 0.56 * s, 0.24 * s, 0.012 * s);
  };
  for (let k = 0; k < N; k++) {
    placeLocker(k, false);
    const j = (r() - 0.5) * 0.08; // tiny per-locker variation in the wood
    body.im.setColorAt(k, tintW.copy(base).offsetHSL(0, 0, j));
    door.im.setColorAt(k, tintW.copy(baseD).offsetHSL(0, 0, j));
  }
  [body, door, vent, handle, plate].forEach((b) => b.done());
  body.im.instanceColor.needsUpdate = door.im.instanceColor.needsUpdate = true;

  // ---- hero lockers: real meshes that replace an instance, can glow and swing open
  const heroes = [0, 1, 2].map(() => {
    const hg = new THREE.Group(); W.scene.add(hg);
    const bm = std(C.wood, { r: 0.7 }), dm = std(C.door, { r: 0.6, e: P.coral, ei: 0 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(LW - 0.02, LH, LD), bm); b.position.y = LH / 2; b.castShadow = b.receiveShadow = true;
    const inside = new THREE.Mesh(new THREE.BoxGeometry(LW - 0.16, LH - 0.2, 0.02), std(dark(W) ? "#1E1510" : "#3A281C", { r: 1 })); inside.position.set(0, LH / 2 + 0.02, LD / 2 + 0.001);
    const hinge = new THREE.Group(); hinge.position.set(-(LW - 0.12) / 2, 0, LD / 2 + 0.012);
    const d = new THREE.Mesh(new THREE.BoxGeometry(LW - 0.12, LH - 0.16, 0.03), dm); d.position.set((LW - 0.12) / 2, LH / 2 + 0.02, 0); d.castShadow = true;
    const pl = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.012), std(C.plate)); pl.position.set((LW - 0.12) / 2, LH - 0.78, 0.02);
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.05), std(C.brass, { r: 0.35, m: 0.6 })); hd.position.set(LW - 0.12 - 0.12, LH * 0.48, 0.035);
    hinge.add(d, pl, hd); hg.add(b, inside, hinge);
    const lamp = new THREE.PointLight(new THREE.Color(P.coral), 0, 4, 1.6); lamp.position.set(0, LH * 0.6, LD / 2 + 0.5); hg.add(lamp);
    return { hg, dm, hinge, lamp, k: -1 };
  });
  const hidden = new Set();

  // ---- the building: back wall, painted dado band, floor, plinth, pillars, roof, ceiling, lanterns
  const len = N * LW + 30, cx = (N * LW) / 2 - 8;
  const wallM = std(C.wall, { r: 0.95 });
  const wall = new THREE.Mesh(new THREE.BoxGeometry(len, 3.5, 0.3), wallM); wall.position.set(cx, 1.75, LZ - LD / 2 - 0.16); wall.receiveShadow = true; g.add(wall);
  const band = new THREE.Mesh(new THREE.BoxGeometry(len, 0.12, 0.02), std(C.band)); band.position.set(cx, LH + 0.18, LZ - LD / 2); g.add(band);
  const fcv = document.createElement("canvas"); fcv.width = 256; fcv.height = 128; const fg = fcv.getContext("2d");
  fg.fillStyle = "#ffffff"; fg.fillRect(0, 0, 256, 128); fg.strokeStyle = "rgba(0,0,0,0.22)"; fg.lineWidth = 3;
  for (let i = 0; i <= 2; i++) { fg.beginPath(); fg.moveTo(0, i * 64); fg.lineTo(256, i * 64); fg.stroke(); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = i * 64 + (j % 2) * 32; fg.beginPath(); fg.moveTo(x, j * 64); fg.lineTo(x, j * 64 + 64); fg.stroke(); }
  const ftex = new THREE.CanvasTexture(fcv); ftex.wrapS = ftex.wrapT = THREE.RepeatWrapping; ftex.repeat.set(len / 2, 4.6 / 2); ftex.colorSpace = THREE.SRGBColorSpace; ftex.anisotropy = 8;
  const floorM = std(C.floor, { r: 0.9 }); floorM.map = ftex;
  const floor = new THREE.Mesh(new THREE.BoxGeometry(len, 0.16, 4.6), floorM); floor.position.set(cx, -0.08 + 0.0, 1.9); floor.receiveShadow = true; g.add(floor);
  // This floor's shadows are drawn at the studio's shadow strength by a catcher 5 mm above it. The studio's own catcher sits
  // under scene grounds; when it lay level with this floor the two z-fought and the shadows flickered frame to frame.
  const fshade = new THREE.Mesh(new THREE.PlaneGeometry(len, 4.6), new THREE.ShadowMaterial({ opacity: W.P.shadow, depthWrite: false }));
  fshade.rotation.x = -Math.PI / 2; fshade.position.set(cx, 0.005, 1.9); fshade.receiveShadow = true; g.add(fshade);
  const PILLAR_EVERY = 3, PZ = 3.9;
  const nP = Math.ceil(N / PILLAR_EVERY) + 4;
  const pil = boxes(W, nP, std(C.pillar, { r: 0.85 }));
  const cap = boxes(W, nP, std(C.pillar, { r: 0.85 }));
  for (let p = 0; p < nP; p++) { const x = -1.5 + p * PILLAR_EVERY * LW; pil.place(p, x, 1.6, PZ, 0.34, 3.2, 0.34); cap.place(p, x, 3.18, PZ, 0.5, 0.14, 0.5); }
  pil.done(); cap.done();
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(len, 0.3, 0.42), std(C.pillar, { r: 0.85 })); fascia.position.set(cx, 3.38, PZ); fascia.castShadow = false; g.add(fascia);
  const roofM = std(C.roof, { r: 0.85 }); roofM.emissive = new THREE.Color(C.roof); roofM.emissiveIntensity = 0.45; // the eave is seen from below: keep it warm, not a black band
  const roof = new THREE.Mesh(new THREE.BoxGeometry(len, 0.12, 5.4), roofM); roof.position.set(cx, 3.72, 1.85); roof.rotation.x = -0.12; roof.castShadow = false; roof.receiveShadow = false; g.add(roof);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(len, 4.4), std(C.ceil, { r: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(cx, 3.5, 1.8); g.add(ceil);
  // lanterns between the pillars (bloom at night; gentle by day)
  const nL = Math.ceil(N / PILLAR_EVERY) + 4;
  const lanM = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.amber), emissive: new THREE.Color("#FFB347"), emissiveIntensity: 0.3, roughness: 0.4 });
  const lan = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 16, 10), lanM, nL); lan.frustumCulled = false; W.scene.add(lan);
  const cord = boxes(W, nL, std("#3A2E25"), { shadow: false });
  { const M = new THREE.Matrix4(); for (let p = 0; p < nL; p++) { const x = -0.4 + p * PILLAR_EVERY * LW; M.makeTranslation(x, 2.95, PZ - 0.15); lan.setMatrixAt(p, M); cord.place(p, x, 3.2, PZ - 0.15, 0.015, 0.4, 0.015); } lan.instanceMatrix.needsUpdate = true; cord.done(); }
  const lampLights = [0, 1].map(() => { const l = new THREE.PointLight(new THREE.Color("#FFB86B"), 0, 7, 1.5); W.scene.add(l); return l; });

  // ---- the doorway at the start, the clock above it, the bell
  const dg = new THREE.Group(); W.scene.add(dg);
  const postM = std(C.pillar, { r: 0.8 });
  [-0.5, 2.2].forEach((dz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.4, 0.5), postM); m.position.set(-1.25, 1.7, dz + 0.5); m.castShadow = true; dg.add(m); });
  const endWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.5, 4.4), std(C.wall, { r: 0.95 })); endWall.position.set(-1.55, 1.75, 1.4); endWall.receiveShadow = true; dg.add(endWall);
  const opening = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.6, 1.7), std(dark(W) ? "#140F0B" : "#4A3A2C", { r: 1 })); opening.position.set(-1.53, 1.3, 1.85); dg.add(opening);
  // clock face (canvas texture) with two hands
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; const cg = cv.getContext("2d");
  cg.fillStyle = "#F6F0E2"; cg.beginPath(); cg.arc(128, 128, 120, 0, Math.PI * 2); cg.fill(); cg.lineWidth = 10; cg.strokeStyle = "#5A3E2A"; cg.stroke();
  cg.fillStyle = "#2B1D16"; for (let h = 0; h < 12; h++) { const a = (h / 12) * Math.PI * 2; cg.fillRect(128 + Math.sin(a) * 96 - 4, 128 - Math.cos(a) * 96 - 10, 8, 20); }
  const ctex = new THREE.CanvasTexture(cv); ctex.colorSpace = THREE.SRGBColorSpace;
  const clockG = new THREE.Group(); clockG.position.set(-1.38, 2.95, 1.85); clockG.rotation.y = Math.PI / 2; W.scene.add(clockG);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40), new THREE.MeshStandardMaterial({ map: ctex, roughness: 0.6 })); clockG.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.04, 8, 40), std("#5A3E2A")); clockG.add(rim);
  const handM = std("#1C1917");
  const hh = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.01), handM), mh = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.33, 0.01), std(P.coral));
  [hh, mh].forEach((m) => { m.geometry.translate(0, m.geometry.parameters.height / 2 - 0.03, 0); m.position.z = 0.02; clockG.add(m); });
  const bellG = new THREE.Group(); bellG.position.set(-1.0, 3.05, 3.3); W.scene.add(bellG);
  const bell = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.26, 20, 1, true), new THREE.MeshStandardMaterial({ color: new THREE.Color(C.brass), metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide })); bell.position.y = -0.15; bellG.add(bell);

  // ---- courtyard trees on the open side (repositioned around the camera, seeded)
  const treeN = 14, trees = [...Array(treeN)].map((_, i) => ({ o: tree(W, { s: 1.1 + ((i * 37) % 7) / 10, color: dark(W) ? "#2F6B5F" : "#6FA287" }), u: (i * 0.618) % 1, z: 14 + ((i * 53) % 5) * 1.6 }));

  // ---- number plates (DOM pool): cream pills that sit on the plates
  const POOL = o.pool ?? 18;
  const labels = [...Array(POOL)].map(() => tag(W, "", { font: "mono", size: o.labelSize ?? 44, weight: 700, color: "#1C1917", style: `background:${C.plate};padding:0 10px;border-radius:8px;` }));

  const api = {
    N, C, group: g, fz,
    X: lockerX,
    plateY: LH - 0.78,
    /** s: { camX (centre of interest for trees and lantern lights), heroes [{k, open 0..1, glow 0..1}], labels {from, to, every, op, hot, hotColor, refDist}, lantern (0..1), clock (minutes 0..60), bell (swing) } */
    set(t, s = {}) {
      // heroes
      const want = new Set((s.heroes ?? []).map((h) => h.k));
      for (const k of [...hidden]) if (!want.has(k)) { placeLocker(k, false); hidden.delete(k); [body, door, vent, handle, plate].forEach((b) => b.done()); }
      heroes.forEach((H, i) => {
        const h = (s.heroes ?? [])[i];
        H.hg.visible = !!h;
        if (!h) return;
        if (!hidden.has(h.k)) { placeLocker(h.k, true); hidden.add(h.k); [body, door, vent, handle, plate].forEach((b) => b.done()); }
        H.hg.position.set(lockerX(h.k), 0, LZ);
        H.hinge.rotation.y = -1.9 * clamp(h.open ?? 0);
        H.dm.emissiveIntensity = 0.55 * clamp(h.glow ?? 0);
        H.dm.color.set(C.door).lerp(new THREE.Color(P.coral), 0.75 * clamp(h.glow ?? 0));
        H.lamp.intensity = 2.5 * clamp(h.glow ?? 0) * clamp(h.open ?? 0);
      });
      // lanterns: glow more at night and in the evening
      const lk = s.lantern ?? (dark(W) ? 1 : 0.15);
      lanM.emissiveIntensity = 0.25 + 1.6 * lk;
      const cxp = s.camX ?? 0;
      lampLights.forEach((l, i) => { const p = Math.round((cxp + 0.4) / (PILLAR_EVERY * LW)) + i - 0.5; l.position.set(-0.4 + Math.round(p) * PILLAR_EVERY * LW, 2.7, PZ - 0.6); l.intensity = 5 * lk; });
      // clock and bell
      const m = s.clock ?? 59;
      mh.rotation.z = -(m / 60) * Math.PI * 2; hh.rotation.z = -((8 + m / 60) / 12) * Math.PI * 2;
      bellG.rotation.x = s.bell ?? 0;
      // number labels
      const L = s.labels ?? null;
      let used = 0;
      if (L && (L.op ?? 1) > 0.002) {
        const every = L.every ?? 1;
        for (let k = Math.max(0, Math.ceil(L.from / every) * every); k <= Math.min(N - 1, L.to) && used < POOL; k += every) {
          const op0 = (L.op ?? 1) * (L.opOf ? L.opOf(k) : 1);
          if (op0 < 0.01) continue;
          const el = labels[used++];
          const hot = L.hot && L.hot.includes(k);
          text(el, k.toLocaleString("en-US"));
          el.style.background = hot ? (L.hotColor ?? P.coral) : C.plate;
          el.style.color = hot ? "#FFFFFF" : "#1C1917";
          const op = (L.op ?? 1) * (L.opOf ? L.opOf(k) : 1);
          pin(W, el, [lockerX(k), LH - 0.78, fz + 0.06], op, { refDist: L.refDist ?? 8, minPx: L.minPx ?? 40, scale: L.scale ?? 1 });
        }
      }
      for (; used < POOL; used++) labels[used].style.opacity = 0;
    },
  };
  // trees: simple deterministic placement relative to camera, recomputed per set()
  api.set = ((orig) => (t, s = {}) => {
    orig(t, s);
    const cxp = s.camX ?? 0, span = 64, k0 = Math.floor((cxp - span / 2) / span);
    trees.forEach((tr, i) => {
      // two tiles of trees so the courtyard never ends: tile k0 and k0+1
      const tile = i % 2 ? k0 + 1 : k0;
      tr.o.set({ x: tile * span + tr.u * span, z: tr.z, scale: 1.25, fade: s.treeFade ?? 1 });
    });
  })(api.set);
  return api;
}

/** A tape measure on the floor from the door to locker k: an amber ribbon with tick marks per locker width. */
export function tape(W, o = {}) {
  const P = W.P;
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.amber), emissive: new THREE.Color(P.amber), emissiveIntensity: 0.5, roughness: 0.4, transparent: true });
  const rib = new THREE.Mesh(new THREE.BoxGeometry(1, 0.025, 0.24), mat); rib.castShadow = false; W.scene.add(rib);
  const tickM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#5A3E10"), transparent: true });
  const NT = 40, ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.03, 0.24), tickM, NT); ticks.frustumCulled = false; W.scene.add(ticks);
  const M = new THREE.Matrix4();
  return {
    /** s: {x0, x1, z, fade} draws from x0 to x1 */
    set(s) {
      const f = s.fade ?? 1, x0 = s.x0 ?? -1.2, x1 = Math.max(x0 + 0.001, s.x1 ?? 0), z = s.z ?? 1.0;
      rib.visible = ticks.visible = f > 0.002;
      rib.scale.set(x1 - x0, 1, 1); rib.position.set((x0 + x1) / 2, 0.02, z); mat.opacity = f;
      tickM.opacity = f;
      for (let i = 0; i < NT; i++) { const x = (s.tick0 ?? x0) + i * LW; const on = x <= x1 + 1e-3 && x >= x0 - 1e-3; M.makeScale(on ? 1 : 0.0001, 1, 1); M.setPosition(x, 0.04, z); ticks.setMatrixAt(i, M); }
      ticks.instanceMatrix.needsUpdate = true;
    },
  };
}

/**
 * Memory as a street: identical plots with low fences and an address on each gate.
 * api.set(t, {from, to, op, data: {addr: label}, hot: [addr], hotColor})
 */
export function street(W, o = {}) {
  const P = W.P, n = o.n ?? 48, a0 = o.a0 ?? 996, PW = o.w ?? 1.2;
  const X = (a) => (a - a0) * PW;
  const ground = boxes(W, n, std(dark(W) ? "#4A6A50" : "#8FA97C", { r: 0.95, ...(dark(W) ? { e: "#3F5A45", ei: 0.25 } : {}) }));
  const edge = boxes(W, n, std(dark(W) ? "#3A3029" : "#8A6E4E", { r: 0.95 }));
  const post = boxes(W, n * 2, std(dark(W) ? "#8A7A68" : "#D9CFBD", { r: 0.8 }));
  const rail = boxes(W, n, std(dark(W) ? "#8A7A68" : "#D9CFBD", { r: 0.8 }), { shadow: false });
  const sign = boxes(W, n, std(dark(W) ? "#B8AE98" : "#D9D0BE", { r: 0.7, ...(dark(W) ? { e: "#B8AE98", ei: 0.35 } : {}) }), { shadow: false });
  for (let i = 0; i < n; i++) {
    const x = i * PW;
    edge.place(i, x, 0.03, 0, PW - 0.04, 0.06, 1.8);
    ground.place(i, x, 0.065, 0, PW - 0.16, 0.02, 1.66);
    post.place(i * 2, x - PW / 2 + 0.06, 0.32, 0.88, 0.07, 0.64, 0.07); post.place(i * 2 + 1, x + PW / 2 - 0.06, 0.32, 0.88, 0.07, 0.64, 0.07);
    rail.place(i, x, 0.5, 0.88, PW - 0.1, 0.05, 0.04);
    sign.place(i, x, 0.82, 0.9, 0.62, 0.3, 0.03);
  }
  [ground, edge, post, rail, sign].forEach((b) => b.done());
  // the data: small paper crates on some plots
  const crateM = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.amber), roughness: 0.6, emissive: new THREE.Color(P.amber), emissiveIntensity: 0.05 });
  const crates = [...Array(6)].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.5), crateM.clone()); m.castShadow = true; W.scene.add(m); return m; });
  // the beam: a vertical shaft of light that lands on one plot
  const beamM = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.coral), transparent: true, depthWrite: false, toneMapped: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 1, 24, 1, true), beamM); W.scene.add(beam);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(P.coral), transparent: true, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; W.scene.add(ring);
  const POOL = 16, labels = [...Array(POOL)].map(() => tag(W, "", { font: "mono", size: 44, weight: 700, color: P.ink, style: `background:${dark(W) ? "#E9DFC9" : "#FFFDF8"};padding:2px 12px;border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,.25);` }));
  return {
    X, PW, a0, n,
    /** s: {from, to, op, hot (addr), hotColor, refDist, crates: [{a, k}], beam: {a, k, top}} */
    set(t, s = {}) {
      let used = 0;
      for (let a = Math.max(a0, s.from ?? a0); a <= Math.min(a0 + n - 1, s.to ?? a0 + n - 1) && used < POOL; a++) {
        const op = (s.op ?? 1) * (s.opOf ? s.opOf(a) : 1);
        if (op < 0.01) continue;
        const el = labels[used++], hot = s.hot === a;
        text(el, String(a));
        el.style.color = hot ? (s.hotColor ?? P.coralInk) : "#1C1917";
        pin(W, el, [X(a), 0.83, 0.95], op, { refDist: s.refDist ?? 8, scale: hot ? 1.15 : 1 });
      }
      for (; used < POOL; used++) labels[used].style.opacity = 0;
      crates.forEach((m, i) => { const c = (s.crates ?? [])[i]; m.visible = !!c && c.k > 0.01; if (!m.visible) return; m.position.set(X(c.a), 0.29 + (1 - c.k) * 1.5, -0.2); m.scale.setScalar(Math.max(0.001, c.k)); m.material.emissiveIntensity = 0.05 + 0.6 * (c.glow ?? 0); });
      const b = s.beam;
      beam.visible = ring.visible = !!b && b.k > 0.01;
      if (b && b.k > 0.01) {
        const top = b.top ?? 7;
        beam.scale.set(1, top, 1); beam.position.set(X(b.a), top / 2, 0); beamM.opacity = (dark(W) ? 0.75 : 0.55) * b.k;
        ring.position.set(X(b.a), 0.09, 0); ring.scale.setScalar(1 + 0.3 * (1 - b.k)); ring.material.opacity = 0.9 * b.k;
      }
    },
  };
}

/**
 * The site's array picture: same-size boxes touching (no gaps), index under each box, address above.
 * Slots are drawn as boxes; values are separate tiles so they can slide between slots.
 * api.set(t, {n, slots fade, vals: [{v, x (slot, may be fractional), lift, tint, fade}], idxOp, addrOp, addrs, nameOp, hot (slot), hotColor})
 */
export function arrayRow(W, o = {}) {
  const P = W.P, MAX = o.max ?? 8, S = o.w ?? 1.0, cx = o.cx ?? 0, z = o.z ?? 0;
  const X = (i, n) => cx + (i - (n - 1) / 2) * S;
  const CREAM = dark(W) ? "#574B41" : "#D3C6AA", SLOT = dark(W) ? "#6B5B4A" : "#8E7B63";
  const slots = [...Array(MAX)].map(() => tile(W, null, { w: S * 0.99, h: 0.22, d: 1.0 }));
  const vals = [...Array(MAX)].map(() => tile(W, "", { w: S * 0.9, h: S * 0.9, d: 0.7, size: 72 }));
  const idx = [...Array(MAX)].map((_, i) => tag(W, String(i), { font: "mono", size: 44, weight: 600, color: P.ink3 }));
  const adr = [...Array(MAX)].map(() => tag(W, "", { font: "mono", size: 42, weight: 700, color: P.ink2, style: `background:${dark(W) ? "rgba(18,17,16,.85)" : "rgba(255,255,255,.92)"};padding:2px 12px;border-radius:10px;` }));
  const name = tag(W, o.name ?? "nums", { font: "mono", size: 48, weight: 700, color: P.ink2 });
  const idxHead = tag(W, "index", { size: 40, weight: 600, color: P.ink3 });
  return {
    X, S,
    set(t, s = {}) {
      const n = s.n ?? 5, fade = s.fade ?? 1, rd = s.refDist ?? 9;
      slots.forEach((sl, i) => {
        const on = i < n ? fade * (s.slotFade?.[i] ?? 1) : 0;
        const hot = s.hot === i;
        sl.set({ x: X(i, n), z, y: 0, fade: on, tint: hot ? (s.hotColor ?? P.coral) : (s.slotTint?.[i] ?? SLOT), tintK: hot ? 0.9 : 1 });
        pin(W, idx[i], [X(i, n), 0.02, z + 0.72], on * (s.idxOp ?? 1), { refDist: rd });
        idx[i].style.color = hot ? P.coralInk : P.ink3;
        if (s.addrs) text(adr[i], String(s.addrs[i] ?? ""));
        adr[i].style.color = s.addrHot === i ? P.coralInk : P.ink2;
        pin(W, adr[i], [X(i, n), 1.62 + (s.addrLift ?? 0), z - 0.1], on * (s.addrOp ?? 0) * (s.addrOf ? s.addrOf(i) : 1), { refDist: rd, scale: s.addrHot === i ? 1.12 : 1 });
      });
      vals.forEach((v, i) => {
        const d = s.vals?.[i];
        if (!d) { v.set({ fade: 0, labelOp: 0 }); return; }
        v.set({ x: X(d.x, n), z: z + (d.dz ?? 0), y: 0.22 + (d.lift ?? 0), fade: fade * (d.fade ?? 1), text: String(d.v), tint: d.tint ?? CREAM, tintK: d.tint ? (d.tintK ?? 0.45) : 1, color: d.color ?? P.ink, refDist: rd, scale: d.scale ?? 1, edge: d.edge });
      });
      pin(W, name, [X(0, n) - 0.95, 0.65, z], fade * (s.nameOp ?? 0), { refDist: rd, ax: -100 });
      pin(W, idxHead, [X(0, n) - 0.95, 0.02, z + 0.72], fade * (s.idxHeadOp ?? 0), { refDist: rd, ax: -100 });
    },
  };
}

/** A docked HUD card with consistent style. html set each frame via text(). */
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

/** Keep the sky dome, the distant hills and the ground under the camera, so a flight to locker 7,342 stays inside the world. */
export function follow(W) {
  const dome = W.scene.children.find((m) => m.isMesh && m.geometry?.parameters?.radius === 150);
  const hills = W.scene.children.find((g) => g.isGroup && g.children.length === 27 && g.children[0].geometry?.type === "ConeGeometry");
  const shade = W.scene.children.find((m) => m.isMesh && m.material?.type === "ShadowMaterial");
  const tex = W.floor.material.map;
  return (x) => {
    const sx = Math.round(x / 4) * 4; // whole grid cells, so the ground texture never swims
    if (dome) dome.position.x = x;
    if (hills) hills.position.x = Math.round(x / 15) * 15;
    W.floor.position.x = sx; if (shade) shade.position.x = sx;
    if (tex) tex.offset.x = (sx / 6) % 1;
  };
}
