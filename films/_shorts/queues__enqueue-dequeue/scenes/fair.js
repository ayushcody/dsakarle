// fair.js: the Queues film's own world (the village fair) and its one diagram, the six-spot belt.
//   belt(W, o)     six slots that bend between the lesson page's row (curl 0) and the sushi belt ring (curl 1),
//                  with value plates, slot indexes and the two markers (teal front, indigo back).
//   flag(W, ...)   a marker: pole, pennant and a solid role-colour pill ("front" / "back") with a ▼.
//   fair(W, o)     stalls, bunting and paper lanterns (glow for dusk).
//   booth, bench, printer props; folk(): neutral villagers; card helpers for the HUD.
// Everything is a pure function of t (seeded layouts, no Math.random / Date / rAF).
import { THREE, E, clamp, lerp, ramp, rng, tag, pin, hud, text, tile, bar, card, walker, line } from "./lib.js";

export const K = 6;
const dk = (W) => W.P.ink === "#F5F5F4";

// ---------------------------------------------------------------- a marker flag
export function flag(W, name, color, o = {}) {
  const col = new THREE.Color(color);
  const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.45, emissive: col, emissiveIntensity: 0.2, transparent: true });
  const poleMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dk(W) ? "#D6D3D1" : "#3A3129"), roughness: 0.6, transparent: true });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 12), poleMat);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.08, 32), mat);
  const pen = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.38, 0.03), mat);
  const g = new THREE.Group(); [pole, disc, pen].forEach((m) => { m.castShadow = true; g.add(m); }); W.scene.add(g);
  const el = tag(W, `<span style="display:inline-block;background:${color};color:#fff;border-radius:14px;padding:4px 22px 8px;box-shadow:0 8px 26px rgba(0,0,0,.25)">${name}</span><div style="text-align:center;color:${color};font-size:34px;line-height:0.8;margin-top:2px">▼</div>`, { font: "mono", size: o.size ?? 52, weight: 700, color });
  const H = o.h ?? 1.9;
  return {
    group: g, el,
    set(s) {
      const fade = s.fade ?? 1, x = s.x ?? 0, y = s.y ?? 0, z = s.z ?? 0, h = s.h ?? H, wave = s.t ?? 0;
      g.position.set(x, y, z); g.visible = fade > 0.002; g.rotation.y = s.ry ?? 0;
      pole.scale.set(1, h, 1); pole.position.y = h / 2; disc.position.y = 0.04;
      pen.position.set(0.33, h - 0.22, 0); pen.rotation.y = 0.18 * Math.sin(wave * 3.1 + x);
      mat.opacity = poleMat.opacity = fade;
      pin(W, el, [x, y + h + 0.55, z], fade * (s.labelOp ?? 1), { refDist: s.refDist ?? 13, ay: -60, scale: s.scale ?? 1 });
    },
  };
}

// ---------------------------------------------------------------- the belt: row <-> ring
/**
 * belt(W, {cx, cz, gap}) → { pos(u, curl), set(t, s) }.
 * s: { curl, fade, cells: [v|null]*6, plate: [{op, lift, tint, tintK, scale}], idxOp, front, back (fractional slot
 *      indexes; back may run 5→6 to wrap), frontOp, backOp, label ("line"), labelOp, hub (0..1) }
 */
export function belt(W, o = {}) {
  const P = W.P, gap = o.gap ?? 1.55, cx = o.cx ?? 0, cz = o.cz ?? 0;
  const padCol = dk(W) ? "#2B2D32" : "#5C6068", padEdge = dk(W) ? "#6A6F78" : "#2E3136";
  const pads = [...Array(K)].map(() => bar(W, { w: o.pad ?? 1.32, d: o.pad ?? 1.32 }));
  const plateBase = dk(W) ? "#57524B" : "#E3DED4", _c = new THREE.Color(), _c2 = new THREE.Color();
  const plates = [...Array(K)].map(() => tile(W, "", { w: o.plate ?? 1.06, h: 0.42, d: o.plate ?? 1.06, size: 84, weight: 700 }));
  plates.forEach((p) => { p.el.style.textShadow = "none"; });
  const idx = [...Array(K)].map((_, i) => tag(W, String(i), { font: "mono", size: 46, weight: 600, color: P.ink2, style: `background:${dk(W) ? "rgba(18,17,16,.7)" : "rgba(255,255,255,.85)"};border-radius:10px;padding:0 12px` }));
  const lbl = tag(W, "line", { font: "mono", size: 46, weight: 600, color: P.ink3 });
  const fr = flag(W, "front", P.teal), bk = flag(W, "back", P.indigo);
  // belt track (ring) and rail (row)
  const rubber = new THREE.MeshStandardMaterial({ color: new THREE.Color(dk(W) ? "#33363C" : "#3E4249"), roughness: 0.7, transparent: true });
  const torus = new THREE.Mesh(new THREE.TorusGeometry(1, 0.11, 12, 96), rubber); torus.rotation.x = Math.PI / 2; W.scene.add(torus);
  const hubMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dk(W) ? "#6B5440" : "#C49A6C"), roughness: 0.75, transparent: true });
  // a warm stage light over the belt (the dark theme is night at the fair)
  const spot = new THREE.SpotLight(new THREE.Color("#FFE2B8"), dk(W) ? 160 : 0, 30, 0.62, 0.7, 2); spot.castShadow = false; W.scene.add(spot, spot.target);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.08, 0.3, 48), hubMat); hub.castShadow = true; W.scene.add(hub);
  const rail = bar(W, { w: 1, d: 0.5 });

  // the row bends TOWARD the camera, so slots 5 and 0 meet on the near side of the ring (the wrap faces us)
  const gapAt = (c) => lerp(gap, o.ringGap ?? 3.0, c);
  const geom = (u, c) => {
    if (c < 1e-3) return { x: cx + (u - 2.5) * gap, z: cz, a: 0, R: 1e9, nx: 0, nz: 1 };
    const phi = c * (2 * Math.PI) / K, a = (u - 2.5) * phi, R = gapAt(c) / (2 * Math.sin(phi / 2));
    // outward normal of the ring is (sin a, -cos a); in row mode "out" is +z (toward camera); blend between them
    let nx = lerp(0, Math.sin(a), c), nz = lerp(1, -Math.cos(a), c); const l = Math.hypot(nx, nz) || 1;
    return { x: cx + R * Math.sin(a), z: cz + R - R * Math.cos(a), a, R, nx: nx / l, nz: nz / l };
  };
  const norm6 = (u) => u - K * Math.floor(u / K);
  /** world position of (fractional) slot u (any real; taken mod 6); a row-mode wrap 5→6 arcs back over the row */
  const pos = (u0, c = 0, out = 0) => {
    const u = norm6(u0), g = geom(u, c);
    let p = { x: g.x + g.nx * out, y: 0, z: g.z + g.nz * out, a: g.a, nx: g.nx, nz: g.nz };
    if (u > K - 1 && c < 0.999) {
      const f = u - (K - 1), a5 = geom(K - 1, 0), a0 = geom(0, 0);
      const row = { x: lerp(a5.x, a0.x, E.inOutSine(f)), y: Math.sin(Math.PI * f) * 2.4, z: cz + out + Math.sin(Math.PI * f) * 0.6 };
      p = { ...p, x: lerp(row.x, p.x, c), y: lerp(row.y, 0, c), z: lerp(row.z, p.z, c) };
    }
    return p;
  };
  const api = {
    pos, gap, fr, bk, pads, plates,
    ringR: () => geom(0, 1).R,
    center: (c = 1) => ({ x: cx, z: c > 0.001 ? cz + geom(0, c).R : cz }),
    set(t, s = {}) {
      const c = clamp(s.curl ?? 0), fade = s.fade ?? 1;
      for (let i = 0; i < K; i++) {
        const p = pos(i, c), sl = s.slot?.[i] ?? {};
        pads[i].set({ x: p.x, z: p.z, h: 0.16, fade: fade * (sl.padOp ?? 1), color: sl.pad ?? padCol, edge: sl.padEdge ?? padEdge });
        pads[i].mesh.rotation.y = -p.a;
        const v = s.cells?.[i];
        const pl = s.plate?.[i] ?? {};
        const has = v !== null && v !== undefined;
        const op = has ? (pl.op ?? 1) : 0;
        _c.set(plateBase); if (pl.tint) _c.lerp(_c2.set(pl.tint), clamp(pl.tintK ?? 0));
        plates[i].set({ x: p.x + (pl.dx ?? 0), y: 0.16 + (pl.lift ?? 0), z: p.z + (pl.dz ?? 0), ry: -p.a, fade: fade * op, text: has ? String(v) : "", tint: "#" + _c.getHexString(), tintK: 1, edge: pl.edge, scale: pl.scale ?? 1, refDist: s.refDist ?? 12, color: pl.color ?? P.ink });
        const ip = pos(i, c, 1.05);
        pin(W, idx[i], [ip.x, 0.05, ip.z], fade * (s.idxOp ?? 1) * (sl.idxOp ?? 1), { refDist: s.refDist ?? 12, minPx: 56 });
        if (sl.idxColor) idx[i].style.color = sl.idxColor; else idx[i].style.color = P.ink2;
      }
      const l0 = { x: cx + (-0.95 - 2.5) * gap, z: cz };
      pin(W, lbl, [l0.x - 0.3, 0.1, l0.z], fade * (s.labelOp ?? 0) * (1 - c), { refDist: s.refDist ?? 12, ax: -100 });
      // markers stand outside the slot; when on the same slot they step apart
      const same = Math.abs(((s.front ?? 0) % K) - ((s.back ?? 0) % K)) < 0.5 ? 1 : 0;
      const FO = s.flagOut ?? -1.05, fp = pos(s.front ?? 0, c, FO), bp = pos(s.back ?? 0, c, FO), hubY = 0.3 * clamp((c - 0.75) / 0.25);
      const off = 0.42 * same;
      const tang = (p) => [-p.nz, p.nx];
      const [fx, fz] = tang(fp), [bx, bz] = tang(bp);
      fr.set({ x: fp.x - fx * off, y: fp.y + hubY, z: fp.z - fz * off, fade: fade * (s.frontOp ?? 0), t, refDist: s.refDist ?? 13, h: s.flagH ?? lerp(1.9, 1.3, clamp((c - 0.75) / 0.25)), scale: s.flagScale });
      bk.set({ x: bp.x + bx * off, y: bp.y + hubY, z: bp.z + bz * off, fade: fade * (s.backOp ?? 0), t, refDist: s.refDist ?? 13, h: s.flagH ?? lerp(1.9, 1.3, clamp((c - 0.75) / 0.25)), scale: s.flagScale });
      // track
      const ringK = clamp((c - 0.75) / 0.25), R = geom(0, Math.max(c, 0.75)).R, cen = { x: cx, z: cz + R };
      torus.visible = fade * ringK > 0.01; rubber.opacity = fade * ringK;
      torus.position.set(cen.x, 0.06, cen.z); torus.scale.set(R, R, 1);
      const hk = fade * ringK * (s.hub ?? 1);
      hub.visible = hk > 0.01; hubMat.opacity = hk; hub.position.set(cen.x, 0.15, cen.z); hub.scale.set(Math.max(0.1, R - 0.85), 1, Math.max(0.1, R - 0.85));
      const sc = { x: lerp(cx, cen.x, ringK), z: lerp(cz, cen.z, ringK) }; spot.position.set(sc.x, 9, sc.z + 3); spot.target.position.set(sc.x, 0, sc.z); spot.intensity = (dk(W) ? 160 : 0) * fade;
      rail.set({ x: cx, z: cz, h: 0.05, fade: fade * (1 - clamp(c / 0.3)) * (s.railOp ?? 1), color: dk(W) ? "#2E3136" : "#4A4E55" });
      rail.mesh.scale.x = gap * K + 0.4;
    },
  };
  return api;
}

// ---------------------------------------------------------------- the fair: stalls, bunting, lanterns
export function fair(W, o = {}) {
  const P = W.P, r = rng(o.seed ?? 5), g = new THREE.Group(); W.scene.add(g);
  if (dk(W)) { // dark: the cine ground (#4A3F35) grades to near-black; lift it to a lit warm mid-dark and add a warm fill
    W.floor.material.color.set(o.ground ?? "#94796A"); W.floor.material.needsUpdate = true;
    W.scene.add(new THREE.HemisphereLight(new THREE.Color("#FFE2BC"), new THREE.Color("#6B5440"), o.fill ?? 0.6));
  }
  const stripes = [P.coral, P.amber, "#8FB8A8", "#C98C6B"];
  const stalls = [];
  const spots = o.stalls ?? [[-11, -6], [-6.5, -8], [7, -8], [11.5, -6]];
  spots.forEach(([x, z], k) => {
    const sg = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 1.4), new THREE.MeshStandardMaterial({ color: new THREE.Color(dk(W) ? "#4A4038" : "#E9DCC6"), roughness: 0.9 }));
    body.position.y = 0.55; body.castShadow = body.receiveShadow = true;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 1.0, 4), new THREE.MeshStandardMaterial({ color: new THREE.Color(stripes[k % 4]), roughness: 0.8, flatShading: true }));
    roof.position.y = 2.25; roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.7); roof.castShadow = true;
    const posts = [-1.2, 1.2].map((px) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.8, 8), new THREE.MeshStandardMaterial({ color: new THREE.Color("#6E5847") })); m.position.set(px, 0.9 + 0.0, 0.6); return m; });
    sg.add(body, roof, ...posts); sg.position.set(x, 0, z); sg.rotation.y = (r() - 0.5) * 0.5; g.add(sg); stalls.push(sg);
  });
  // bunting: catenary strings of little triangle flags
  const bunt = [];
  const strings = o.strings ?? [[[-14, 3.6, -4], [0, 3.0, -5], [14, 3.6, -4]]];
  const triGeo = new THREE.ConeGeometry(0.16, 0.36, 3);
  strings.forEach((pts) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const ln = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.012, 5), new THREE.MeshStandardMaterial({ color: new THREE.Color("#6E5847") })); g.add(ln);
    const n = 30;
    for (let i = 0; i < n; i++) {
      const p = curve.getPointAt((i + 0.5) / n);
      const m = new THREE.Mesh(triGeo, new THREE.MeshStandardMaterial({ color: new THREE.Color(stripes[i % 4]), roughness: 0.8, side: THREE.DoubleSide }));
      m.position.copy(p); m.position.y -= 0.2; m.rotation.x = Math.PI; m.scale.set(1, 1, 0.2); g.add(m); bunt.push({ m, ph: r() * 6 });
    }
  });
  // paper lanterns: emissive globes (they bloom at dusk)
  const lamps = [];
  const lampAt = o.lamps ?? strings.flatMap((pts) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))); return [0.12, 0.3, 0.5, 0.7, 0.88].map((u) => c.getPointAt(u).toArray()); });
  lampAt.forEach((p, i) => {
    const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(i % 2 ? "#F2B35E" : "#EE8A5A"), emissive: new THREE.Color(i % 2 ? "#FFB347" : "#FF8A50"), emissiveIntensity: 0, roughness: 0.5 });
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12), mat); m.scale.y = 1.25; m.position.set(p[0], p[1] - 0.45, p[2]); g.add(m); lamps.push({ m, mat, ph: r() * 6, y: p[1] - 0.45 });
  });
  return {
    group: g,
    set(t, s = {}) {
      g.visible = (s.fade ?? 1) > 0.01;
      bunt.forEach((b) => (b.m.rotation.z = 0.15 * Math.sin(t * 2.2 + b.ph)));
      lamps.forEach((l) => { l.mat.emissiveIntensity = 0.15 + 1.1 * (s.glow ?? 0); l.m.position.y = l.y + 0.03 * Math.sin(t * 1.6 + l.ph); l.m.rotation.z = 0.08 * Math.sin(t * 1.3 + l.ph); });
    },
  };
}

// ---------------------------------------------------------------- props
/** Arjun's ticket counter: counter, awning, and a 'Now serving' board (DOM, pinned). */
export function booth(W, o = {}) {
  const P = W.P, g = new THREE.Group(); W.scene.add(g);
  const wood = new THREE.MeshStandardMaterial({ color: new THREE.Color(dk(W) ? "#5A4636" : "#B98B62"), roughness: 0.85 });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 0.8), wood); counter.position.y = 0.5; counter.castShadow = counter.receiveShadow = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.6, 0.12), new THREE.MeshStandardMaterial({ color: new THREE.Color(dk(W) ? "#3E3833" : "#EFE5D3"), roughness: 0.9 })); back.position.set(0, 1.3, -0.9); back.castShadow = true;
  const awn = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.1, 1.5), new THREE.MeshStandardMaterial({ color: new THREE.Color(P.coral), roughness: 0.7 })); awn.position.set(0, 2.75, -0.25); awn.rotation.x = 0.18; awn.castShadow = true;
  const posts = [-1.25, 1.25].map((x) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.7, 8), wood); m.position.set(x, 1.35, 0.35); m.castShadow = true; return m; });
  g.add(counter, back, awn, ...posts);
  const board = tag(W, "", { size: 48 });
  return {
    group: g, board,
    set(t, s = {}) {
      g.position.set(s.x ?? 0, 0, s.z ?? 0); g.rotation.y = s.ry ?? 0; g.visible = (s.fade ?? 1) > 0.01;
      const n = s.n ?? 1, flip = s.flip ?? 1;
      text(board, `<div style="background:#1C1917;border:4px solid ${P.amber};border-radius:14px;padding:8px 26px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.3)"><div style="font-size:28px;font-weight:700;letter-spacing:0.1em;color:#F2C14E">NOW SERVING</div><div style="font-family:'JetBrains Mono',monospace;font-size:84px;font-weight:700;color:#FFF3D6;line-height:1">seat ${n}</div></div>`);
      const p = new THREE.Vector3(0, 2.15, -0.8).applyEuler(g.rotation).add(g.position);
      pin(W, board, [p.x, p.y, p.z], (s.fade ?? 1) * (s.boardOp ?? 1), { refDist: s.refDist ?? 11, scale: lerp(0.9, 1, flip) });
    },
  };
}

/** A bench of n seats with numbers. */
export function bench(W, n, o = {}) {
  const P = W.P, gap = o.gap ?? 1.0;
  const seats = [...Array(n)].map(() => bar(W, { w: gap * 0.86, d: 0.7 }));
  const legs = bar(W, { w: 1, d: 0.6 });
  const nums = [...Array(n)].map((_, i) => tag(W, String(i + 1), { font: "mono", size: 46, weight: 700, color: P.ink2, style: `background:${dk(W) ? "rgba(18,17,16,.7)" : "rgba(255,255,255,.85)"};border-radius:10px;padding:0 12px` }));
  return {
    X: (i) => (o.x0 ?? 0) + i * gap,
    set(t, s = {}) {
      const fade = s.fade ?? 1, z = o.z ?? 0;
      for (let i = 0; i < n; i++) {
        const x = (o.x0 ?? 0) + i * gap;
        seats[i].set({ x, y: 0.42, z, h: 0.12, fade, color: s.color?.[i] ?? (dk(W) ? "#6B5747" : "#B98B62"), edge: P.stoneEdge });
        pin(W, nums[i], [x, 0.1, z + 0.75], fade * (s.numOp ?? 1) * (s.numOpI?.[i] ?? 1), { refDist: s.refDist ?? 11, minPx: 56 });
      }
      legs.set({ x: (o.x0 ?? 0) + (n - 1) * gap / 2, y: 0, z, h: 0.42, fade, color: dk(W) ? "#4A3A2E" : "#8E6A4C" });
      legs.mesh.scale.x = n * gap * 0.95;
    },
  };
}

/** The school printer on a table, with a paper sheet that feeds in. */
export function printer(W, o = {}) {
  const P = W.P, g = new THREE.Group(); W.scene.add(g);
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.9, 1.3), new THREE.MeshStandardMaterial({ color: new THREE.Color(dk(W) ? "#5A4636" : "#B98B62"), roughness: 0.85 })); table.position.y = 0.45; table.castShadow = table.receiveShadow = true;
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 1.0), new THREE.MeshStandardMaterial({ color: new THREE.Color(dk(W) ? "#5B5F66" : "#D8D4CC"), roughness: 0.6 })); body.position.y = 1.25; body.castShadow = true;
  const slot = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 0.2), new THREE.MeshStandardMaterial({ color: new THREE.Color("#1C1917") })); slot.position.set(0, 1.62, -0.25);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshStandardMaterial({ color: new THREE.Color(P.found), emissive: new THREE.Color(P.found), emissiveIntensity: 1 })); led.position.set(0.5, 1.4, 0.51);
  g.add(table, body, slot, led);
  return { group: g, set(t, s = {}) { g.position.set(s.x ?? 0, 0, s.z ?? 0); g.rotation.y = s.ry ?? 0; g.visible = (s.fade ?? 1) > 0.01; led.material.emissiveIntensity = 0.4 + 0.8 * Math.max(0, Math.sin(t * 8)) * (s.busy ?? 0); } };
}

/** Neutral villagers (never teal or indigo, so the role colours stay free). */
const FOLK = ["#8C6A56", "#B5838D", "#6D8A96", "#A3A35A", "#9A7B4F", "#7E6B8F", "#C0846A", "#6F8F72"];
export function folk(W, n, seed = 3) { return [...Array(n)].map((_, i) => walker(W, FOLK[(i + seed) % FOLK.length], { scarf: FOLK[(i + seed + 3) % FOLK.length] })); }

// ---------------------------------------------------------------- HUD cards
export const cardCss = (P, edge, extra = "") => `background:${P.raised};border:2px solid ${edge ?? P.rule};border-radius:18px;padding:14px 34px;box-shadow:0 18px 50px rgba(0,0,0,.18);${extra}`;
export const cap = (P, s, col) => `<div style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${col ?? P.ink3}">${s}</div>`;
export const mono = (s, size = 56, col, w = 700) => `<span style="font-family:'JetBrains Mono',monospace;font-size:${size}px;font-weight:${w};${col ? `color:${col}` : ""}">${s}</span>`;

// lib card().set copies s.color through dim(), which in dark returns the raw string: Color.copy(string) gives NaN and the
// bloom pass smears it into a black screen. Pass cached THREE.Color objects to card colours instead.
const _cc = {};
export const col = (h) => (_cc[h] ??= new THREE.Color(h));
