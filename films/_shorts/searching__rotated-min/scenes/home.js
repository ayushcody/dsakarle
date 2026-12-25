// home.js (Searching film only): Grandma's courtyard and the house of books, all pure in t.
//  phone        Arjun's tall paper phone: an alphabetical contact list that jumps to a letter (canvas screen)
//  drawer       Grandma's wooden drawer of shuffled paper slips, one slip lifting to be read
//  bookPile     books heaped on the floor;  bookShelf  books upright in title order;  catBox  the catalogue box
//  satchel      Tara's bag, which the tool cards drop into (as in the series)
//  arrRow       the Stage's array: tiles, index plates, lo/hi/mid markers, the amber "in order" frame, a ring layout
//  statCard / mono / chip   docked HUD cards in the site's look
import { THREE, E, clamp, lerp, ramp, rng, tag, pin, pill, text, tile, frame as kframe, pointer } from "./lib.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const dark = (W) => W.P.ink === "#F5F5F4";
export const WOOD = (W) => (dark(W) ? "#6A4E3A" : "#A57A57");
export const WOOD2 = (W) => (dark(W) ? "#4A3528" : "#7E5A3F");
const SPINES_L = ["#B5543A", "#2F7D6D", "#4C55B8", "#D99B26", "#7A4E8C", "#3E6E9E", "#9C3F4F", "#5E8C4A", "#C8794A", "#2E5E5A"];
const SPINES_D = ["#C46A4E", "#3E9A88", "#6F78D8", "#E0AE45", "#9468A8", "#5688BC", "#B85A6A", "#78A862", "#D88E60", "#4A807C"];
export const spines = (W) => (dark(W) ? SPINES_D : SPINES_L);

/** Contact names for the phone, in alphabetical order (made up; Priya is the one Tara wants). */
export const CONTACTS = ["Aarav", "Anika", "Bhavna", "Chetan", "Deepa", "Farhan", "Gauri", "Harsh", "Ishaan", "Jaya", "Kabir", "Leela",
  "Manav", "Meera", "Neel", "Nisha", "Omkar", "Pallavi", "Pranav", "Priya", "Rahul", "Riya", "Sameer", "Sneha", "Tanvi", "Uday", "Varun", "Yash", "Zoya"];
/** Names Tara reads off the slips (shuffled, none is Priya). */
export const SLIPS = ["Omkar", "Leela", "Uday", "Sneha", "Kabir", "Deepa", "Varun", "Anika", "Harsh", "Zoya", "Chetan", "Meera", "Rahul", "Gauri", "Neel", "Tanvi"];

// ---------------------------------------------------------------- the phone
/** p.set({x, y, z, ry, s, fade, scroll (row index at the top), hi (name highlighted), hiK, letter, glow}) */
export function phone(W, o = {}) {
  const P = W.P, g = new THREE.Group(); W.scene.add(g);
  const SW = 2.3, SH = 4.3;
  const body = new THREE.Mesh(new RoundedBoxGeometry(SW + 0.24, SH + 0.5, 0.26, 4, 0.16), new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#2A2724" : "#33302C"), roughness: 0.35, metalness: 0.2, transparent: true }));
  body.castShadow = true; g.add(body);
  const cv = document.createElement("canvas"); cv.width = 460; cv.height = 860;
  const cx = cv.getContext("2d");
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  scr.position.set(0, 0, 0.135); g.add(scr);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 1.0), new THREE.MeshStandardMaterial({ color: new THREE.Color(WOOD2(W)), roughness: 0.8, transparent: true }));
  stand.castShadow = true; W.scene.add(stand);
  const ROW = 66, TOP = 92, n = CONTACTS.length;
  let last = "";
  function draw(scroll, hi, hiK, letter) {
    const key = `${scroll.toFixed(2)}|${hi}|${hiK.toFixed(2)}|${letter}`; if (key === last) return; last = key;
    const bg = dark(W) ? "#1E1C1A" : "#F7F4EE", ink = dark(W) ? "#F2EFEA" : "#1C1917", ink3 = dark(W) ? "#A8A29E" : "#6B6560";
    cx.fillStyle = bg; cx.fillRect(0, 0, 460, 860);
    cx.save(); cx.beginPath(); cx.rect(0, TOP, 460, 860 - TOP); cx.clip();
    let lastL = "";
    for (let i = 0; i < n; i++) {
      const y = TOP + (i - scroll) * ROW + 40;
      if (y < TOP - ROW || y > 900) { lastL = CONTACTS[i][0]; continue; }
      const L = CONTACTS[i][0];
      if (i === hi && hiK > 0) { cx.fillStyle = `rgba(30,123,108,${0.22 * hiK})`; cx.fillRect(0, y - 44, 420, ROW); }
      cx.fillStyle = L !== lastL ? P.coral : "rgba(0,0,0,0)"; cx.font = "700 30px Inter, sans-serif"; cx.fillText(L !== lastL ? L : "", 22, y);
      cx.fillStyle = i === hi && hiK > 0.5 ? (dark(W) ? "#5FD0BC" : "#16695C") : ink; cx.font = `${i === hi && hiK > 0.5 ? 700 : 500} 38px Inter, sans-serif`; cx.fillText(CONTACTS[i], 74, y);
      cx.fillStyle = dark(W) ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.07)"; cx.fillRect(74, y + 18, 330, 2);
      lastL = L;
    }
    cx.restore();
    // header and the A–Z scroller
    cx.fillStyle = ink; cx.font = "700 44px Inter, sans-serif"; cx.fillText("Contacts", 22, 64);
    const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (let k = 0; k < 26; k++) {
      const y = TOP + 22 + k * 28.5, on = AZ[k] === letter;
      if (on) { cx.fillStyle = P.coral; cx.beginPath(); cx.arc(437, y - 8, 15, 0, Math.PI * 2); cx.fill(); }
      cx.fillStyle = on ? "#FFFFFF" : ink3; cx.font = `${on ? 800 : 600} 20px Inter, sans-serif`; cx.textAlign = "center"; cx.fillText(AZ[k], 437, y); cx.textAlign = "left";
    }
    tex.needsUpdate = true;
  }
  return {
    group: g, SW, SH,
    /** world point of contact row i's name (for pinning a pill on it) */
    rowAt(i, scroll, xl = -0.2) { const y = SH / 2 - (TOP + (i - scroll) * ROW + 28) / 860 * SH; return g.localToWorld(new THREE.Vector3(xl, y, 0.2)).toArray(); },
    set(s = {}) {
      const f = s.fade ?? 1, sc = s.s ?? 1; g.visible = stand.visible = f > 0.01;
      g.position.set(s.x ?? 0, (s.y ?? 0) + (SH / 2 + 0.35) * sc, s.z ?? 0); g.rotation.set(-0.06, s.ry ?? 0, 0); g.scale.setScalar(sc); g.updateMatrixWorld(true);
      stand.position.set(s.x ?? 0, 0.06, (s.z ?? 0) - 0.1); stand.rotation.y = s.ry ?? 0;
      body.material.opacity = stand.material.opacity = f; scr.material.opacity = f;
      draw(s.scroll ?? 0, s.hi ?? -1, s.hiK ?? 0, s.letter ?? "");
    },
  };
}

// ---------------------------------------------------------------- the drawer of slips
/** d.set(t, {x, z, fade, s, read (slip lifted 0..1), slipName}) ; d.top() world point above the slips */
export function drawer(W, o = {}) {
  const g = new THREE.Group(); W.scene.add(g);
  const wood = new THREE.MeshStandardMaterial({ color: new THREE.Color(WOOD(W)), roughness: 0.8, transparent: true });
  const DW = 3.0, DD = 2.0, DH = 0.7;
  const parts = [
    [DW, 0.1, DD, 0, 0.05, 0], [0.12, DH, DD, -DW / 2, DH / 2, 0], [0.12, DH, DD, DW / 2, DH / 2, 0],
    [DW, DH, 0.12, 0, DH / 2, -DD / 2], [DW + 0.1, DH + 0.06, 0.14, 0, DH / 2, DD / 2],
  ].map(([w, h, d, x, y, z]) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.03), wood); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; });
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), new THREE.MeshStandardMaterial({ color: new THREE.Color(W.P.amber), metalness: 0.6, roughness: 0.3, transparent: true }));
  knob.position.set(0, DH / 2, DD / 2 + 0.1); g.add(knob);
  // a heap of slips: instanced thin paper cards, seeded
  const N = o.n ?? 160, r = rng(o.seed ?? 4);
  const paper = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#D9D0C0" : "#CFC5B3"), roughness: 0.9 });
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.62, 0.012, 0.36), paper, N); im.castShadow = true; im.receiveShadow = true; g.add(im);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Eu = new THREE.Euler(), S = new THREE.Vector3(1, 1, 1), Pv = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    Eu.set((r() - 0.5) * 0.3, r() * Math.PI * 2, (r() - 0.5) * 0.3); Q.setFromEuler(Eu);
    Pv.set((r() - 0.5) * (DW - 0.7), 0.12 + (i / N) * 0.5 + r() * 0.05, (r() - 0.5) * (DD - 0.5)); M.compose(Pv, Q, S); im.setMatrixAt(i, M);
  }
  // the slip being read
  const slip = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.52, 0.015), new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#EDE3D0" : "#D2C8B6"), roughness: 0.9, transparent: true }));
  slip.castShadow = true; g.add(slip);
  const name = tag(W, "", { font: "hand", size: 64, weight: 500, color: W.P.ink, style: `background:${dark(W) ? "rgba(237,227,208,.96)" : "rgba(250,245,234,.97)"};color:#2B2520;padding:0 22px;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.18)` });
  const v = new THREE.Vector3();
  const mats = [wood, knob.material, slip.material];
  return {
    group: g,
    top: () => g.localToWorld(v.set(0, 1.0, 0)).toArray(),
    set(t, s = {}) {
      const f = s.fade ?? 1; g.visible = f > 0.01; mats.forEach((m) => (m.opacity = f));
      g.position.set(s.x ?? 0, 0, s.z ?? 0); g.rotation.y = s.ry ?? 0; g.scale.setScalar(s.s ?? 1); g.updateMatrixWorld(true);
      const k = clamp(s.read ?? 0);
      slip.visible = k > 0.01 && f > 0.01;
      slip.position.set(0.2, lerp(0.7, 1.45, k), lerp(0, 0.7, k)); slip.rotation.set(lerp(-1.4, -0.15, k), 0, lerp(0.4, 0.05, k));
      if (s.slipName !== undefined) text(name, s.slipName);
      pin(W, name, g.localToWorld(v.set(0.2, lerp(0.7, 1.45, k), lerp(0, 0.75, k))).toArray(), f * clamp((k - 0.5) * 3), { refDist: s.refDist ?? 7 });
    },
  };
}

// ---------------------------------------------------------------- books
function bookMesh(W, col, w = 0.18, h = 0.9, d = 0.62) {
  const pages = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#CFC6B6" : "#EFE7D8"), roughness: 0.9, transparent: true });
  const cover = new THREE.MeshStandardMaterial({ color: new THREE.Color(col), roughness: 0.65, transparent: true });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [cover, cover, pages, pages, cover, cover]);
  m.castShadow = true; m.receiveShadow = true; m.userData.mats = [pages, cover];
  return m;
}
/** A heap of books on the floor. bp.set({x, z, fade, hi (index lifted), hiK}) */
export function bookPile(W, o = {}) {
  const g = new THREE.Group(); W.scene.add(g);
  const r = rng(o.seed ?? 12), cols = spines(W), n = o.n ?? 26;
  const books = [...Array(n)].map((_, i) => {
    const m = bookMesh(W, cols[Math.floor(r() * cols.length)], 0.62, 0.14 + r() * 0.06, 0.9);
    const ring = Math.floor(i / 9), a = r() * Math.PI * 2, rad = (1 - ring * 0.32) * (0.3 + r() * 0.9);
    m.position.set(Math.cos(a) * rad, 0.08 + ring * 0.17 + r() * 0.12, Math.sin(a) * rad * 0.8); m.rotation.set((r() - 0.5) * 0.25, r() * Math.PI, (r() - 0.5) * 0.25);
    m.userData.base = m.position.clone(); g.add(m); return m;
  });
  return {
    group: g, books,
    set(s = {}) {
      const f = s.fade ?? 1; g.visible = f > 0.01; g.position.set(s.x ?? 0, 0, s.z ?? 0); g.updateMatrixWorld(true);
      books.forEach((m, i) => { m.userData.mats.forEach((q) => (q.opacity = f)); const k = i === s.hi ? clamp(s.hiK ?? 0) : 0; m.position.copy(m.userData.base); m.position.y += 0.5 * k; });
    },
  };
}
/** Books upright on a shelf in title order. bs.set({x, z, fade, dimL, dimR (0..1 grey out a half), open (middle pulled out)}) */
export function bookShelf(W, o = {}) {
  const g = new THREE.Group(); W.scene.add(g);
  const n = o.n ?? 15, r = rng(o.seed ?? 3), cols = spines(W);
  const wood = new THREE.MeshStandardMaterial({ color: new THREE.Color(WOOD(W)), roughness: 0.8, transparent: true });
  const L = n * 0.2 + 0.4;
  const board = new THREE.Mesh(new RoundedBoxGeometry(L, 0.1, 0.8, 2, 0.03), wood); board.position.y = 0.6; board.castShadow = board.receiveShadow = true; g.add(board);
  const legs = [-1, 1].map((sx) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.6, 0.7), wood); m.position.set(sx * (L / 2 - 0.08), 0.3, 0); m.castShadow = true; g.add(m); return m; });
  const ends = [-1, 1].map((sx) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.1, 0.8), wood); m.position.set(sx * (L / 2 - 0.04), 1.2, 0); m.castShadow = true; g.add(m); return m; });
  const books = [...Array(n)].map((_, i) => { const h = 0.85 + r() * 0.15; const m = bookMesh(W, cols[i % cols.length], 0.18, h, 0.62); m.position.set(-L / 2 + 0.3 + i * 0.2, 0.65 + h / 2, 0); m.userData.base = m.position.clone(); g.add(m); return m; });
  const grey = new THREE.Color(dark(W) ? "#3A3633" : "#9A938B"), tmp = new THREE.Color();
  const baseCol = books.map((m) => m.userData.mats[1].color.clone());
  return {
    group: g, n, L,
    bookX: (i) => -L / 2 + 0.3 + i * 0.2,
    set(s = {}) {
      const f = s.fade ?? 1; g.visible = f > 0.01; g.position.set(s.x ?? 0, 0, s.z ?? 0); g.updateMatrixWorld(true);
      wood.opacity = f; const mid = Math.floor(n / 2);
      books.forEach((m, i) => {
        m.userData.mats.forEach((q) => (q.opacity = f));
        const dim = i < mid ? clamp(s.dimL ?? 0) : i > mid ? clamp(s.dimR ?? 0) : 0;
        m.userData.mats[1].color.copy(tmp.copy(baseCol[i]).lerp(grey, 0.85 * dim));
        m.position.copy(m.userData.base); if (i === mid) { m.position.z += 0.45 * clamp(s.open ?? 0); m.position.y += 0.08 * clamp(s.open ?? 0); }
      });
    },
  };
}
/** The catalogue box: a little wooden card drawer. cb.set({x, z, fade, up (card raised 0..1)}); cb.card() world point */
export function catBox(W) {
  const g = new THREE.Group(); W.scene.add(g);
  const wood = new THREE.MeshStandardMaterial({ color: new THREE.Color(WOOD2(W)), roughness: 0.8, transparent: true });
  const box = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.6, 1.3, 2, 0.05), wood); box.position.y = 0.3 + 0.7; box.castShadow = true; g.add(box);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 1.1), new THREE.MeshStandardMaterial({ color: new THREE.Color(WOOD(W)), roughness: 0.85, transparent: true })); stand.position.y = 0.35; stand.castShadow = true; g.add(stand);
  const cardM = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.02), new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#EDE3D0" : "#C9BFAE"), roughness: 0.9, transparent: true })); cardM.castShadow = true; g.add(cardM);
  const v = new THREE.Vector3(); const mats = [wood, stand.material, cardM.material];
  return {
    card: () => g.localToWorld(v.set(0, cardM.position.y + 0.1, cardM.position.z + 0.2)).toArray(),
    set(s = {}) {
      const f = s.fade ?? 1; g.visible = f > 0.01; mats.forEach((m) => (m.opacity = f)); g.position.set(s.x ?? 0, 0, s.z ?? 0); g.rotation.y = s.ry ?? 0; g.updateMatrixWorld(true);
      const k = clamp(s.up ?? 0); cardM.position.set(0, lerp(1.25, 1.75, k), lerp(0, 0.25, k)); cardM.rotation.x = lerp(0, -0.15, k);
    },
  };
}

// ---------------------------------------------------------------- satchel (the series' tool bag)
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

// ---------------------------------------------------------------- the Stage's array
/**
 * A row of tiles (the site's array) with index plates, lo/hi/mid floor markers, an amber "in order" frame and a ring layout.
 * r.set(t, { x0, z, gap, fade, ring (0 = ring, 1 = row), ringC [x,y,z], ringR, spin, order (ring slot of each cell),
 *   roles: [null|'focus'|'discarded'|'found'|'error'|'sorted'], rise, lo, hi, mid, ptrOp, sorted: [a,b]|null, sortedK, idxOp })
 */
export function arrRow(W, vals, o = {}) {
  const P = W.P, n = vals.length, gap = o.gap ?? 1.35;
  const tiles = vals.map((v) => tile(W, String(v), { w: o.w ?? 1.1, h: o.h ?? 1.0, d: 0.6, size: o.size ?? 76 }));
  const idx = vals.map((_, i) => tag(W, String(i), { font: "mono", size: o.idxSize ?? 44, weight: 600, color: P.ink2, style: `background:${dark(W) ? "rgba(18,17,16,.8)" : "rgba(255,255,255,.9)"};padding:0 12px;border-radius:10px` }));
  const box = kframe(W, { color: P.amber });
  const ptr = { lo: pointer(W, "lo", P.teal, { flat: true, size: 46 }), hi: pointer(W, "hi", P.indigo, { flat: true, size: 46 }), mid: pointer(W, "mid", P.coral, { flat: true, size: 46 }) };
  const TILE = dark(W) ? "#6A615A" : "#E8E1D6";
  const roleCol = { focus: P.coral, discarded: dark(W) ? "#262321" : "#B7B0A6", found: P.found, error: P.error, sorted: P.amber };
  const X = (i, x0) => x0 + i * gap;
  const api = {
    n, gap, X,
    set(t, s = {}) {
      const x0 = s.x0 ?? -((n - 1) * gap) / 2, z = s.z ?? 0, f = s.fade ?? 1, rk = s.ring ?? 1, y0 = s.y ?? 0;
      const rc = s.ringC ?? [0, 2.4, z], R = s.ringR ?? 2.6;
      vals.forEach((v, i) => {
        const role = s.roles?.[i], col = roleCol[role], rise = Array.isArray(s.rise) ? s.rise[i] : (s.rise ?? 1);
        // ring position: slot k of n around a vertical circle facing the camera, slot 0 at the top, clockwise
        const k = s.order ? s.order[i] : i, a = (s.spin ?? 0) + (k / n) * Math.PI * 2;
        const ringP = s.place ? s.place(i) : [rc[0] + R * Math.sin(a), rc[1] + R * Math.cos(a) - 0.5, rc[2]];
        const kk = Array.isArray(rk) ? rk[i] : rk;
        const sink = role === "discarded" ? -0.18 * (s.sinkK ?? 1) : 0;
        const px = lerp(ringP[0], X(i, x0), kk), py = lerp(ringP[1], y0 + sink, kk), pz = lerp(ringP[2], z, kk);
        tiles[i].set({ x: px, y: py, z: pz, rz: (1 - kk) * -a * 0, fade: f * clamp(rise * 2), scale: lerp(0.6, 1, rise),
          tint: col ?? TILE, tintK: col ? (role === "discarded" ? 0.85 : role === "sorted" ? 0.35 : 0.55) : 1, edge: col && role !== "discarded" ? col : P.edge,
          color: role === "found" ? P.foundInk : role === "discarded" ? P.ink3 : role === "error" ? P.error : P.ink, refDist: s.refDist ?? 11, lift: role === "focus" ? 0.15 : 0,
          labelOp: role === "discarded" ? 0.55 : 1 });
        pin(W, idx[i], [X(i, x0), y0 + 0.02, z + 0.66], f * (s.idxOp ?? 1) * rise * kk, { refDist: s.refDist ?? 11 });
      });
      // the amber frame around the sorted half
      const sk = s.sorted ? (s.sortedK ?? 1) * f : 0;
      if (s.sorted) box.set({ x0: X(s.sorted[0], x0) - 0.66, x1: X(s.sorted[1], x0) + 0.66, z: z, y: 0, h: 1.35, d: 0.9, fade: sk, glass: 0.05 });
      else box.set({ x0: 0, x1: 0.1, fade: 0 });
      // lo / hi / mid markers on the floor in front; when they share a cell, their names fan out
      const pz = z + 1.8, po = (s.ptrOp ?? 1) * f;
      const on_ = (k) => s[k] !== undefined && s[k] !== null && (s[k + "Op"] ?? 1) > 0;
      const dx = { lo: 0, hi: 0, mid: 0 };
      const groups = {};
      for (const k of ["lo", "mid", "hi"]) if (on_(k)) (groups[s[k]] = groups[s[k]] || []).push(k);
      for (const g of Object.values(groups)) g.forEach((k, j) => (dx[k] = (j - (g.length - 1) / 2) * 0.95));
      for (const k of ["lo", "hi", "mid"]) {
        const at = s[k], on = at !== undefined && at !== null;
        const xx = on ? (typeof at === "number" ? X(at, x0) : at) : 0;
        ptr[k].set({ x: xx + dx[k], z: pz + (k === "mid" ? 0.0 : 0), fade: on ? po * (s[k + "Op"] ?? 1) : 0, refDist: s.refDist ?? 11 });
      }
    },
    /** world x of cell i for the last x0 */
    cellX: (i, x0 = -((n - 1) * gap) / 2) => X(i, x0),
  };
  return api;
}

// ---------------------------------------------------------------- HUD helpers (site look)
export function statCard(P, caption, value, o = {}) {
  return `<div style="text-align:center;background:${P.raised};border:2px solid ${o.edge ?? P.rule};border-radius:16px;padding:12px 30px;box-shadow:0 18px 50px rgba(0,0,0,.18);min-width:${o.minW ?? 0}px">
    <div style="font-size:${o.capSize ?? 30}px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">${caption}</div>
    <div style="font-family:'JetBrains Mono',monospace;font-size:${o.size ?? 80}px;font-weight:700;color:${o.color ?? P.ink}">${value}</div></div>`;
}
/** A docked one-line card: chip(P, html, {edge, color, size}) */
export function chip(P, html, o = {}) {
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:18px;padding:12px 34px;font-size:${o.size ?? 50}px;font-weight:${o.weight ?? 650};color:${o.color ?? P.ink};box-shadow:0 18px 50px rgba(0,0,0,.16);text-align:center;white-space:nowrap">${html}</div>`;
}
export const mono = (s, c, size) => `<span style="font-family:'JetBrains Mono',monospace;${c ? `color:${c};` : ""}${size ? `font-size:${size}px;` : ""}">${s}</span>`;
/** The scene title card. */
export function titleCard(P, theme, kicker, big) {
  return `<div style="text-align:center;background:${theme === "dark" ? "rgba(18,17,16,.80)" : "rgba(250,250,249,.88)"};backdrop-filter:blur(8px);border-radius:28px;padding:30px 70px;box-shadow:0 24px 70px rgba(0,0,0,.25)"><div style="font-size:34px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${P.ink2}">${kicker}</div><div style="font-family:Fraunces,Georgia,serif;font-size:120px;font-weight:600;letter-spacing:-0.02em;color:${P.ink}">${big}</div></div>`;
}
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
/** The trace frame → row state (roles, sorted span, pointers) for a rotated-array tracer frame. */
export function frameState(f) {
  const n = f.scene.cells.length, roles = Array(n).fill(null);
  const marks = f.scene.marks ?? [];
  const cmp = marks.filter((m) => m.role === "compare").map((m) => m.index);
  marks.forEach((m) => { if (m.role === "discarded") roles[m.index] = "discarded"; if (m.role === "found") roles[m.index] = "found"; });
  const ptr = Object.fromEntries((f.scene.pointers ?? []).map((p) => [p.name, p.index]));
  let sorted = null;
  if (cmp.length > 1) sorted = [Math.min(...cmp), Math.max(...cmp)];
  if (ptr.mid !== undefined && roles[ptr.mid] !== "discarded" && roles[ptr.mid] !== "found") roles[ptr.mid] = "focus";
  return { roles, sorted, lo: ptr.lo ?? null, hi: ptr.hi ?? null, mid: ptr.mid ?? null };
}

/** Tool cards that pop up above Tara and drop into her satchel. tc.set(i, show (0..1), into (0..1), mouth [x,y,z]) */
export function toolCards(W, names) {
  const P = W.P;
  const els = names.map((s, i) => pill(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:12px">${i + 1}</span>${s}`, { size: 48, weight: 650, color: P.ink, style: `border:3px solid ${P.coral}` }));
  return {
    set(i, show, into, mouth, o = {}) {
      const y = lerp(mouth[1] + (o.up ?? 1.6), mouth[1], into);
      pin(W, els[i], [mouth[0], y, mouth[2] + 0.1], clamp(show) * (1 - clamp((into - 0.7) / 0.3)), { refDist: o.refDist ?? 8, scale: lerp(1, 0.5, into), minPx: 0 });
    },
  };
}
