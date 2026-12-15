// fort.js (Dynamic Programming film only): the hill fort above the valley, and the pieces every scene shares.
//   setup(ctx, o)      cinematic studio + eyebrow + valley backdrop; the dark theme is a moonlit fort lit by torches
//                      (lifted ground, blue-night sky, warm fill) so no frame reads black. Returns { W, P, c, brow, back, DUR, dark, mood }
//   fort(W, o)         ten sandstone stairs (plus the ground landing, stair 0) climbing along the fort wall to the gate
//                      tower; every stair carries a plaque for its number. set(t, {vals, lit, flat, ...})
//   stairX/stairTop    where stair i stands (x) and its top (y), for walkers and arcs
//   callTree(W, nodes) the plain recursion tree of ways(10), laid out by leaves, one small block per call
//   courtyard(W)       the 3 x 4 flagstone courtyard inside the fort (gate top-left, well bottom-right)
//   doll(W, paint, o)  a painted nesting doll (callback to the Recursion film)
//   satchel(W), toolCard(W), cast(W), lantern(w, on)
//   html helpers       box(), mono(), cap(), plaque() for docked HUD cards (words >= 44 px, values >= 72 px)
// Everything is a pure function of t; no Math.random.
import { THREE, clamp, lerp, ramp, E, win, rng, studio, eyebrow, tag, pill, pin, hud, text, tara, arjun, tree } from "./lib.js";
import { cinematic, village, cloudField } from "./cine.js";

export const isDark = (W) => W.P.ink === "#F5F5F4";
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: o.r ?? 0.85, metalness: 0, transparent: true, side: o.side ?? THREE.FrontSide, flatShading: !!o.flat, ...(o.e ? { emissive: new THREE.Color(o.e), emissiveIntensity: o.ei ?? 0 } : {}) });

// ---------------------------------------------------------------- HUD html
export const mono = (s, c, px = 72, w = 700) => `<span style="font-family:'JetBrains Mono',monospace;font-size:${px}px;font-weight:${w};color:${c}">${s}</span>`;
export const cap = (s, c, px = 30) => `<div style="font-size:${px}px;font-weight:650;letter-spacing:0.1em;text-transform:uppercase;color:${c}">${s}</div>`;
export const box = (P, inner, o = {}) => `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:${o.r ?? 18}px;padding:${o.pad ?? "14px 36px"};text-align:${o.align ?? "center"};box-shadow:0 18px 50px rgba(0,0,0,.18)">${inner}</div>`;

// ---------------------------------------------------------------- setup
export function setup(ctx, o = {}) {
  const W0 = studio(ctx, { fov: o.fov ?? 32 });
  const dark = ctx.theme === "dark";
  if (dark) {
    // a moonlit fort: more ambient and sky light before cinematic() reads the base intensities
    W0.scene.children.forEach((c) => { if (c.isAmbientLight) c.intensity = 0.66; if (c.isHemisphereLight) { c.intensity = 1.0; c.color.set("#A4B8DA"); c.groundColor.set("#8A6A4A"); } });
    W0.key.intensity = 2.0; W0.key.color.set("#FFD9A8");
  } else {
    W0.key.intensity = 2.9;
  }
  const W = cinematic(W0, { fogNear: o.fogNear ?? 40, fogFar: o.fogFar ?? 150 });
  const P = W.P, cue = ctx.info.cues;
  const c = (k, d) => cue[k] ?? d;
  W.floor.material.color.set(dark ? "#5E5C47" : "#A4A77B");    // grass on the hilltop: mid-tone in light, mid-dark in dark
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Dynamic programming");
  const back = valley(W, { seed: o.seed ?? 41, z: o.backZ ?? -16 });
  const dome = W.scene.children.find((m) => m.material && m.material.uniforms && m.material.uniforms.sunK);
  const fill = new THREE.PointLight(new THREE.Color("#FFC27A"), 0, 30, 1.2); fill.position.set(0, 6, 8); W.scene.add(fill);
  const moon = new THREE.DirectionalLight(new THREE.Color("#B8C8F0"), dark ? 0.55 : 0); moon.position.set(8, 14, 10); W.scene.add(moon);
  const base = W.mood;
  const lTop = new THREE.Color("#4C7BA6"), lHor = new THREE.Color("#A7BAC6"), nTop = new THREE.Color("#22385A"), nHor = new THREE.Color("#6A6274"), dTop = new THREE.Color("#5E7FA0"), dHor = new THREE.Color("#E8A870");
  /** mood({sun, dusk (0..1), aperture, bloom, fillAt}) : dusk warms the light theme and deepens the dark one */
  const mood = (m = {}) => {
    const dusk = clamp(m.dusk ?? 0);
    base({ sun: m.sun ?? 0, aperture: m.aperture, bloom: m.bloom, storm: 0 });
    if (dome) {
      const u = dome.material.uniforms;
      if (dark) { u.top.value.lerp(nTop, 0.85); u.hor.value.lerp(nHor, 0.8); W.scene.fog.color.copy(u.hor.value); }
      else { u.top.value.lerp(lTop, 0.8); u.hor.value.lerp(lHor, 0.75); if (dusk > 0) { u.top.value.lerp(dTop, 0.6 * dusk); u.hor.value.lerp(dHor, 0.5 * dusk); } W.scene.fog.color.copy(u.hor.value); }
    }
    fill.intensity = dark ? 30 + 12 * dusk : 4 * dusk;
    if (m.fillAt) fill.position.set(...m.fillAt);
  };
  W._dark = dark;
  return { W, P, c, brow, back, DUR: ctx.info.dur, dark, mood };
}

/** The valley below the fort: village strips, a forest, the station with a little train, distant clouds. */
export function valley(W, o = {}) {
  const z0 = o.z ?? -16;
  const v1 = village(W, { x0: -26, x1: -4, z: z0, n: 7, seed: (o.seed ?? 41) });
  const v2 = village(W, { x0: 6, x1: 26, z: z0 - 6, n: 6, seed: (o.seed ?? 41) + 5 });
  const r = rng((o.seed ?? 41) + 9), forest = [];
  for (let k = 0; k < 22; k++) forest.push({ tr: tree(W, { s: 0.9 + r() * 0.7, color: isDark(W) ? "#2F6B5F" : "#5E9C82" }), x: -2 + r() * 9, z: z0 - 3 - r() * 8, s: 0.9 + r() * 0.6 });
  // the station: a long low building and a little train
  const dark = isDark(W), g = new THREE.Group(); W.scene.add(g);
  const st = new THREE.Mesh(new THREE.BoxGeometry(5, 1.1, 1.6), std(dark ? "#5A5048" : "#D9C9AE")); st.position.set(14, 0.55, z0 + 2); g.add(st);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.18, 2.2), std(W.P.indigo)); roof.position.set(14, 1.2, z0 + 2); g.add(roof);
  const cars = [0, 1, 2].map((k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.7, 0.8), std(k === 0 ? W.P.coral : (dark ? "#6E7A8C" : "#8C9AAE"))); m.position.set(8 + k * 1.75, 0.4, z0 + 3.6); g.add(m); return m; });
  const winMat = new THREE.MeshStandardMaterial({ color: new THREE.Color("#3a2a10"), emissive: new THREE.Color("#FFB347"), emissiveIntensity: 0 });
  [12.4, 13.4, 14.6, 15.6].forEach((x) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), winMat); w.position.set(x, 0.6, z0 + 2.81); g.add(w); });
  const cf = cloudField(W, 5, (o.seed ?? 41) + 2);
  return {
    set(t, s = {}) {
      v1.set({ glow: s.glow ?? 0 }); v2.set({ glow: s.glow ?? 0 });
      forest.forEach((f) => f.tr.set({ x: f.x, z: f.z, scale: f.s }));
      winMat.emissiveIntensity = (s.glow ?? 0) * 1.6;
      cars.forEach((m, k) => (m.position.x = 6 + k * 1.75 + ((t * 0.6) % 14)));
      cf.set(t, { fade: (s.cloudFade ?? 0.85) * (isDark(W) ? 0.45 : 1), dark: s.dark ?? 0, y: 10, x0: -30, x1: 30, z0: -30, z1: -12, wind: 0.3, scale: 1.3 });
    },
  };
}

// ---------------------------------------------------------------- the fort stairs
export const N = 10;                       // stairs 1..10; stair 0 is the landing at the bottom
export const RUN = 0.9, RISE = 0.42, BASE = 0.16, X0 = -4.5, SD = 1.6;
export const stairX = (i) => X0 + i * RUN;
export const stairTop = (i) => BASE + i * RISE;
export const FACE_Z = SD / 2;              // the front faces (with the plaques) face the camera at z = FACE_Z
export const ROW_H = 1.25;                 // height of a cell when the stairs flatten into the dp row
export const ROW_Y = 0;                    // the flattened row rests on the ground

/** A plaque html: a number in a rounded frame, coloured by role. */
export function plaque(P, v, o = {}) {
  const bg = o.bg ?? P.raised;
  return `<div style="min-width:${o.w ?? 96}px;text-align:center;background:${bg};border:${o.bw ?? 3}px solid ${o.edge ?? P.edge};border-radius:14px;padding:${o.pad ?? "2px 12px"};box-shadow:0 6px 18px rgba(0,0,0,.18)">${mono(v, o.color ?? P.ink, o.px ?? 76)}</div>`;
}

export function fort(W, o = {}) {
  const P = W.P, dark = isDark(W), g = new THREE.Group(); W.scene.add(g);
  const sand = dark ? "#9C7A55" : "#D0A271", sandTop = dark ? "#B39470" : "#E6C495", wallC = dark ? "#66625E" : "#7F7C78", wallDark = dark ? "#4E4A46" : "#625F5B";
  const mStair = [...Array(N + 1)].map(() => std(sand, { r: 0.9, e: P.amber, ei: 0 }));
  const mTop = std(sandTop, { r: 0.85 }), mWall = std(wallC, { r: 0.95 }), mWallD = std(wallDark, { r: 0.95 });
  const add = (m, x, y, z, grp = g) => { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; grp.add(m); return m; };
  // stairs: block i from the ground to stairTop(i); a lighter tread on top
  const blocks = [], treads = [];
  for (let i = 0; i <= N; i++) {
    const b = add(new THREE.Mesh(new THREE.BoxGeometry(RUN - 0.02, 1, SD), mStair[i]), stairX(i), 0.5, 0); blocks.push(b);
    const tr = add(new THREE.Mesh(new THREE.BoxGeometry(RUN + 0.02, 0.06, SD + 0.06), mTop), stairX(i), 1, 0); treads.push(tr);
  }
  // a glowing face panel per stair (the carved number lights up)
  const glowMats = [...Array(N + 1)].map(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(P.amber), transparent: true, opacity: 0, depthWrite: false }));
  const glows = glowMats.map((m, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(RUN * 0.86, 1), m); p.position.set(stairX(i), 0.5, FACE_Z + 0.012); g.add(p); return p; });
  // the platform and the gate tower at the top right
  const PX = stairX(N) + RUN / 2 + 1.35, PH = stairTop(N);
  const plat = add(new THREE.Mesh(new THREE.BoxGeometry(2.7, PH, SD + 0.4), mStair[N].clone()), PX, PH / 2, 0);
  plat.material.emissiveIntensity = 0;
  add(new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.06, SD + 0.46), mTop), PX, PH + 0.03, 0);
  const tower = new THREE.Group(); g.add(tower); tower.position.set(PX + 0.2, PH, -1.25);
  add(new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.2, 1.6), mWall), 0, 1.6, 0, tower);
  const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.1, 24, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#1C1712" : "#3A2E25"), roughness: 1 }));
  arch.rotation.set(Math.PI / 2, 0, Math.PI / 2 * 0); arch.rotation.x = Math.PI / 2; arch.rotation.z = 0;
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 0.1), arch.material); door.position.set(0, 0.65, 0.81); tower.add(door);
  const doorTop = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24, 0, Math.PI), arch.material); doorTop.position.set(0, 1.3, 0.861); tower.add(doorTop);
  for (let k = 0; k < 4; k++) add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.4, 1.6), mWallD), -0.95 + k * 0.63, 3.4, 0, tower);
  // pennant on a pole
  const pole = add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8), std("#5A4636")), 0.9, 4.4, 0, tower);
  const flagGeo = new THREE.PlaneGeometry(0.9, 0.45, 8, 1);
  const flagBase = flagGeo.attributes.position.array.slice();
  const flag = new THREE.Mesh(flagGeo, std(P.coral, { side: THREE.DoubleSide, e: P.coral, ei: 0.1 })); flag.position.set(1.36, 4.95, 0); tower.add(flag);
  // the fort wall behind the stairs, with merlons
  const WX0 = -7.5, WX1 = PX - 1.0, WH = stairTop(N) + 1.25, WZ = -SD / 2 - 0.6;
  add(new THREE.Mesh(new THREE.BoxGeometry(WX1 - WX0, WH, 1.2), mWall), (WX0 + WX1) / 2, WH / 2, WZ);
  for (let x = WX0 + 0.25; x < WX1 - 0.1; x += 0.7) add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.42, 1.2), mWallD), x, WH + 0.21, WZ);
  // stone courses on the wall (thin darker lines)
  for (let y = 0.6; y < WH - 0.2; y += 0.6) add(new THREE.Mesh(new THREE.BoxGeometry(WX1 - WX0, 0.03, 0.02), mWallD), (WX0 + WX1) / 2, y, WZ + 0.61);
  // torches on the wall
  const flameMat = new THREE.MeshStandardMaterial({ color: new THREE.Color("#FFB347"), emissive: new THREE.Color("#FF9A3C"), emissiveIntensity: 1.2, roughness: 0.4, transparent: true });
  const torchX = o.torchX ?? [-6.2, -2.2, 1.8, PX - 1.6];
  const torches = torchX.map((x, k) => {
    const y = k < 3 ? stairTop(Math.round((x - X0) / RUN)) + 1.5 : PH + 1.4;
    const yy = Math.max(1.6, y);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.5, 8), std("#4A3A2C")), x, yy - 0.25, WZ + 0.68);
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 10), flameMat); f.position.set(x, yy + 0.08, WZ + 0.68); g.add(f);
    const L = new THREE.PointLight(new THREE.Color("#FFB45C"), 0, 7, 1.6); L.position.set(x, yy + 0.3, WZ + 1.3); g.add(L);
    return { f, L, ph: k * 1.7 };
  });
  // plaques: one per stair, pinned to the front face
  const tags = [...Array(N + 1)].map(() => tag(W, "", { size: 76 }));
  const idx = [...Array(N + 1)].map((_, i) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;font-size:48px;font-weight:700;color:${P.ink2}">${i}</span>`, { size: 48 }));
  const mats = [...mStair, mTop, mWall, mWallD, plat.material];
  const baseSand = new THREE.Color(sand), tmp = new THREE.Color();
  return {
    group: g, PX, PH, WZ, WH, tower,
    /**
     * s: { vals: [v|null per stair], lit: [0..1 per stair], tint: [color|null], tintK: [0..1], flat: 0..1 (morph into the dp row),
     *      plaqueOp, plaqueColor: [..], plaqueEdge: [..], idxOp, refDist, lift: [..], fade, torches (0..1), towerFade }
     */
    set(t, s = {}) {
      const fade = s.fade ?? 1, flat = clamp(s.flat ?? 0);
      mats.forEach((m) => (m.opacity = fade));
      g.visible = fade > 0.002;
      const towerK = (s.towerFade ?? 1) * fade;
      for (let i = 0; i <= N; i++) {
        const hs = stairTop(i), h = lerp(hs, ROW_H, flat), y0 = lerp(0, ROW_Y, flat), lift = s.lift?.[i] ?? 0;
        const b = blocks[i], tr = treads[i];
        b.visible = tr.visible = s.stairs !== false;
        b.scale.y = Math.max(0.01, h); b.position.y = y0 + h / 2 + lift;
        tr.position.y = y0 + h + 0.03 + lift; tr.scale.x = lerp(1, 0.94, flat);
        b.scale.x = lerp(1, 0.94, flat);
        const tint = s.tint?.[i], tk = clamp(s.tintK?.[i] ?? 0);
        tmp.copy(baseSand); if (tint) tmp.lerp(new THREE.Color(tint), tk);
        mStair[i].color.copy(tmp);
        const lit = clamp(s.lit?.[i] ?? 0);
        mStair[i].emissive.set(s.glowColor?.[i] ?? P.amber); mStair[i].emissiveIntensity = lit * (dark ? 0.45 : 0.4);
        const gp = glows[i]; if (s.stairs === false) { gp.visible = false; tags[i].style.opacity = 0; idx[i].style.opacity = 0; continue; } gp.scale.y = Math.max(0.01, h * 0.86); gp.position.y = y0 + h / 2 + lift; glowMats[i].opacity = lit * 0.38 * fade; gp.visible = glowMats[i].opacity > 0.003;
        glowMats[i].color.set(s.glowColor?.[i] ?? P.amber);
        const v = s.vals?.[i];
        const has = v !== null && v !== undefined && v !== "";
        if (has) text(tags[i], plaque(P, v, { edge: s.plaqueEdge?.[i] ?? (lit > 0.5 ? P.amber : P.edge), color: s.plaqueColor?.[i] ?? P.ink, bg: s.plaqueBg?.[i], px: s.plaquePx ?? 76, w: s.plaqueW ?? 96 }));
        // the plaque sits in the face's centre; on low stairs it rides higher so it never sinks below the ground line
        const py = y0 + lift + Math.max(h * 0.5, Math.min(h - 0.25, 0.42));
        pin(W, tags[i], [stairX(i), py, FACE_Z + 0.05], has ? fade * (s.plaqueOp?.[i] ?? s.plaqueOpAll ?? 1) : 0, { refDist: s.refDist ?? 12, scale: s.plaqueScale?.[i] ?? 1, minPx: 44 });
        pin(W, idx[i], [stairX(i), y0 + h + lift + 0.34, FACE_Z - 0.2], fade * (s.idxOp ?? 0), { refDist: s.refDist ?? 12 });
      }
      tower.visible = towerK > 0.01; plat.visible = towerK > 0.01;
      // the flag ripples; torches flicker
      const a = flagGeo.attributes.position.array;
      for (let k = 0; k < a.length; k += 3) { const u = (flagBase[k] + 0.45) / 0.9; a[k + 2] = Math.sin(u * 5 - t * 4.5) * 0.08 * u; }
      flagGeo.attributes.position.needsUpdate = true;
      const tk = s.torches ?? (dark ? 1 : 0.2);
      torches.forEach((q) => { const fl = 0.85 + 0.1 * Math.sin(t * 9 + q.ph) + 0.05 * Math.sin(t * 23 + q.ph * 2); q.f.scale.set(1, fl, 1); flameMat.emissiveIntensity = lerp(0.6, 2.2, tk); q.L.intensity = 9 * tk * fl * fade; q.f.visible = fade > 0.01; });
    },
  };
}

// ---------------------------------------------------------------- the plain recursion tree of ways(n)
/** nodes [{k, p, d}] in call order; layout by leaves. Returns {X, Y, S (block size), leaves}. */
export function layoutTree(nodes, o = {}) {
  const kids = nodes.map(() => []); nodes.forEach((n, i) => n.p >= 0 && kids[n.p].push(i));
  const gap = o.gap ?? 0.16, cx = o.cx ?? 0, top = o.top ?? 11, dy = o.dy ?? 0.62;
  const X = [], L = []; let leaf = 0;
  const go = (i) => { if (!kids[i].length) { X[i] = leaf++ * gap; L[i] = 1; return; } kids[i].forEach(go); X[i] = (X[kids[i][0]] + X[kids[i].at(-1)]) / 2; L[i] = kids[i].reduce((s, j) => s + L[j], 0); };
  go(0);
  const w = (leaf - 1) * gap;
  const DS = o.sizes ?? [0.95, 0.72, 0.5, 0.36, 0.26];
  return { kids, leaves: leaf, X: X.map((x) => x - w / 2 + cx), Y: nodes.map((n) => top - n.d * dy), S: nodes.map((n, i) => Math.min(DS[n.d] ?? 0.2, Math.max(0.16, L[i] * gap * 0.85))) };
}
/** One small block per call, with a thin rod to its parent. set(i, {x, y, z, s, color, fade}); rodSet(i, a, b, k, fade) */
export function callTree(W, n) {
  const P = W.P, geo = new THREE.BoxGeometry(1, 1, 1);
  const blocks = [...Array(n)].map(() => { const m = new THREE.Mesh(geo, std(P.raised, { r: 0.6, e: P.amber, ei: 0 })); m.castShadow = false; m.visible = false; W.scene.add(m); return m; });
  const rmat = new THREE.MeshBasicMaterial({ color: new THREE.Color(isDark(W) ? "#B8AFA4" : "#6B6560"), transparent: true, opacity: 0.6 });
  const rods = [...Array(n)].map(() => { const m = new THREE.Mesh(geo, rmat.clone()); m.visible = false; W.scene.add(m); return m; });
  const A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3();
  return {
    set(i, s) {
      const m = blocks[i], fade = s.fade ?? 1; m.visible = fade > 0.01; if (!m.visible) return;
      m.position.set(s.x, s.y, s.z ?? 0); m.scale.set(s.s, s.s * 0.8, s.s * 0.6);
      m.material.color.set(s.color ?? P.raised); m.material.opacity = fade; m.material.emissive.set(s.color ?? P.amber); m.material.emissiveIntensity = s.glow ?? 0.12;
    },
    rod(i, a, b, k = 1, fade = 1, r = 0.025) {
      const m = rods[i]; A.set(...a); B.set(...b); D.subVectors(B, A); const len = D.length() * clamp(k);
      m.visible = fade > 0.01 && len > 0.01; if (!m.visible) return;
      m.scale.set(r, r, len); m.position.copy(A).addScaledVector(D.normalize(), len / 2); m.lookAt(B); m.material.opacity = 0.6 * fade;
    },
  };
}

// ---------------------------------------------------------------- the courtyard grid (3 x 4 flagstones)
export const CT = { rows: 3, cols: 4, size: 1.7, gap: 0.12 };
export const ctX = (c) => (c - (CT.cols - 1) / 2) * (CT.size + CT.gap);
export const ctZ = (r) => (r - (CT.rows - 1) / 2) * (CT.size + CT.gap);
export function courtyard(W) {
  const P = W.P, dark = isDark(W), g = new THREE.Group(); W.scene.add(g);
  const add = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const stoneC = dark ? "#A88A66" : "#D3A873";
  const stones = [];
  for (let r = 0; r < CT.rows; r++) for (let c = 0; c < CT.cols; c++) {
    const m = add(new THREE.Mesh(new THREE.BoxGeometry(CT.size, 0.16, CT.size), std(stoneC, { r: 0.9, e: P.amber, ei: 0 })), ctX(c), 0.08, ctZ(r));
    stones.push(m);
  }
  // a mortar bed under the stones
  add(new THREE.Mesh(new THREE.BoxGeometry(CT.cols * (CT.size + CT.gap) + 0.3, 0.06, CT.rows * (CT.size + CT.gap) + 0.3), std(dark ? "#4E463D" : "#8C7B66")), 0, 0.03, 0);
  // walls around (back and sides), low so the camera sees in
  const wc = std(dark ? "#66625E" : "#7F7C78");
  const BW = CT.cols * (CT.size + CT.gap) + 2.6, BD = CT.rows * (CT.size + CT.gap) + 2.6;
  add(new THREE.Mesh(new THREE.BoxGeometry(BW, 2.2, 0.6), wc), 0, 1.1, -BD / 2);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.2, BD), wc), -BW / 2, 1.1, 0);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.2, BD), wc), BW / 2, 1.1, 0);
  for (let x = -BW / 2 + 0.3; x < BW / 2; x += 0.75) add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.6), std(dark ? "#4E4A46" : "#625F5B")), x, 2.4, -BD / 2);
  // the gate (top-left, in the back wall) and the well (bottom-right)
  const gate = add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.7, 0.2), std(dark ? "#1C1712" : "#3A2E25")), ctX(0), 0.85, -BD / 2 + 0.32);
  const well = new THREE.Group(); g.add(well); well.position.set(ctX(CT.cols - 1) + 2.05, 0, ctZ(CT.rows - 1) + 0.3);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.7, 20, 1, true), std(dark ? "#8A7A68" : "#B09A80", { side: THREE.DoubleSide })); ring.position.y = 0.35; ring.castShadow = true; well.add(ring);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.52, 20), new THREE.MeshStandardMaterial({ color: new THREE.Color(P.water), emissive: new THREE.Color(P.water), emissiveIntensity: 0.25, roughness: 0.1 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.5; well.add(water);
  for (const sx of [-1, 1]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 8), std("#5A4636")); post.position.set(sx * 0.6, 0.95, 0); post.castShadow = true; well.add(post); }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.5, 4), std(P.coral, { flat: true })); roof.position.y = 1.85; roof.rotation.y = Math.PI / 4; roof.castShadow = true; well.add(roof);
  const tags = stones.map(() => tag(W, "", { size: 76 }));
  return {
    group: g, stones, BD, BW, gate, well,
    /** s: { vals: [[..]], tint: [[..]], tintK: [[..]], plaqueEdge: [[..]], refDist } */
    set(t, s = {}) {
      for (let r = 0; r < CT.rows; r++) for (let c = 0; c < CT.cols; c++) {
        const k = r * CT.cols + c, m = stones[k];
        const tint = s.tint?.[r]?.[c], tk = clamp(s.tintK?.[r]?.[c] ?? 0);
        m.material.color.set(stoneC); if (tint) m.material.color.lerp(new THREE.Color(tint), tk);
        m.material.emissive.set(tint ?? P.amber); m.material.emissiveIntensity = (s.lit?.[r]?.[c] ?? 0) * 0.25;
        const v = s.vals?.[r]?.[c]; const has = v !== null && v !== undefined;
        if (has) text(tags[k], plaque(P, v, { edge: s.plaqueEdge?.[r]?.[c] ?? P.edge, color: s.plaqueColor?.[r]?.[c] ?? P.ink }));
        pin(W, tags[k], [ctX(c), 0.2, ctZ(r)], has ? (s.op?.[r]?.[c] ?? 1) : 0, { refDist: s.refDist ?? 12, scale: s.scale?.[r]?.[c] ?? 1, minPx: 44 });
      }
    },
  };
}

// ---------------------------------------------------------------- a painted nesting doll (callback to the Recursion film)
const PROF = [[0, 0], [0.4, 0], [0.47, 0.06], [0.52, 0.3], [0.5, 0.55], [0.44, 0.7], [0.36, 0.86], [0.33, 0.98], [0.37, 1.12], [0.36, 1.26], [0.28, 1.39], [0.14, 1.46], [0.001, 1.48]];
const WAIST = 0.7;
const lathe = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 40);
const LOW = lathe(PROF.filter(([, y]) => y <= WAIST)), UP = lathe(PROF.filter(([, y]) => y >= WAIST)), FULL = lathe(PROF);
export const PAINTS = { light: ["#8E4F86", "#C08A2B", "#3F6EA6", "#B9577A"], dark: ["#A0609A", "#C9962F", "#4F82C4", "#C9668A"] };
export const paintOf = (W, k) => PAINTS[isDark(W) ? "dark" : "light"][k % 4];
export function doll(W, paint, o = {}) {
  const g = new THREE.Group(); W.scene.add(g); const solid = !!o.solid;
  const mk = () => ({ body: std(paint, { r: 0.45 }), skin: std("#F1CFAE", { r: 0.6 }), apron: std(isDark(W) ? "#EFE6D6" : "#F6EEDF", { r: 0.6 }), ink: std("#2B1D16", { r: 0.5 }), cheek: std("#D9776A", { r: 0.6 }), hair: std("#5A3A22", { r: 0.7 }) });
  const ML = mk(), MU = solid ? ML : mk();
  const lowG = new THREE.Group(), upG = new THREE.Group(); g.add(lowG, upG);
  const addTo = (grp, m, x, y, z) => { m.position.set(x, y, z); m.castShadow = true; grp.add(m); return m; };
  if (solid) addTo(lowG, new THREE.Mesh(FULL, ML.body), 0, 0, 0); else { addTo(lowG, new THREE.Mesh(LOW, ML.body), 0, 0, 0); addTo(upG, new THREE.Mesh(UP, MU.body), 0, 0, 0); }
  const top = solid ? lowG : upG;
  const ap = addTo(lowG, new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), ML.apron), 0, 0.34, 0.36); ap.scale.set(0.3, 0.3, 0.18);
  const face = addTo(top, new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), MU.skin), 0, 1.13, 0.22); face.scale.set(0.22, 0.21, 0.16);
  const fringe = addTo(top, new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), MU.hair), 0, 1.16, 0.24); fringe.scale.set(0.2, 0.15, 0.13); fringe.rotation.x = 0.5;
  for (const sx of [-1, 1]) { addTo(top, new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), MU.ink), sx * 0.07, 1.13, 0.375); const ch = addTo(top, new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), MU.cheek), sx * 0.11, 1.07, 0.35); ch.scale.set(0.04, 0.035, 0.02); }
  if (!solid) { const sm = addTo(lowG, new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.012, 6, 40), ML.ink), 0, WAIST, 0); sm.rotation.x = Math.PI / 2; }
  const all = [...Object.values(ML), ...(solid ? [] : Object.values(MU))];
  return {
    group: g,
    set(s) {
      const fade = s.fade ?? 1, op = clamp(s.open ?? 0);
      g.visible = fade > 0.002; g.position.set(s.x ?? 0, s.y ?? 0, s.z ?? 0); g.scale.setScalar(s.s ?? 1); g.rotation.y = s.ry ?? 0;
      all.forEach((m) => (m.opacity = fade));
      upG.position.set(op * 0.25, op * 0.9, -op * 0.1); upG.rotation.z = -op * 0.6;
    },
  };
}

// ---------------------------------------------------------------- cast, satchel, tool card
/** The kit walker carries a lantern; in daylight hide it (lamp, arm, handle). */
export function lantern(w, on) { const ch = w.group.children; [ch[2], ch[3], ch[ch.length - 1]].forEach((m) => (m.visible = on)); return w; }
export function cast(W) { return { ta: tara(W), ar: arjun(W) }; }
export function satchel(W) {
  const g = new THREE.Group(); W.scene.add(g); const dark = isDark(W);
  const m = std(dark ? "#9A7046" : "#9A6A3E", { r: 0.7 }), f = std(dark ? "#7A5634" : "#7A5030", { r: 0.7 });
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.12), m); bag.castShadow = true; g.add(bag);
  const flapG = new THREE.Group(); flapG.position.set(0, 0.13, 0.06); g.add(flapG);
  const flap = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.16, 0.02), f); flap.position.set(0, -0.08, 0.01); flapG.add(flap);
  return { group: g, set(s) { const fade = s.fade ?? 1; g.visible = fade > 0.01; m.opacity = f.opacity = fade; g.position.set(s.x, s.y, s.z); g.scale.setScalar(s.scale ?? 1); flapG.rotation.x = -1.6 * clamp(s.open ?? 0); } };
}
export function toolCard(W) {
  const P = W.P;
  return tag(W, box(P, `${cap("tool · from the Recursion film", P.ink3, 30)}<div style="font-size:58px;font-weight:700;color:${P.ink};margin-top:4px">Recursion: <span style="color:${P.coralInk}">ask a smaller copy</span></div>`, { edge: P.coral, bw: 3 }), { size: 44 });
}
/** A position on stair i for a walker standing on it (y = the top of the stair). */
export const onStair = (i, dz = 0.1) => ({ x: stairX(i), y: stairTop(i) + 0.06, z: dz });
/** A hop between two stairs: position at progress u (0..1), with an arc. */
export function hopPos(a, b, u) {
  const x = lerp(stairX(a), stairX(b), u), y = lerp(stairTop(a), stairTop(b), u) + 0.06 + Math.sin(Math.PI * u) * (0.25 + 0.12 * Math.abs(b - a));
  return { x, y };
}
