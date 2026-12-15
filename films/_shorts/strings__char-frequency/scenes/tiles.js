// tiles.js: the Strings film's own props (the village hall's letter tiles). Pure in t; built on the kit (lib.js, cine.js).
//   letterRow(W, cells, o) → a wooden shelf of big standing letter tiles with index digits.
//   hand(W, color, name)   → a floating mitten hand that points down at a tile (Tara's teal = left, Arjun's indigo = right).
//   thread(W, color)       → an arc of light between two tiles (bloom-able).
//   noticeBoard(W), bunting(W, ...), tray(W), lanterns on the bunting.
import { THREE, clamp, lerp, tag, pin, pill, text } from "./lib.js";

export const isDark = (W) => W.P.ink === "#F5F5F4";
const _ca = new THREE.Color(), _cb = new THREE.Color();
/** Mix two colours (k 0..1) → '#rrggbb'. */
export const mix = (a, b, k) => "#" + _ca.set(a).lerp(_cb.set(b), clamp(k)).getHexString();
/** Tile palette: ivory wooden tiles in light, warm charcoal tiles in dark. */
export const TC = (W) => isDark(W)
  ? { face: "#CDBE9F", ink: "#1C1917", wood: "#6A5040", woodTop: "#7E6250", ghostInk: "#57534E", rim: "#8C6E55" }
  : { face: "#F3E7CE", ink: "#1C1917", wood: "#8A6446", woodTop: "#A57B57", ghostInk: "#6B6560", rim: "#6E4E35" };

/** One letter tile, standing up, face to the camera. */
export function letterTile(W, ch, o = {}) {
  const C = TC(W), P = W.P;
  const g = new THREE.Group(); W.scene.add(g);
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(C.face), roughness: 0.62, metalness: 0, transparent: true });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat); body.castShadow = true; body.receiveShadow = true; g.add(body);
  const bevelMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(C.rim), roughness: 0.7, transparent: true });
  const rim = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), bevelMat); g.add(rim);
  const glowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.coral), transparent: true, opacity: 0, depthWrite: false });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMat); g.add(glow);
  const w = o.w ?? 1.22, h = o.h ?? 1.35, d = o.d ?? 0.34;
  const shown = ch === " " ? "␣" : ch;
  const el = tag(W, shown, { font: o.font ?? "sans", size: o.size ?? 128, weight: 700, color: C.ink, style: "letter-spacing:0" });
  const base = new THREE.Color(C.face), tmp = new THREE.Color();
  return {
    g, el, w, h, d, ch,
    /** s: {x, y (bottom), z, fade, ghost (0..1), tint, tintK, ring (role colour glow behind), ringK, lift, rz, scale, labelOp, text, color} */
    set(s = {}) {
      const fade = s.fade ?? 1, ghost = clamp(s.ghost ?? 0), sc = s.scale ?? 1;
      const op = fade * lerp(1, 0.2, ghost);
      g.position.set(s.x ?? 0, (s.y ?? 0) + (h * sc) / 2 + (s.lift ?? 0), s.z ?? 0);
      g.rotation.set(s.rx ?? 0, s.ry ?? 0, s.rz ?? 0); g.scale.setScalar(sc);
      // the rim stands 5 mm proud of the body below and at the sides: when its underside shared the body's plane, tiles seen
      // from below (the stacked rows in "Three traps") z-fought along their bottoms, flickering every frame
      body.scale.set(w, h, d); rim.scale.set(w + 0.01, h * 0.06 + 0.005, d * 1.02); rim.position.set(0, -h / 2 + h * 0.03 - 0.0025, 0);
      tmp.copy(base).lerp(new THREE.Color(s.tint ?? C.face), clamp(s.tintK ?? 0)); mat.color.copy(tmp);
      mat.opacity = op; bevelMat.opacity = op; mat.depthWrite = op > 0.6;
      g.visible = op > 0.004; body.castShadow = op > 0.5;
      // a soft coloured halo behind the tile (the compare focus, a match, a mismatch)
      const rk = clamp(s.ringK ?? 0) * fade;
      glow.visible = rk > 0.01; glowMat.opacity = (isDark(W) ? 0.36 : 0.55) * rk; if (s.ring) glowMat.color.set(s.ring);
      glow.scale.set(w * 1.28, h * 1.22, 1); glow.position.set(0, 0, -d / 2 - 0.02);
      if (s.text !== undefined) text(el, s.text);
      el.style.color = s.color ?? (ghost > 0.5 ? C.ghostInk : C.ink);
      pin(W, el, [g.position.x, g.position.y + 0.02 * sc, g.position.z + (d / 2) * sc + 0.02], fade * (s.labelOp ?? 1) * lerp(1, 0.4, ghost), { refDist: s.refDist ?? 15, scale: sc });
    },
  };
}

/**
 * A wooden shelf with a row of letter tiles. row.X(i) is tile i's x. row.set(t, {fade, ghost[], tint[], ring[], idxOp, ...})
 * o: {gap, cx, y (shelf top), z, size, w, h, shelf:false to hide the shelf, idx:false to hide index digits}
 */
export function letterRow(W, cells, o = {}) {
  const C = TC(W), P = W.P, n = cells.length, gap = o.gap ?? 1.38, cx = o.cx ?? 0, top = o.y ?? 0.62, z = o.z ?? 0;
  const X = (i) => cx + (i - (n - 1) / 2) * gap;
  const tiles = cells.map((c) => letterTile(W, c === "␣" ? " " : c, { size: o.size, w: o.w, h: o.h }));
  const woodMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(C.wood), roughness: 0.85, transparent: true });
  const topMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(C.woodTop), roughness: 0.75, transparent: true });
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), woodMat), board = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), topMat);
  const legs = [0, 1, 2, 3].map(() => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), woodMat));
  [shelf, board, ...legs].forEach((m) => { m.castShadow = true; m.receiveShadow = true; W.scene.add(m); });
  const idx = cells.map((_, i) => tag(W, String(i), { font: "mono", size: o.idxSize ?? 60, weight: 700, color: isDark(W) ? "#F3E7CE" : "#FFF8EA" }));
  // at night the shelf has its own warm lantern light, so the tiles stay the brightest thing on screen
  let lamp = null;
  if (isDark(W) && o.lamp !== false) {
    lamp = new THREE.SpotLight(new THREE.Color("#FFD9A6"), 60, 0, 0.75, 0.6, 1.4);
    lamp.position.set(cx, top + 7, z + 6); lamp.target.position.set(cx, top + 0.6, z); W.scene.add(lamp, lamp.target);
  }
  const len = (n - 1) * gap + (o.w ?? 1.22) + 0.9;
  return {
    X, n, tiles, gap, top, z, cx,
    set(t, s = {}) {
      const fade = s.fade ?? 1, sh = (o.shelf === false ? 0 : 1) * fade * (s.shelfFade ?? 1);
      if (lamp) lamp.intensity = 60 * fade;
      shelf.visible = board.visible = sh > 0.004; legs.forEach((m) => (m.visible = sh > 0.004));
      woodMat.opacity = topMat.opacity = sh;
      shelf.scale.set(len, 0.34, 1.0); shelf.position.set(cx, top - 0.22, z);
      board.scale.set(len + 0.12, 0.08, 1.12); board.position.set(cx, top - 0.03, z);
      legs.forEach((m, k) => { m.scale.set(0.16, top - 0.36, 0.16); m.position.set(cx + (k < 2 ? -1 : 1) * (len / 2 - 0.35), (top - 0.36) / 2, z + (k % 2 ? 0.36 : -0.36)); });
      tiles.forEach((tl, i) => {
        const pick = (a, d) => (Array.isArray(a) ? a[i] : a ?? d);
        tl.set({
          x: X(i) + pick(s.dx, 0), y: top + pick(s.dy, 0), z: z + pick(s.dz, 0), fade: fade * pick(s.tileFade, 1), ghost: pick(s.ghost, 0),
          tint: pick(s.tint, undefined), tintK: pick(s.tintK, 0), ring: pick(s.ring, undefined), ringK: pick(s.ringK, 0),
          lift: pick(s.lift, 0), rz: pick(s.rz, 0), scale: pick(s.scale, 1), refDist: s.refDist ?? o.refDist ?? 15, labelOp: pick(s.labelOp, 1),
          text: pick(s.text, undefined), color: pick(s.color, undefined),
        });
        // index digit on the shelf's front edge, under its tile
        pin(W, idx[i], [X(i), top - 0.22, z + 0.52], fade * pick(s.idxOp, 0), { refDist: s.refDist ?? o.refDist ?? 15 });
      });
    },
  };
}

/** A floating mitten hand pointing down at a tile, with its pointer name on a pill. h.set(t, {x, y (fingertip), z, fade, tap}) */
export function hand(W, color, name, o = {}) {
  const col = new THREE.Color(color), g = new THREE.Group(); W.scene.add(g);
  const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.45, emissive: col, emissiveIntensity: 0.22, transparent: true });
  const cuffMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.cuff ?? W.P.amber), roughness: 0.5, transparent: true });
  const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), mat); palm.scale.set(0.3, 0.27, 0.2); palm.position.y = 0.62;
  const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.34, 6, 14), mat); finger.position.set(0.02, 0.27, 0.02);
  const knuckles = [-1, 1, 2].map((k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), mat); m.position.set(0.1 * k - 0.02, 0.44, 0.08); return m; });
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.16, 6, 12), mat); thumb.position.set(-0.26, 0.56, 0.04); thumb.rotation.z = -0.9;
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.14, 24), cuffMat); cuff.position.y = 0.9;
  [palm, finger, ...knuckles, thumb, cuff].forEach((m) => { m.castShadow = true; g.add(m); });
  const el = pill(W, name, { font: "mono", size: o.size ?? 46, weight: 700, color });
  return {
    g,
    set(t, s = {}) {
      const fade = s.fade ?? 1, tap = s.tap ?? 0, bob = Math.sin(t * 2.2 + (o.phase ?? 0)) * 0.05;
      const sc = s.scale ?? 1.25;
      g.position.set(s.x ?? 0, (s.y ?? 2.2) + bob - tap * 0.22, s.z ?? 0.25); g.scale.setScalar(sc);
      g.rotation.set(0.12, 0, (o.tilt ?? 0) * 1);
      g.visible = fade > 0.004; mat.opacity = cuffMat.opacity = fade;
      pin(W, el, [s.x ?? 0, (s.y ?? 2.2) + bob + 1.42 * sc, s.z ?? 0.25], fade * (s.labelOp ?? 1), { refDist: s.refDist ?? 15 });
    },
  };
}

/** An arc of light from (x0, y, z) to (x1, y, z), drawn on with k (0..1). Bright enough to bloom. */
export function thread(W, color, o = {}) {
  // Light theme: a bright core inside a deep sheath, so the arc reads against the mid-tone morning in grayscale too.
  // Dark theme: a glowing core with a soft halo.
  const col = new THREE.Color(color), seg = 120, dark = isDark(W), r0 = o.r ?? 0.045;
  const mk = (r, c, order) => {
    const mat = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 1, depthWrite: false, toneMapped: false, fog: false });
    const m = new THREE.Mesh(new THREE.BufferGeometry(), mat); m.renderOrder = order; W.scene.add(m); return { m, mat, r };
  };
  const core = dark ? mk(r0, col.clone().multiplyScalar(o.bright ?? 1.7), 3) : mk(r0 * 1.25, col.clone().lerp(new THREE.Color("#FFFFFF"), 0.45).multiplyScalar(1.15), 3);
  const halo = dark ? mk(r0 * 3.2, col.clone(), 2) : mk(r0 * 2.3, col.clone().multiplyScalar(0.28), 2);
  const haloOp = dark ? 0.22 : 0.95;
  let key = "";
  return {
    set(s) {
      const k = clamp(s.k ?? 0), fade = s.fade ?? 1, x0 = s.x0, x1 = s.x1, y = s.y ?? 2, z = s.z ?? 0, hgt = s.h ?? 1;
      const kk = `${x0}|${x1}|${y}|${z}|${hgt}`;
      if (kk !== key) {
        key = kk;
        const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(new THREE.Vector3(lerp(x0, x1, u), y + hgt * Math.sin(Math.PI * u), z)); }
        const curve = new THREE.CatmullRomCurve3(pts);
        [core, halo].forEach((p) => { p.m.geometry.dispose(); p.m.geometry = new THREE.TubeGeometry(curve, seg, p.r, 10, false); });
      }
      const n = Math.floor(k * seg) * 10 * 6;
      [core, halo].forEach((p) => { p.m.geometry.setDrawRange(0, n); p.m.visible = n > 0 && fade > 0.004; });
      core.mat.opacity = fade; halo.mat.opacity = haloOp * fade * (dark ? (s.pulse ?? 1) : 1);
    },
  };
}

/** Bunting: a string of triangle flags between two points that sways in the breeze; lanterns hang between flags. */
export function bunting(W, a, b, o = {}) {
  const P = W.P, n = o.n ?? 14, sag = o.sag ?? 0.7;
  const cols = [P.coral, P.amber, P.teal, P.indigo, isDark(W) ? "#D9CBB0" : "#F4EEE3"];
  const cord = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: new THREE.Color("#5A4434"), roughness: 0.9 }));
  W.scene.add(cord);
  const tri = new THREE.BufferGeometry(); tri.setAttribute("position", new THREE.Float32BufferAttribute([-0.22, 0, 0, 0.22, 0, 0, 0, -0.5, 0], 3)); tri.computeVertexNormals();
  const flags = [...Array(n)].map((_, i) => { const m = new THREE.Mesh(tri, new THREE.MeshStandardMaterial({ color: new THREE.Color(cols[i % cols.length]), roughness: 0.8, side: THREE.DoubleSide })); m.castShadow = true; W.scene.add(m); return m; });
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFC36B"), toneMapped: false, transparent: true });
  const lamps = [...Array(n - 1)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), lampMat); W.scene.add(m); return m; });
  const at = (u, t) => {
    const sway = Math.sin(t * 1.3 + u * 3) * 0.08 * (o.wind ?? 1);
    return new THREE.Vector3(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * Math.sin(Math.PI * u), lerp(a[2], b[2], u) + sway);
  };
  return {
    set(t, s = {}) {
      const vis = (s.fade ?? 1) > 0.01;
      const pts = []; for (let i = 0; i <= 30; i++) pts.push(at(i / 30, t));
      cord.geometry.dispose(); cord.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.018, 5); cord.visible = vis;
      flags.forEach((f, i) => { const u = (i + 0.5) / n, p = at(u, t); f.position.copy(p); f.rotation.set(Math.sin(t * 2.1 + i) * 0.35 * (o.wind ?? 1), 0, Math.sin(t * 1.7 + i * 0.7) * 0.06); f.visible = vis; });
      const lk = clamp(s.lamps ?? (isDark(W) ? 1 : 0));
      lamps.forEach((l, i) => { const p = at((i + 1) / n, t); l.position.set(p.x, p.y - 0.12, p.z); l.visible = vis && lk > 0.01; });
      lampMat.opacity = lk; lampMat.color.setRGB(1.0 * (0.6 + 1.2 * lk), 0.76 * (0.6 + 1.2 * lk), 0.42 * (0.6 + 1.2 * lk));
    },
  };
}

/** The village notice board: two posts, a wooden board and a little roof. nb.set({x, z, fade}); nb.face(x, y) gives board points. */
export function noticeBoard(W, o = {}) {
  const C = TC(W), g = new THREE.Group(); W.scene.add(g);
  const wood = new THREE.MeshStandardMaterial({ color: new THREE.Color(C.wood), roughness: 0.85 });
  const cork = new THREE.MeshStandardMaterial({ color: new THREE.Color(isDark(W) ? "#5B4A3A" : "#B8946A"), roughness: 0.95 });
  const roofM = new THREE.MeshStandardMaterial({ color: new THREE.Color(W.P.coral), roughness: 0.8, flatShading: true });
  const W0 = o.w ?? 9, H0 = o.h ?? 4.6, base = o.base ?? 1.0;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W0, H0, 0.2), cork); board.position.y = base + H0 / 2;
  const frameT = new THREE.Mesh(new THREE.BoxGeometry(W0 + 0.4, 0.22, 0.34), wood); frameT.position.y = base + H0 + 0.1;
  const frameB = frameT.clone(); frameB.position.y = base - 0.1;
  const posts = [-1, 1].map((k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.32, base + H0 + 1.2, 0.32), wood); m.position.set(k * (W0 / 2 + 0.2), (base + H0 + 1.2) / 2, -0.05); return m; });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(W0 + 1.6, 0.18, 1.3), roofM); roof.position.set(0, base + H0 + 1.25, 0.15); roof.rotation.x = 0.28;
  [board, frameT, frameB, ...posts, roof].forEach((m) => { m.castShadow = true; m.receiveShadow = true; g.add(m); });
  return { g, W0, H0, base, set(s = {}) { g.position.set(s.x ?? 0, 0, s.z ?? 0); g.visible = (s.fade ?? 1) > 0.01; } };
}

/** A wooden tray (collect tiles here, then glue the finished row once). tr.set({x, y, z, w, fade}) */
export function tray(W) {
  const C = TC(W), mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(C.woodTop), roughness: 0.8, transparent: true });
  const rimM = new THREE.MeshStandardMaterial({ color: new THREE.Color(C.wood), roughness: 0.8, transparent: true });
  const base = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat);
  const rims = [0, 1, 2, 3].map(() => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), rimM));
  [base, ...rims].forEach((m) => { m.castShadow = true; m.receiveShadow = true; W.scene.add(m); });
  return {
    set(s) {
      const f = s.fade ?? 1, w = s.w ?? 6, d = s.d ?? 1.8, x = s.x ?? 0, y = s.y ?? 0, z = s.z ?? 0;
      [base, ...rims].forEach((m) => (m.visible = f > 0.004)); mat.opacity = rimM.opacity = f;
      base.scale.set(w, 0.08, d); base.position.set(x, y + 0.04, z);
      rims[0].scale.set(w, 0.22, 0.1); rims[0].position.set(x, y + 0.11, z - d / 2);
      rims[1].scale.set(w, 0.22, 0.1); rims[1].position.set(x, y + 0.11, z + d / 2);
      rims[2].scale.set(0.1, 0.22, d); rims[2].position.set(x - w / 2, y + 0.11, z);
      rims[3].scale.set(0.1, 0.22, d); rims[3].position.set(x + w / 2, y + 0.11, z);
    },
  };
}

/** A HUD card in the film's style: caption + big content. Returns html for text(). */
export function hudHtml(W, cap, body, o = {}) {
  const P = W.P;
  return `<div style="text-align:center;background:${P.raised};border:3px solid ${o.edge ?? P.rule};border-radius:20px;padding:${o.pad ?? "16px 40px"};box-shadow:0 18px 50px rgba(0,0,0,.22)">${cap ? `<div style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">${cap}</div>` : ""}<div style="font-size:${o.size ?? 56}px;font-weight:${o.weight ?? 650};color:${o.color ?? P.ink};margin-top:${cap ? 4 : 0}px;white-space:nowrap">${body}</div></div>`;
}

/** The site's ▲ pointer marker, lying on the floor in front of a cell and pointing at it, with its name under it. */
export function marker(W, name, color, o = {}) {
  const col = new THREE.Color(color);
  const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, emissive: col, emissiveIntensity: 0.2, transparent: true });
  const tri = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.7, 3), mat); tri.castShadow = true; W.scene.add(tri);
  const el = tag(W, name, { font: "mono", size: o.size ?? 56, weight: 700, color });
  return {
    set(s) {
      const f = s.fade ?? 1, x = s.x ?? 0, z = s.z ?? 1.3, y = s.y ?? 0.1;
      tri.position.set(x, y, z); tri.rotation.set(-Math.PI / 2, 0, Math.PI); tri.scale.set(1, 1, 0.35);
      tri.visible = f > 0.004; mat.opacity = f;
      pin(W, el, [x, y, z + 0.85], f, { refDist: s.refDist ?? 15 });
    },
  };
}

/** Night ground (dark theme only): a warm mid-dark brown floor with a lantern-lit pool in the middle and a faint grid,
 *  laid just above the kit's paper floor so the bottom of the frame never reads as a black band. */
export function ground(W, o = {}) {
  if (!isDark(W)) return null;
  const N = 1024, cv = document.createElement("canvas"); cv.width = cv.height = N;
  const g = cv.getContext("2d");
  const rg = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
  rg.addColorStop(0, "#7A5D48"); rg.addColorStop(0.35, "#634A39"); rg.addColorStop(1, "#46352A");
  g.fillStyle = rg; g.fillRect(0, 0, N, N);
  g.strokeStyle = "rgba(255,226,180,0.07)"; g.lineWidth = 2;
  for (let i = 0; i <= N; i += N / 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, N); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(N, i); g.stroke(); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const size = o.size ?? 90;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: tex, fog: true }));
  m.rotation.x = -Math.PI / 2; m.position.set(o.cx ?? 0, (W.floorY ?? 0) - 0.001, o.cz ?? 0); W.scene.add(m);
  return m;
}
