// valley.js: film-only props and HUD pieces for the Graphs film ("The Course Map").
//   setup(ctx, o)            a cinematic studio on the valley meadow, eyebrow and cue helper
//   meadow(W)                the green valley floor (mid-tone, so nodes and roads stand out in grayscale)
//   village(W, o)            one village = one node: a round plaza, a few paper houses, a lantern and a big number
//   road(W, a, b, o)         a stone road from a to b that draws itself; an arrowhead when it is one-way
//   locks(W)                 padlocks on a village gate: one per arrow pointing in (indegree)
//   graphView(W, g, o)       villages + roads + badges + locks for a trace graph {nodes:[{i,label,col,row}], edges, directed}
//   row(W, label)            a docked HUD row of cells (queue, order, list)
//   tools(W)                 the two tool cards (Hash map, Queue): centre, then into Tara's satchel
//   counters(W), docked(W), cardHtml(P, inner, o), cap(P, s)   docked HUD cards
import { THREE, E, ramp, win, lerp, clamp, tag, hud, pin, text, bar, pill, studio, eyebrow, line } from "./lib.js";
import { cinematic, backdrop, house } from "./cine.js";

export const dark = (W) => W.P.ink === "#F5F5F4";
export const ROLE = (P) => ({ focus: P.coral, compare: P.indigo, found: P.found, changed: P.amber, error: P.error, visited: null });

/** Dark theme only: a warm key and fill, a lifted fog and a mid-dark ground, so no frame reads as black. */
export function warmth(W) {
  if (!dark(W) || W._warm) return;
  W._warm = true;
  W.scene.add(new THREE.HemisphereLight(new THREE.Color("#FFE9D2"), new THREE.Color("#4E5E45"), 0.9));
  const k = new THREE.DirectionalLight(new THREE.Color("#FFD2A0"), 1.25); k.position.set(-4, 10, 10); W.scene.add(k); W.scene.add(k.target);
  const f = new THREE.DirectionalLight(new THREE.Color("#C9D8F0"), 0.45); f.position.set(6, 5, 10); W.scene.add(f); W.scene.add(f.target);
  const mood = W.mood, lift = new THREE.Color("#3A4148");
  if (mood) W.mood = (m = {}) => { mood(m); W.scene.fog.color.lerp(lift, 0.5); };
  W.floor.material.color = new THREE.Color("#4C5544");
}

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }), { fogNear: 40, fogFar: 160 });
  warmth(W);
  const info = ctx.info, cue = info.cues;
  return { W, P: W.P, info, DUR: info.dur, c: (k, d = 1e9) => cue[k] ?? d, brow: eyebrow(W, info.index, info.title, "Graphs"),
    bd: backdrop(W, { seed: o.seed ?? 18, village: false, clouds: 6 }), mead: meadow(W) };
}

/** The valley floor: a big soft green meadow (mid-tone in both themes) with a few distant trees' shadows. */
export function meadow(W) {
  const col = dark(W) ? "#56684E" : "#9DB487";
  const m = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshStandardMaterial({ color: new THREE.Color(col), roughness: 1, transparent: true }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.004; m.receiveShadow = true; W.scene.add(m);
  return { mesh: m, set(s = {}) { m.material.opacity = s.fade ?? 1; m.visible = (s.fade ?? 1) > 0.01; if (s.color) m.material.color.set(s.color); } };
}

export function arc(a, b, k, h = 1.2) {
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + h * Math.sin(Math.PI * k), lerp(a[2], b[2], k)];
}

const R0 = 0.78; // plaza radius
/** One village (a node): a round plaza, paper houses behind it, a lantern on a post, and its number. */
export function village(W, o = {}) {
  const P = W.P, dk = dark(W);
  const base = new THREE.Color(dk ? "#B4A893" : "#F2E8D5");
  const mat = new THREE.MeshStandardMaterial({ color: base.clone(), roughness: 0.75, transparent: true });
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0 * 1.04, 0.26, 48), mat); plaza.castShadow = plaza.receiveShadow = true; W.scene.add(plaza);
  const rimMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dk ? "#8C7A66" : "#8C7A66"), roughness: 0.8, transparent: true });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R0 * 1.02, 0.05, 8, 48), rimMat); rim.rotation.x = Math.PI / 2; W.scene.add(rim);
  const haloMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.coral), transparent: true, depthWrite: false });
  const halo = new THREE.Mesh(new THREE.RingGeometry(R0 * 1.12, R0 * 1.36, 48), haloMat); halo.rotation.x = -Math.PI / 2; W.scene.add(halo);
  const hs = (o.houses ?? 2) > 0 ? [0, 1].map((k) => house(W, { roof: [P.coral, "#8C6A56", P.amber][((o.seed ?? 0) + k) % 3] })) : [];
  const lampMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.amber), emissive: new THREE.Color(P.amber), emissiveIntensity: 0, roughness: 0.3, transparent: true });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), lampMat); W.scene.add(lamp);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8), new THREE.MeshStandardMaterial({ color: new THREE.Color("#3A2E25"), transparent: true })); W.scene.add(post);
  const num = tag(W, o.label ?? "", { font: "mono", size: o.size ?? 84, weight: 700, color: "#1C1917", style: "text-shadow:0 2px 10px rgba(255,255,255,.55)" });
  const tmp = new THREE.Color();
  return {
    set(s = {}) {
      const f = s.fade ?? 1, x = s.x ?? 0, z = s.z ?? 0, sc = s.scale ?? 1, lift = s.lift ?? 0;
      const vis = f > 0.005;
      plaza.visible = rim.visible = vis;
      plaza.position.set(x, 0.13 * sc + lift, z); plaza.scale.setScalar(sc); rim.position.set(x, 0.26 * sc + lift, z); rim.scale.setScalar(sc);
      tmp.copy(base).lerp(new THREE.Color(s.tint ?? base), clamp(s.tintK ?? (s.tint ? 0.75 : 0)));
      if (s.dim) tmp.lerp(new THREE.Color(dk ? "#6B635B" : "#B8AE9F"), s.dim);
      mat.color.copy(tmp).multiplyScalar(dk ? 1 : 0.86); mat.opacity = f; rimMat.opacity = f;
      if (s.tint) { mat.emissive = mat.emissive || new THREE.Color(); mat.emissive.set(s.tint); mat.emissiveIntensity = 0.12 * clamp(s.tintK ?? 0.75); } else if (mat.emissive) mat.emissiveIntensity = 0;
      const ho = (s.halo ?? 0) * f; halo.visible = ho > 0.01; haloMat.opacity = 0.75 * ho; halo.position.set(x, 0.03, z); halo.scale.setScalar(sc * (1 + 0.06 * Math.sin((s.t ?? 0) * 5)));
      if (s.haloColor) haloMat.color.set(s.haloColor);
      const hf = f * (s.houses ?? 1);
      hs.forEach((h, k) => h.set({ x: x + (k ? -0.15 : -1.0) * sc, z: z - (k ? 1.35 : 1.0) * sc, s: (k ? 0.5 : 0.62) * sc, ry: k ? -0.4 : 0.3, glow: s.glow ?? 0, fade: hf > 0.02 ? 1 : 0 }));
      post.visible = lamp.visible = hf > 0.02;
      post.position.set(x - 0.95 * sc, 0.45, z + 0.15 * sc); lamp.position.set(x - 0.95 * sc, 0.95, z + 0.15 * sc);
      lampMat.emissiveIntensity = 0.15 + 1.4 * (s.glow ?? 0); lampMat.opacity = hf;
      if (s.label !== undefined) text(num, s.label);
      if (s.numColor) num.style.color = s.numColor;
      pin(W, num, [x, 0.3 * sc + lift + 0.02, z + 0.05], f * (s.numOp ?? 1), { refDist: s.refDist ?? 13, scale: (s.numScale ?? 1) * sc, minPx: 56 });
    },
  };
}

/** Where a road between two node centres starts and ends (trimmed by the plaza radius). */
function trimmed(a, b, ra = R0 + 0.08, rb = R0 + 0.14) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
  return [[a[0] + ux * ra, a[1] + uz * ra], [b[0] - ux * rb, b[1] - uz * rb], [ux, uz], L];
}

/** A stone road from node a [x, z] to node b, drawn by p 0..1; an arrowhead at b when o.directed. bend bows it sideways. */
export function road(W, a, b, o = {}) {
  const P = W.P, dk = dark(W);
  const [A, Bp, [ux, uz]] = trimmed(a, b, R0 + 0.06, o.directed ? R0 + 0.5 : R0 + 0.06);
  const bend = o.bend ?? 0, mx = (A[0] + Bp[0]) / 2 - uz * bend, mz = (A[1] + Bp[1]) / 2 + ux * bend, y = 0.07;
  const L = line(W, [[A[0], y, A[1]], [mx, y, mz], [Bp[0], y, Bp[1]]], { r: o.r ?? 0.1, color: o.color ?? (dk ? "#A8977F" : "#7C6A58"), seg: 80 });
  L.mesh.castShadow = false; L.mesh.receiveShadow = true;
  const mat = L.mesh.material; mat.emissive = new THREE.Color(0x000000);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.62, 24), new THREE.MeshStandardMaterial({ color: mat.color.clone(), roughness: 0.6, transparent: true, emissive: new THREE.Color(0x000000) }));
  const end = L.at(1), pre = L.at(0.96), dir = new THREE.Vector3(end.x - pre.x, 0, end.z - pre.z).normalize();
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  head.position.set(end.x + dir.x * 0.26, y + 0.05, end.z + dir.z * 0.26); head.scale.set(1, 1, 0.45); W.scene.add(head);
  const baseCol = new THREE.Color(o.color ?? (dk ? "#A8977F" : "#7C6A58"));
  const wl = o.weight !== undefined && o.weight !== null ? pill(W, String(o.weight), { size: 44, font: "mono", color: P.ink }) : null;
  return {
    L, at: L.at, head,
    set(s = {}) {
      const f = s.fade ?? 1, p = clamp(s.p ?? 1);
      L.draw(p, f);
      const col = s.color ? new THREE.Color(s.color) : baseCol;
      mat.color.copy(col); head.material.color.copy(col);
      const g = s.glow ?? 0; mat.emissive.copy(col).multiplyScalar(g); head.material.emissive.copy(col).multiplyScalar(g);
      mat.opacity = f; head.material.opacity = f;
      head.visible = !!o.directed && f > 0.01 && p > 0.97;
      L.mesh.scale.set(1, 1 + (s.thick ?? 0) * 0.0, 1);
      if (wl) { const m = L.at(0.5); pin(W, wl, [m.x, 0.25, m.z], f * (s.weightOp ?? 0) * (p > 0.9 ? 1 : 0), { refDist: s.refDist ?? 13 }); }
    },
  };
}

/** Padlocks on a gate: up to n, in a row in front of the plaza. set(x, z, count, {drop: k of the lock being removed, fade}) */
export function locks(W, n = 3) {
  const P = W.P;
  const bodyMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.amber), roughness: 0.4, metalness: 0.2, transparent: true, emissive: new THREE.Color(P.amber), emissiveIntensity: 0.12 });
  const shMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#D6D3D1" : "#5A4F45"), roughness: 0.4, metalness: 0.5, transparent: true });
  const L = [...Array(n)].map(() => {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.14), bodyMat); b.castShadow = true;
    const sh = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 8, 20, Math.PI), shMat); sh.position.y = 0.14;
    g.add(b, sh); W.scene.add(g); return g;
  });
  return {
    set(x, z, count, s = {}) {
      const f = s.fade ?? 1, k = clamp(s.drop ?? 1), extra = s.dropping ?? 0; // extra: a lock that is falling off (index count)
      const shown = count + (extra && k < 1 ? 1 : 0);
      L.forEach((g, j) => {
        const on = j < shown && f > 0.01;
        g.visible = on; if (!on) return;
        const falling = extra && j === count && k < 1;
        const off = (j - (shown - 1) / 2) * 0.42;
        g.position.set(x + off * 1.3, 0.5 - (falling ? 0.9 * E.in(k) : 0), z + R0 + 0.42 + (falling ? 0.4 * k : 0));
        g.rotation.set(falling ? 1.4 * k : 0, 0, falling ? 0.6 * k : 0);
        g.scale.setScalar(s.scale ?? 1.45);
        bodyMat.opacity = shMat.opacity = f;
      });
    },
  };
}

/** Node centres of a trace graph in world [x, z]: col/row scaled and centred. */
export function layout(g, o = {}) {
  const sx = o.sx ?? 3.1, sz = o.sz ?? 2.5;
  const cols = g.nodes.map((n) => n.col), rows = g.nodes.map((n) => n.row);
  const c0 = (Math.min(...cols) + Math.max(...cols)) / 2, r0 = (Math.min(...rows) + Math.max(...rows)) / 2;
  const out = {};
  g.nodes.forEach((n) => (out[n.i] = [(o.cx ?? 0) + (n.col - c0) * sx, (o.cz ?? 0) + (n.row - r0) * sz]));
  return out;
}

/**
 * Villages + roads (+ badges, locks) for a trace graph. set(s):
 *  fade, houses, glow, refDist, t,
 *  node: {i: {tint, tintK, dim, halo, haloColor, fade, lift, label, numColor}},
 *  edge: {"a-b": {p, fade, color, glow, weightOp}},
 *  badge: {i: text}, badgeOp, badgeColor: {i: color}, lock: {i: count}, lockDrop: {i: k} (a lock falling off)
 */
export function graphView(W, g, o = {}) {
  const P = W.P;
  const pos = o.pos ?? layout(g, o);
  const nodes = {}; g.nodes.forEach((n, k) => (nodes[n.i] = village(W, { label: n.label, houses: o.houses ?? 2, seed: k, size: o.size ?? 84 })));
  const roads = {}; g.edges.forEach((e) => (roads[`${e.a}-${e.b}`] = road(W, pos[e.a], pos[e.b], { directed: e.dir ?? g.directed, weight: e.w, bend: o.bend?.[`${e.a}-${e.b}`] ?? 0 })));
  const badges = {}; g.nodes.forEach((n) => (badges[n.i] = pill(W, "", { size: 44, font: "mono", color: P.ink })));
  const lk = o.locks ? Object.fromEntries(g.nodes.map((n) => [n.i, locks(W, 3)])) : null;
  return {
    pos, roads, nodes,
    set(s = {}) {
      const f = s.fade ?? 1, rd = s.refDist ?? 13;
      g.nodes.forEach((n) => {
        const ns = s.node?.[n.i] ?? {}, [x, z] = pos[n.i];
        nodes[n.i].set({ x, z, fade: f * (ns.fade ?? 1), houses: s.houses ?? 1, glow: s.glow ?? 0, refDist: rd, t: s.t, ...ns });
        const bt = s.badge?.[n.i];
        if (bt !== undefined && bt !== null) {
          text(badges[n.i], bt); badges[n.i].style.color = s.badgeColor?.[n.i] ?? P.ink;
          pin(W, badges[n.i], [x + (o.badgeDx ?? 0.95), 0.35, z + (o.badgeDz ?? -0.2)], f * (s.badgeOp ?? 1) * (ns.fade ?? 1), { refDist: rd, ax: 0 });
        } else badges[n.i].style.opacity = 0;
        if (lk) {
          const cnt = s.lock?.[n.i] ?? 0, dk = s.lockDrop?.[n.i];
          lk[n.i].set(x, z, cnt, { fade: f * (s.lockOp ?? 1) * (ns.fade ?? 1), drop: dk ?? 1, dropping: dk !== undefined && dk < 1 ? 1 : 0 });
        }
      });
      g.edges.forEach((e) => {
        const k = `${e.a}-${e.b}`, es = s.edge?.[k] ?? {};
        roads[k].set({ fade: f * (es.fade ?? 1), p: es.p ?? s.p ?? 1, color: es.color, glow: es.glow ?? 0, weightOp: es.weightOp ?? s.weightOp ?? 0, refDist: rd });
      });
    },
  };
}

/** A docked HUD row of cells: label on top, cells in a row. set(cells, x, y, op, {cap, hi: {i: color}, ax, edge, size}) */
export function row(W, label, o = {}) {
  const P = W.P, el = tag(W, "", { size: 40 });
  return (cells, x, y, op, s = {}) => {
    const n = Math.max(s.cap ?? o.cap ?? 6, cells.length), cw = s.cw ?? 84;
    const cell = (v, i) => {
      const has = v !== undefined && v !== null && v !== "";
      const hc = s.hi?.[i];
      return `<div style="width:${cw}px;height:${cw}px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-size:${s.size ?? 58}px;font-weight:700;color:${hc ? "#fff" : P.ink};background:${hc ?? (has ? P.raised : "transparent")};border:2px ${has ? "solid" : "dashed"} ${hc ?? (has ? P.edge : P.rule)}">${has ? v : ""}</div>`;
    };
    text(el, `<div style="background:${dark(W) ? "rgba(27,26,24,.9)" : "rgba(255,255,255,.92)"};border:2px solid ${s.edge ?? P.rule};border-radius:18px;padding:10px 18px 14px;box-shadow:0 18px 50px rgba(0,0,0,.18)">
      <div style="font-size:30px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${s.capColor ?? P.ink3};margin-bottom:6px">${s.label ?? label}</div>
      <div style="display:flex;gap:8px">${[...Array(n)].map((_, i) => cell(cells[i], i)).join("")}</div></div>`);
    hud(el, x, y, op, { ax: s.ax ?? -50, ay: s.ay ?? -100, scale: s.scale ?? 1 });
  };
}

/** The two tools: big centre card, then a compact pill in Tara's satchel (bottom left). draw(t, [t0, t1], o) */
export function tools(W) {
  const P = W.P;
  const NAMES = [["Hash map", "one list per key", P.teal], ["Queue", "first in, first out", P.indigo]];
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
      const sx = 60 + i * 370;
      hud(big[i], lerp(o.x ?? 960, sx + 140, drop), lerp(o.y ?? 520, 990, drop), clamp(k) * (1 - ramp(t, t0 + hold + 0.5, 0.2)) * (o.always ? 0 : 1), { ax: -50, ay: -50, scale: lerp(0.9, 1, k) * lerp(1, 0.3, drop) });
      const on = o.always ? 1 : ramp(t, t0 + hold + 0.55, 0.25);
      hud(small[i], sx, 1030, on * (o.op ?? 1), { ax: 0, ay: -100, scale: 1 + 0.12 * Math.sin(Math.PI * clamp((t - t0 - hold - 0.55) / 0.4)) * (o.always ? 0 : 1) });
    });
  };
}

export const cardHtml = (P, inner, o = {}) => `<div style="text-align:${o.align ?? "center"};background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:18px;padding:${o.pad ?? "14px 36px"};box-shadow:0 18px 50px rgba(0,0,0,.18)">${inner}</div>`;
export const cap = (P, s, col) => `<div style="font-size:30px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${col ?? P.ink3}">${s}</div>`;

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

/** A glowing bead that runs along a list of roads (for the cycle's red pulse). Pure in t. */
export function bead(W, color) {
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.8), transparent: true, toneMapped: false });
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), mat); W.scene.add(m);
  return { set(p, fade = 1) { m.visible = fade > 0.01 && !!p; if (!p) return; m.position.set(p.x, 0.32, p.z); mat.opacity = fade; } };
}

/** Big centred title (Fraunces), for the cold open. */
export function title(W, word, sub = "today's lesson") {
  const P = W.P;
  return tag(W, `<div style="text-align:center"><div style="font-size:30px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${P.ink3}">${sub}</div><div style="font-family:Fraunces,Georgia,serif;font-size:128px;font-weight:600;letter-spacing:-0.02em;color:${P.ink};text-shadow:0 2px 24px ${dark(W) ? "rgba(0,0,0,.6)" : "rgba(255,255,255,.7)"}">${word}</div></div>`, { size: 40 });
}

export { win, ramp, lerp, clamp, E, pin, hud, text, tag, pill };
