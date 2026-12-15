// valley.js: film-only props and HUD pieces for the BFS & DFS film ("The Rumour and the Maze").
//   setup(ctx, o)          a cinematic studio, lit for both themes, with the eyebrow, backdrop and cue helper
//   meadow(W)              the valley ground (a grass field and a lane), mid-tone in light, mid-dark in dark
//   villageMap(W)          the ten students by their houses, friendship threads, rumour beads, hour badges (s01, s02, s11)
//   plot(W, rows, o)       one 5 x 7 plot of the signature: kind "field" (paddies that flood ring by ring) or "maze"
//                          (hedges, a gravel path, Arjun's string that unspools and winds back)
//   stageGrid(W, rows, o)  the Stage's grid on a paper board: cells with distances, walls, row and column digits, rings
//   queueRow(W, o)         the queue under the grid: cells slide in at the back and leave from the front (front / back pins)
//   graphView(W, o)        the DFS track's graph: stones, hedge paths, the string, discovery badges
//   plates(W, o)           the call stack as a pile of canteen plates
//   tools(W), counters(W), docked(W), cardHtml, cap     HUD pieces (as in the other lesson films)
import { THREE, E, ramp, win, lerp, clamp, tag, hud, pin, text, tile, bar, pill, studio, eyebrow, walker, frame as ring } from "./lib.js";
import { cinematic, backdrop, house } from "./cine.js";

export const dark = (W) => W.P.ink === "#F5F5F4";
export const paper = (W) => (dark(W) ? "#7A7168" : "#EFE6D6");
export const wood = (W) => (dark(W) ? "#6A5442" : "#9C7653");
export const woodTop = (W) => (dark(W) ? "#7E6650" : "#B88D63");
export const hedgeCol = (W) => (dark(W) ? "#3F7A55" : "#4F8A5B");
export const earth = (W) => (dark(W) ? "#7A6450" : "#9B7B5B");

/** Dark theme: warm key and fill, a lifted dusk sky and fog, and a mid-dark ground, so no frame reads as black. */
export function warmth(W) {
  if (W._warm) return;
  W._warm = true;
  const dome = W.scene.children.find((m) => m.isMesh && m.material?.uniforms?.top);
  if (!dark(W)) {
    const mood = W.mood;
    W.mood = (m = {}) => { mood(m); };
    W.floor.material.color = new THREE.Color("#B9B08A");
    return;
  }
  W.scene.add(new THREE.HemisphereLight(new THREE.Color("#FFE9D2"), new THREE.Color("#5A4636"), 0.95));
  const k = new THREE.DirectionalLight(new THREE.Color("#FFCF9A"), 1.35); k.position.set(-3, 8, 12); W.scene.add(k); W.scene.add(k.target);
  const f = new THREE.DirectionalLight(new THREE.Color("#C9D8F0"), 0.5); f.position.set(6, 4, 10); W.scene.add(f); W.scene.add(f.target);
  const mood = W.mood, lift = new THREE.Color("#4A443D"), topL = new THREE.Color("#2E3B4C"), horL = new THREE.Color("#7A6250");
  W.mood = (m = {}) => {
    mood(m); W.scene.fog.color.lerp(lift, 0.55);
    if (dome) { dome.material.uniforms.top.value.lerp(topL, 0.6); dome.material.uniforms.hor.value.lerp(horL, 0.5); }
  };
  W.floor.material.color = new THREE.Color("#66604C");
}

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }), { fogNear: o.fogNear ?? 40, fogFar: o.fogFar ?? 170 });
  warmth(W);
  const info = ctx.info, cue = info.cues;
  return {
    W, P: W.P, info, DUR: info.dur, c: (k, d = 1e9) => cue[k] ?? d, brow: eyebrow(W, info.index, info.title, "BFS & DFS"),
    bd: backdrop(W, { seed: o.seed ?? 18, village: o.village ?? true, z: o.vz ?? -13, cx: o.cx ?? 0 }),
  };
}

export function arc(a, b, k, h = 1.2) {
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + h * Math.sin(Math.PI * k), lerp(a[2], b[2], k)];
}

/** The valley ground: a grass field with an earth lane. set({fade}) */
export function meadow(W, o = {}) {
  const dk = dark(W);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(o.w ?? 60, o.d ?? 30), new THREE.MeshStandardMaterial({ color: new THREE.Color(dk ? "#5C6B4B" : "#9DB07C"), roughness: 1 }));
  grass.rotation.x = -Math.PI / 2; grass.position.set(o.x ?? 0, 0.004, o.z ?? -3); grass.receiveShadow = true; W.scene.add(grass);
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(o.w ?? 60, 2.2), new THREE.MeshStandardMaterial({ color: new THREE.Color(dk ? "#7C6A56" : "#C9B28E"), roughness: 1 }));
  lane.rotation.x = -Math.PI / 2; lane.position.set(o.x ?? 0, 0.006, o.laneZ ?? 4.2); lane.receiveShadow = true; W.scene.add(lane);
  return { grass, lane, set(s = {}) { grass.visible = lane.visible = (s.fade ?? 1) > 0.01; if (s.laneZ !== undefined) lane.position.z = s.laneZ; } };
}

/** A curved cord from a to b, sagging (h < 0) or arching (h > 0). Geometry is rebuilt only when it changes. */
export function cord(W, o = {}) {
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.color ?? W.P.ink3), roughness: 0.6, transparent: true, emissive: new THREE.Color(o.color ?? W.P.ink3), emissiveIntensity: 0.1 });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat); W.scene.add(mesh);
  let key = "";
  return {
    mesh,
    set(a, b, s = {}) {
      const fade = s.fade ?? 1; mesh.visible = fade > 0.01; if (!mesh.visible) return;
      const h = s.h ?? 0, r = s.r ?? 0.035, k = clamp(s.k ?? 1);
      const kk = [...a, ...b, h, r, k].map((v) => v.toFixed(3)).join(",");
      if (kk !== key) {
        key = kk; mesh.geometry.dispose();
        const m = new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + h, (a[2] + b[2]) / 2);
        const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), m, new THREE.Vector3(...b));
        const pts = curve.getPoints(24).slice(0, Math.max(2, Math.round(24 * k) + 1));
        mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 6, false);
      }
      mat.opacity = fade; if (s.color) { mat.color.set(s.color); mat.emissive.set(s.color); }
      mat.emissiveIntensity = s.glow ?? 0.1;
    },
    at(a, b, h, k) { return arc(a, b, k, h); },
  };
}

/** A string (tube) through a list of points; rebuilt only when the points change. */
export function string(W, o = {}) {
  const col = new THREE.Color(o.color ?? W.P.amber);
  const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35, roughness: 0.5, transparent: true });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat); mesh.castShadow = true; W.scene.add(mesh);
  let key = "";
  return {
    set(pts, s = {}) {
      const fade = s.fade ?? 1; mesh.visible = fade > 0.01 && pts.length >= 2; if (!mesh.visible) return;
      const kk = pts.map((p) => p.map((v) => v.toFixed(3)).join(",")).join(";");
      if (kk !== key) {
        key = kk; mesh.geometry.dispose();
        const path = new THREE.CurvePath();
        for (let i = 0; i + 1 < pts.length; i++) path.add(new THREE.LineCurve3(new THREE.Vector3(...pts[i]), new THREE.Vector3(...pts[i + 1])));
        mesh.geometry = new THREE.TubeGeometry(path, Math.max(8, pts.length * 6), s.r ?? 0.06, 8, false);
      }
      mat.opacity = fade; if (s.color) { mat.color.set(s.color); mat.emissive.set(s.color); }
    },
  };
}

// ================================================================ the village map (s01, s02, s11)
// Layout only (not shown as numbers): where the ten students stand. 0 starts the rumour; 5 is Tara; 8 is Arjun.
export const SPOTS = [[-0.5, 0.8], [-3.6, -0.6], [1.0, -2.0], [2.8, 1.6], [-6.6, 0.4], [-2.6, -3.4], [3.6, -2.8], [5.8, 0.2], [-8.8, -2.2], [7.4, -3.0]];
const COATS = ["#8A93A3", "#A08C78", "#7F978B", "#9C8AA0", "#B0A27E", "#7E8FA8", "#A07F7F", "#8FA07E"];
const ROOFS = ["#CC5A37", "#D99B26", "#8C6A56", "#9A7B4F", "#B4694A"];

/** set({fade, people, houses, threads, heard: per node 0..1, beads: [[u, v, k]], badges: per node op, hour: [..], glow, lit: per edge}) */
export function villageMap(W, D, o = {}) {
  const P = W.P, n = SPOTS.length;
  const hs = SPOTS.map((_, i) => house(W, { roof: ROOFS[i % ROOFS.length] }));
  const ppl = SPOTS.map((_, i) => i === D.tara ? walker(W, P.teal, { name: "Tara", scarf: P.amber, lantern: o.lantern ?? false }) : i === D.arjun ? walker(W, P.indigo, { name: "Arjun", scarf: P.coral, lantern: o.lantern ?? false }) : walker(W, COATS[i % COATS.length], { lantern: false, scarf: ["#C9B79C", "#9DB5A8", "#B9A6C4"][i % 3] }));
  const th = D.edges.map(() => cord(W, { color: dark(W) ? "#D9CBB3" : "#6E5847" }));
  const beadMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.amber), emissive: new THREE.Color(P.amber), emissiveIntensity: 1.2, roughness: 0.3, transparent: true });
  const beads = D.edges.map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), beadMat); W.scene.add(m); return m; });
  const halo = SPOTS.map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(P.amber), transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; W.scene.add(m); return m; });
  const badge = SPOTS.map(() => tag(W, "", { font: "mono", size: 48, weight: 700, color: P.ink }));
  const nodes = SPOTS.map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.18, 40), new THREE.MeshStandardMaterial({ color: new THREE.Color(paper(W)), roughness: 0.7, transparent: true })); m.castShadow = true; W.scene.add(m); return m; });
  const head = (i) => [SPOTS[i][0], 1.45, SPOTS[i][1] + 0.9];
  return {
    head, spot: (i) => [SPOTS[i][0], 0, SPOTS[i][1] + 0.9],
    set(s = {}) {
      const fade = s.fade ?? 1, pf = (s.people ?? 1) * fade, hf = (s.houses ?? 1) * fade, nf = s.nodes ?? 0;
      SPOTS.forEach(([x, z], i) => {
        hs[i].set({ x: x + 0.3, z: z - 1.1, s: 0.95, ry: (i % 3 - 1) * 0.25, glow: s.glow ?? 0, fade: hf });
        const heard = clamp(s.heard?.[i] ?? 0);
        const hop = s.hop?.[i] ?? 0;
        ppl[i].set({ x, z: z + 0.9, face: x < 0 ? 1 : -1, scale: i === D.tara || i === D.arjun ? 1.55 : 1.35, fade: pf, refDist: s.refDist ?? 14, hop, glow: s.glow ?? 0, nameOp: s.names ?? 1 });
        halo[i].position.set(x, 0.03, z + 0.9); halo[i].material.opacity = 0.75 * heard * pf * (s.halo ?? 1); halo[i].visible = heard * pf > 0.01;
        halo[i].scale.setScalar(1 + 0.25 * Math.sin(Math.PI * clamp(s.pulse?.[i] ?? 0)));
        halo[i].material.color.set(i === (s.starter ?? -1) ? P.coral : P.amber);
        const bo = (s.badges?.[i] ?? 0) * fade;
        if (bo > 0.01 && s.hour) text(badge[i], `<span style="display:inline-block;background:${P.raised};border:3px solid ${i === (s.starter ?? -1) ? P.coral : P.amber};border-radius:999px;padding:0 16px;min-width:56px;text-align:center">${s.hour[i]}</span>`);
        pin(W, badge[i], [x, (i === D.tara || i === D.arjun ? 2.05 : 1.85) + (s.badgeY ?? 0), z + 0.9], bo, { refDist: s.refDist ?? 14 });
        nodes[i].position.set(x, 0.09, z + 0.9); nodes[i].material.opacity = nf; nodes[i].visible = nf > 0.01;
        if (s.nodeTint?.[i]) nodes[i].material.color.set(s.nodeTint[i]); else nodes[i].material.color.set(paper(W));
      });
      D.edges.forEach(([a, b], e) => {
        const lit = clamp(s.lit?.[e] ?? 0), tf = (s.threads ?? 1) * fade;
        const flat = clamp(s.flat ?? 0);
        const A = lerp(1.25, 0.2, flat), Ap = [SPOTS[a][0], A, SPOTS[a][1] + 0.9], Bp = [SPOTS[b][0], A, SPOTS[b][1] + 0.9];
        th[e].set(Ap, Bp, { fade: tf, h: lerp(0.5, 0, flat), r: lerp(0.03, 0.06, flat), color: lit > 0.5 ? P.amber : (s.threadColor ?? (dark(W) ? "#D9CBB3" : "#6E5847")), glow: 0.1 + 0.5 * lit, k: s.draw?.[e] ?? 1 });
        const bk = s.beads?.[e];
        if (bk !== undefined && bk > 0 && bk < 1) {
          const from = s.dir?.[e] ? Bp : Ap, to = s.dir?.[e] ? Ap : Bp;
          const p = arc(from, to, E.inOut(bk), 0.5);
          beads[e].position.set(...p); beads[e].visible = true;
        } else beads[e].visible = false;
      });
    },
  };
}

// ================================================================ the signature plots (s03): a rice field and a hedge maze
/** rows: ["S..#...", ...]. kind "field" or "maze". set(t, s): ring arrival times, walk position, etc. */
export function plot(W, rows, o = {}) {
  const P = W.P, R = rows.length, C = rows[0].length, cs = o.cs ?? 1.15, cx = o.cx ?? 0, cz = o.cz ?? 0, dk = dark(W);
  const X = (c) => cx + (c - (C - 1) / 2) * cs, Z = (r) => cz + (r - (R - 1) / 2) * cs;
  const base = bar(W, { w: C * cs + 0.5, d: R * cs + 0.5 });
  const cells = [], walls = [], labels = [], ripples = [];
  const isField = o.kind === "field";
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const wall = rows[r][c] === "#";
    if (wall) {
      walls.push({ r, c, m: tile(W, null, { w: cs * 0.98, h: isField ? 0.6 : 1.05, d: cs * 0.98 }) });
    } else {
      const mud = tile(W, null, { w: cs * 0.9, h: 0.12, d: cs * 0.9 });
      let water = null;
      if (isField) {
        const col = new THREE.Color(P.water);
        const wm = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.25, roughness: 0.12, metalness: 0.1, transparent: true, depthWrite: false });
        water = new THREE.Mesh(new THREE.BoxGeometry(cs * 0.88, 1, cs * 0.88), wm); W.scene.add(water);
        const rp = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(dk ? "#CFE6FF" : "#FFFFFF"), transparent: true, depthWrite: false, side: THREE.DoubleSide }));
        rp.rotation.x = -Math.PI / 2; W.scene.add(rp); ripples.push({ r, c, m: rp });
      }
      cells.push({ r, c, key: `${r},${c}`, mud, water });
      labels.push({ key: `${r},${c}`, el: tag(W, "", { font: "mono", size: o.size ?? 52, weight: 700, color: isField || dk ? "#FFFFFF" : P.ink, style: isField || dk ? "text-shadow:0 2px 6px rgba(0,0,0,.6)" : "" }) });
    }
  }
  // sprigs of rice on the dykes / tufts on the hedges for texture
  const tag0 = o.endLabel ? pill(W, o.endLabel, { size: 44, color: P.foundInk }) : null;
  const startTag = o.startLabel ? pill(W, o.startLabel, { size: 44, color: P.coralInk }) : null;
  return {
    X, Z, R, C, cs,
    pos: (key) => { const [r, c] = key.split(",").map(Number); return [X(c), 0, Z(r)]; },
    /** s: {fade, arrive: {key: t}, t, num: bool, walk: {key: tint}, labels: {key: text}, endOp, startOp, tint: {key: color}} */
    set(t, s = {}) {
      const fade = s.fade ?? 1;
      base.set({ x: cx, y: 0, z: cz, h: 0.08, fade, color: isField ? earth(W) : (dk ? "#6E6253" : "#B9A88A") });
      walls.forEach(({ r, c, m }) => m.set({ x: X(c), y: 0.08, z: Z(r), fade, tint: isField ? (dk ? "#5E4636" : "#7A5A3E") : hedgeCol(W), tintK: 1, scale: 1 }));
      cells.forEach(({ key, r, c, mud, water }, i) => {
        const at = s.arrive?.[key], k = at === undefined ? 0 : ramp(t, at, 0.7, E.out);
        const tint = s.tint?.[key];
        mud.set({ x: X(c), y: 0.06, z: Z(r), fade, tint: tint ?? (isField ? (dk ? "#7C8A55" : "#B4C27A") : (dk ? "#9A8B76" : "#D8CBB0")), tintK: 1 });
        if (water) {
          const h = 0.02 + 0.2 * k;
          water.scale.set(1, h, 1); water.position.set(X(c), 0.18 + h / 2, Z(r)); water.visible = k > 0.01 && fade > 0.01;
          const pulse = at === undefined ? 0 : Math.sin(Math.PI * clamp((t - at) / 0.9));
          water.material.opacity = (0.72 + 0.2 * pulse) * fade;
          water.material.emissiveIntensity = 0.25 + 0.9 * pulse * (s.flash ?? 1);
          const rp = ripples[i]; const age = at === undefined ? -1 : (t - at) / 1.4;
          rp.m.visible = age > 0 && age < 1 && fade > 0.01; if (rp.m.visible) { rp.m.position.set(X(c), 0.42, Z(r)); rp.m.scale.setScalar(0.3 * cs + 0.25 * age * cs); rp.m.material.opacity = 0.45 * (1 - age) * fade; }
        }
        const L = labels[i], txt = s.labels?.[key];
        if (txt !== undefined && txt !== null && txt !== "") text(L.el, String(txt));
        const lo = txt === undefined || txt === null || txt === "" ? 0 : (s.labelOp?.[key] ?? (at === undefined ? 1 : ramp(t, at + 0.1, 0.35))) * fade;
        pin(W, L.el, [X(c), 0.45, Z(r)], lo, { refDist: s.refDist ?? 16 });
      });
      if (tag0) pin(W, tag0, [X(C - 1), 0.5, Z(R - 1) + cs * 0.95], (s.endOp ?? 0) * fade, { refDist: s.refDist ?? 16 });
      if (startTag) pin(W, startTag, [X(0), 0.5, Z(0) - cs * 0.95], (s.startOp ?? 0) * fade, { refDist: s.refDist ?? 16 });
    },
  };
}

/** The stack path at each step of a DFS walk (walk = cells stood on, backtracks included). */
export function walkPaths(walk) {
  const out = [], path = [];
  walk.forEach((k) => {
    const i = path.indexOf(k);
    if (i >= 0) path.length = i + 1; else path.push(k);
    out.push([...path]);
  });
  return out;
}

/** A ball of string (amber sphere with a few wound bands). */
export function ball(W) {
  const col = new THREE.Color(W.P.amber);
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.3, roughness: 0.6, transparent: true }));
  const bands = [0, 1, 2].map((i) => { const b = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 6, 24), m.material); b.rotation.set(i * 1.1, i * 0.7, 0); m.add(b); return b; });
  m.castShadow = true; W.scene.add(m);
  return { set(s) { m.position.set(s.x, s.y ?? 0.6, s.z); m.visible = (s.fade ?? 1) > 0.01; m.material.opacity = s.fade ?? 1; m.rotation.y = s.spin ?? 0; m.scale.setScalar(s.scale ?? 1); } };
}

/** A flat square outline lying on the ground (four glowing rails). set({x, z, w, d, y, fade, color, r}) */
export function outline(W, o = {}) {
  const col = new THREE.Color(o.color ?? W.P.coral);
  const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.45, roughness: 0.4, transparent: true });
  const g = new THREE.BoxGeometry(1, 1, 1);
  const rails = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(g, mat); W.scene.add(m); return m; });
  return {
    set(s = {}) {
      const f = s.fade ?? 1, x = s.x ?? 0, z = s.z ?? 0, w = s.w ?? 1, d = s.d ?? 1, y = s.y ?? 0.1, r = s.r ?? 0.11;
      if (s.color) { mat.color.set(s.color); mat.emissive.set(s.color); }
      mat.opacity = f; rails.forEach((m) => (m.visible = f > 0.01));
      rails[0].scale.set(w + r, r, r); rails[0].position.set(x, y, z - d / 2);
      rails[1].scale.set(w + r, r, r); rails[1].position.set(x, y, z + d / 2);
      rails[2].scale.set(r, r, d + r); rails[2].position.set(x - w / 2, y, z);
      rails[3].scale.set(r, r, d + r); rails[3].position.set(x + w / 2, y, z);
    },
  };
}

// ================================================================ the Stage grid (s04, s05, s07, s09, s11) and the queue
/**
 * stageGrid: cells (paper tiles) on a board, walls as dark stone blocks, row / column digits.
 * set(s): {fade, vals: rows of values (number, "S", "E", "#", null), tint {key: color}, rings [{key, color}], refDist, digits}
 */
export function stageGrid(W, rows, o = {}) {
  const P = W.P, R = rows.length, C = rows[0].length, cs = o.cs ?? 1.6, cx = o.cx ?? 0, cz = o.cz ?? 0, dk = dark(W);
  const X = (c) => cx + (c - (C - 1) / 2) * cs, Z = (r) => cz + (r - (R - 1) / 2) * cs;
  const board = bar(W, { w: C * cs + 0.7, d: R * cs + 0.7 });
  const tiles = [], labels = [];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    tiles.push({ r, c, key: `${r},${c}`, m: tile(W, null, { w: cs * 0.9, h: 0.22, d: cs * 0.9 }), wall: tile(W, null, { w: cs * 0.9, h: 0.5, d: cs * 0.9 }) });
    labels.push(tag(W, "", { font: "mono", size: o.size ?? 66, weight: 700, color: P.ink }));
  }
  const rl = [...Array(R)].map((_, r) => tag(W, String(r), { font: "mono", size: 50, weight: 700, color: P.ink2 }));
  const cl = [...Array(C)].map((_, c) => tag(W, String(c), { font: "mono", size: 50, weight: 700, color: P.ink2 }));
  const rings = [...Array(4)].map(() => outline(W));
  return {
    X, Z, R, C, cs,
    pos: (key) => { const [r, c] = key.split(",").map(Number); return [X(c), 0.4, Z(r)]; },
    set(s = {}) {
      const fade = s.fade ?? 1, rd = s.refDist ?? 14, vals = s.vals ?? rows.map((row) => [...row].map((ch) => (ch === "." ? null : ch)));
      board.set({ x: cx, y: 0, z: cz, h: 0.12, fade: fade * (s.boardFade ?? 1), color: dk ? "#5E5246" : "#8C7A66" });
      tiles.forEach(({ r, c, key, m, wall }, i) => {
        const v = vals[r][c], isWall = v === "#" || rows[r][c] === "#";
        const show = (s.show?.[key] ?? 1) * fade;
        const tint = s.tint?.[key];
        const lift = s.lift?.[key] ?? 0;
        m.set({ x: X(c), y: 0.12 + lift, z: Z(r), fade: isWall ? 0 : show, tint: tint ?? paper(W), tintK: tint ? (dk ? 0.85 : 0.75) : 1 });
        wall.set({ x: X(c), y: 0.12, z: Z(r), fade: isWall ? show * (s.wallFade ?? 1) : 0, tint: dk ? "#2E2A26" : "#4A4540", tintK: 1, edge: s.wallEdge?.[key] });
        const txt = isWall ? "" : v === null || v === undefined ? "" : String(v);
        if (txt) text(labels[i], txt);
        const col = s.labelColor?.[key] ?? (dk ? P.ink : v === "S" ? P.coralInk : v === "E" ? P.foundInk : P.ink);
        labels[i].style.color = col;
        pin(W, labels[i], [X(c), 0.36 + lift, Z(r)], txt ? show * (s.labelOp?.[key] ?? 1) : 0, { refDist: rd, scale: s.labelScale?.[key] ?? 1 });
      });
      const dg = (s.digits ?? 1) * fade;
      rl.forEach((el, r) => pin(W, el, [X(0) - cs * 0.9, 0.15, Z(r)], dg, { refDist: rd, minPx: 46 }));
      cl.forEach((el, c) => pin(W, el, [X(c), 0.15, Z(0) - cs * 0.9], dg, { refDist: rd, minPx: 46 }));
      rings.forEach((rg, q) => {
        const RG = (s.rings || [])[q];
        if (!RG) return rg.set({ x0: 0, x1: 1, fade: 0 });
        const [r, c] = RG.key.split(",").map(Number);
        rg.set({ x: X(c), z: Z(r), w: cs * 1.02, d: cs * 1.02, y: 0.36 + (s.lift?.[RG.key] ?? 0), fade: (RG.fade ?? 1) * fade, color: RG.color ?? P.coral });
      });
    },
  };
}

/**
 * The queue: a trough of slots; items are cells ("r,c") that slide. set(s): {fade, items: [...], prev: [...], p (0..1 since change),
 * from: key -> [x,y,z] (where a joining cell flies from), leave: key -> [x,y,z] (where a popped cell flies to), tint {key}}
 */
export function queueRow(W, o = {}) {
  const P = W.P, n = o.n ?? 4, gap = o.gap ?? 1.7, cx = o.cx ?? 0, z = o.z ?? 4, y = o.y ?? 0.1, dk = dark(W);
  const SX = (i) => cx + (i - (n - 1) / 2) * gap;
  const trough = bar(W, { w: n * gap + 0.5, d: 1.5 }), lip = bar(W, { w: n * gap + 0.7, d: 0.2 });
  const pool = {};
  const keys = o.keys ?? [];
  keys.forEach((k) => (pool[k] = { m: tile(W, null, { w: gap * 0.82, h: 0.3, d: 1.1 }), el: tag(W, k, { font: "mono", size: 56, weight: 700, color: P.ink }) }));
  const front = pill(W, "front", { size: 44, color: dk ? P.teal : "#17665A" }), back = pill(W, "back", { size: 44, color: P.indigo });
  const lab = pill(W, o.label ?? "queue", { size: 44, color: P.ink2 });
  return {
    SX,
    set(s = {}) {
      const fade = s.fade ?? 1, rd = s.refDist ?? 14, items = s.items ?? [], prev = s.prev ?? items, p = E.inOut(clamp(s.p ?? 1));
      trough.set({ x: cx, y: 0, z, h: y, fade, color: dk ? "#5A4C40" : "#A88E72" });
      lip.set({ x: cx, y: 0, z: z + 0.8, h: y + 0.12, fade, color: woodTop(W) });
      Object.entries(pool).forEach(([k, it]) => {
        const i = items.indexOf(k), j = prev.indexOf(k);
        let pos = null, f = 0;
        if (i >= 0 && j >= 0) { pos = [lerp(SX(j), SX(i), p), y, z]; f = 1; }
        else if (i >= 0) { const fr = s.from?.[k] ?? [SX(i), y + 2, z]; pos = arc(fr, [SX(i), y, z], p, 1.2); f = clamp(p * 3); }
        else if (j >= 0 && p < 1) { const to = s.leave?.[k] ?? [SX(j), y + 2, z - 2]; pos = arc([SX(j), y, z], to, p, 1.0); f = 1 - clamp((p - 0.7) / 0.3); }
        const tint = s.tint?.[k];
        if (pos) it.m.set({ x: pos[0], y: pos[1], z: pos[2], fade: f * fade, tint: tint ?? paper(W), tintK: tint ? 0.75 : 1 });
        else it.m.set({ fade: 0 });
        pin(W, it.el, pos ? [pos[0], pos[1] + 0.32, pos[2]] : [0, -50, 0], pos ? f * fade : 0, { refDist: rd });
      });
      const nI = items.length;
      const one = nI === 1;
      pin(W, front, [SX(0), 0.1, z + 1.25], (nI ? 1 : 0) * fade * (s.ptrOp ?? 1), { refDist: rd, ax: one ? -100 : -50, dx: one ? -6 : 0 });
      pin(W, back, [SX(Math.max(0, nI - 1)), 0.1, z + 1.25], (nI ? 1 : 0) * fade * (s.ptrOp ?? 1), { refDist: rd, ax: one ? 0 : -50, dx: one ? 6 : 0 });
      pin(W, lab, [SX(0) - gap * 0.95, 0.2, z], fade * (s.labelOp ?? 1), { refDist: rd, ax: -100 });
    },
  };
}

// ================================================================ the DFS graph (s06)
/** nodes: {id: {col,row}}; set(s): {fade, tint {id}, badges {id: "#1"}, edgeTint {"n0-n1": color}, refDist} */
export function graphView(W, nodes, edges, o = {}) {
  const P = W.P, dk = dark(W), sx = o.sx ?? 3.2, sz = o.sz ?? 2.2, cx = o.cx ?? 0, cz = o.cz ?? 0;
  const ids = Object.keys(nodes);
  const pos = (id) => [cx + (nodes[id].col - 1.5) * sx, 0, cz + (nodes[id].row - 1) * sz];
  const stones = ids.map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.36, 40), new THREE.MeshStandardMaterial({ color: new THREE.Color(paper(W)), roughness: 0.7, transparent: true })); m.castShadow = true; m.receiveShadow = true; W.scene.add(m); return m; });
  const lab = ids.map((id) => tag(W, id.slice(1), { font: "mono", size: 64, weight: 700, color: P.ink }));
  const bdg = ids.map(() => pill(W, "", { size: 44, color: P.amberInk }));
  const paths = edges.map(() => cord(W, { color: dk ? "#B9A88A" : "#8C7A66" }));
  return {
    pos,
    set(s = {}) {
      const fade = s.fade ?? 1, rd = s.refDist ?? 14;
      ids.forEach((id, i) => {
        const p = pos(id), tint = s.tint?.[id];
        stones[i].position.set(p[0], 0.18 + (s.lift?.[id] ?? 0), p[2]);
        stones[i].material.color.set(tint ?? paper(W)).multiplyScalar(dk ? 1 : 0.8); stones[i].material.opacity = fade; stones[i].visible = fade > 0.01;
        pin(W, lab[i], [p[0], 0.4 + (s.lift?.[id] ?? 0), p[2]], fade, { refDist: rd });
        const b = s.badges?.[id];
        if (b) text(bdg[i], b);
        pin(W, bdg[i], [p[0], 0.2, p[2] + 1.05], b ? fade * (s.badgeOp ?? 1) : 0, { refDist: rd });
      });
      edges.forEach(([a, b], e) => {
        const A = pos(`n${a}`), B = pos(`n${b}`), key = `n${a}-n${b}`;
        const col = s.edgeTint?.[key];
        paths[e].set([A[0], 0.08, A[2]], [B[0], 0.08, B[2]], { fade: fade * (s.edgeFade?.[key] ?? 1), h: 0, r: col ? 0.09 : 0.07, color: col ?? (dk ? "#B9A88A" : "#8C7A66"), glow: col ? 0.35 : 0.05 });
      });
    },
  };
}

/** The call stack as a pile of plates; items bottom to top. set(s): {fade, items: [...], labels: v => text, x, z, top tint} */
export function plates(W, o = {}) {
  const P = W.P, n = o.n ?? 6, dk = dark(W);
  const mat = () => new THREE.MeshStandardMaterial({ color: new THREE.Color(dk ? "#D8D2C8" : "#E9E4DA").multiplyScalar(dk ? 1 : 0.82), roughness: 0.4, transparent: true });
  const ps = [...Array(n)].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.7, 0.16, 48), mat()); m.castShadow = true; W.scene.add(m); return m; });
  const labs = [...Array(n)].map(() => tag(W, "", { font: "mono", size: 46, weight: 700, color: P.ink, style: `background:${dk ? "rgba(18,17,16,.75)" : "rgba(255,255,255,.85)"};padding:0 14px;border-radius:10px` }));
  const table = bar(W, { w: 3.2, d: 2.4 });
  const cap = pill(W, o.title ?? "call stack", { size: 44, color: P.ink2 });
  return {
    set(s = {}) {
      const fade = s.fade ?? 1, x = s.x ?? 6, z = s.z ?? 0, items = s.items ?? [], rd = s.refDist ?? 14, th = o.th ?? 0.36, y0 = 0.95;
      table.set({ x, y: 0, z, h: 0.9, fade, color: wood(W) });
      const inc = s.incoming; // {v, k, dir: "push" | "pop"}
      ps.forEach((m, i) => {
        let on = i < items.length, y = y0 + 0.08 + i * th, v = items[i];
        let f = on ? 1 : 0;
        if (inc && inc.dir === "push" && i === items.length - 1) { y += (1 - E.out(clamp(inc.k))) * 1.6; f = clamp(inc.k * 3); }
        if (inc && inc.dir === "pop" && i === items.length) { on = true; v = inc.v; y += E.in(clamp(inc.k)) * 1.6; f = 1 - clamp((inc.k - 0.6) / 0.4); }
        m.position.set(x, y, z); m.visible = on && f * fade > 0.01; m.material.opacity = f * fade;
        const top = i === items.length - 1 && !(inc && inc.dir === "pop");
        m.material.color.set(top && s.topTint ? s.topTint : (dk ? "#D8D2C8" : "#BFB9B0"));
        if (on) text(labs[i], (s.label ?? ((q) => q))(v));
        pin(W, labs[i], [x + 1.05, y + 0.05, z + 0.2], on && !s.noLabels ? f * fade : 0, { refDist: rd, ax: 0 });
      });
      pin(W, cap, [x, y0 + 0.05, z + 1.55], fade * (s.capOp ?? 1), { refDist: rd });
    },
  };
}

// ================================================================ HUD pieces
/** The three tools: big centre card, then a compact pill in Tara's satchel (bottom left). draw(t, [t0, t1, t2], o) */
export function tools(W) {
  const P = W.P;
  const NAMES = [["Graph", "things joined by links", P.amber], ["Queue", "first in, first out", P.teal], ["Stack", "last in, first out", P.indigo]];
  const big = NAMES.map(([n, s]) => tag(W, `<div style="text-align:center;background:${P.raised};border:3px solid ${P.coral};border-radius:20px;padding:18px 40px;box-shadow:0 18px 50px rgba(0,0,0,.2)">
    <div style="font-size:30px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:${P.ink3}">a tool you need</div>
    <div style="font-size:76px;font-weight:700;color:${P.ink};margin-top:2px">${n}</div>
    <div style="font-size:48px;font-weight:550;color:${P.ink2}">${s}</div></div>`, { size: 40 }));
  const small = NAMES.map(([n, , col]) => tag(W, `<div style="display:flex;align-items:center;gap:14px;background:${P.raised};border:2px solid ${P.coral};border-radius:14px;padding:8px 20px;box-shadow:0 10px 30px rgba(0,0,0,.18)">
    <span style="display:inline-block;width:30px;height:26px;border-radius:6px 6px 10px 10px;background:${col}"></span>
    <span style="font-size:44px;font-weight:650;color:${P.ink}">${n}</span></div>`, { size: 40 }));
  return (t, ts, o = {}) => {
    const hold = o.hold ?? 2.6;
    ts.forEach((t0, i) => {
      const k = ramp(t, t0, 0.5, E.outBack), drop = ramp(t, t0 + hold, 0.7, E.inOut);
      const sx = 60 + i * 290;
      hud(big[i], lerp(960, sx + 120, drop), lerp(o.y ?? 520, 990, drop), clamp(k) * (1 - ramp(t, t0 + hold + 0.5, 0.2)) * (o.always ? 0 : 1), { ax: -50, ay: -50, scale: lerp(0.9, 1, k) * lerp(1, 0.3, drop) });
      const on = o.always ? 1 : ramp(t, t0 + hold + 0.55, 0.25);
      hud(small[i], sx, 1020, on * (o.op ?? 1), { ax: 0, ay: -100, scale: 1 + 0.12 * Math.sin(Math.PI * clamp((t - t0 - hold - 0.55) / 0.4)) * (o.always ? 0 : 1) });
    });
  };
}

export const cardHtml = (P, inner, o = {}) => `<div style="text-align:${o.align ?? "center"};background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:18px;padding:${o.pad ?? "14px 36px"};box-shadow:0 18px 50px rgba(0,0,0,.18)">${inner}</div>`;
export const cap = (P, s) => `<div style="font-size:30px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3}">${s}</div>`;

export function counters(W) {
  const P = W.P, el = tag(W, "", { size: 40 });
  return (rows, op, o = {}) => {
    text(el, `<div style="background:${P.raised};border:2px solid ${o.edge ?? P.rule};border-radius:18px;padding:12px 30px 16px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:left;min-width:${o.minW ?? 280}px">${rows.map(([l, v, col], i) =>
      `<div style="font-size:30px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3};margin-top:${i ? 8 : 0}px">${l}</div><div style="font-family:'JetBrains Mono',monospace;font-size:${o.vsize ?? 76}px;font-weight:700;color:${col ?? P.ink};line-height:1.05">${v}</div>`).join("")}</div>`);
    hud(el, o.x ?? 1830, o.y ?? 170, op, { ax: o.ax ?? -100, ay: 0, scale: o.scale ?? 1 });
  };
}

export function docked(W) {
  const el = tag(W, "", { size: 40 });
  return (html, x, y, op, o = {}) => { text(el, html); hud(el, x, y, op, { ax: o.ax ?? -50, ay: o.ay ?? 0, scale: o.scale ?? 1 }); };
}

/** A big title (Fraunces) with a small eyebrow. */
export function titleCard(W, theme, kicker, big) {
  const P = W.P;
  return tag(W, `<div style="text-align:center"><div style="font-size:30px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${P.ink3}">${kicker}</div><div style="font-family:Fraunces,Georgia,serif;font-size:128px;font-weight:600;letter-spacing:-0.02em;color:${P.ink};text-shadow:0 2px 24px ${theme === "dark" ? "rgba(0,0,0,.6)" : "rgba(255,255,255,.7)"}">${big}</div></div>`, { size: 40 });
}
