// gk.js: the Graphs shorts' shared set-up, cast, HUD cards and trace -> picture mapping (the same file in each Graphs short).
// World (valley.js and run.js, copied unchanged from the Graphs lesson film): villages in the green valley are the nodes,
// stone roads the edges; with the houses sunk away the villages are the Stage's node circles.
// The trace (data.js, from code/make_data.py) is drawn at a fractional frame position fp: frameOf(fp) is the frame on
// screen, so every mark, badge and number is a real step of the tracer.
import { THREE, E, ramp, win, lerp, clamp, camRig, tag, hud, pin, text, pill, walker } from "./lib.js";
import { setup as vsetup, graphView, layout, village, road, locks, row, docked, cardHtml, cap, counters, bead } from "./valley.js";
import D from "./data.js";

export { THREE, E, ramp, win, lerp, clamp, camRig, tag, hud, pin, text, pill, graphView, layout, village, road, locks, row, docked, cardHtml, cap, counters, bead };
export { D };
export const N = D.frames.length;
export const LAST = D.frames[N - 1];
export const G = { directed: D.directed, nodes: D.nodes, edges: D.edges };
export const ek = (e) => `${e.a}-${e.b}`;

/** valley.js set-up (studio, eyebrow "Graphs", backdrop, meadow) plus the cue helper c(name, default). */
export function setup(ctx, o = {}) { return vsetup(ctx, o); }

/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps on to its frame. */
export function fposAt(t, keys, d = 0.5) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}
export const frameOf = (fp) => D.frames[clamp(Math.round(fp), 0, N - 1)];
/** Fast-forward keys: frames a..b spread evenly from t0 to t1 (each at least `min` s apart when there is room). */
export const ffKeys = (a, b, t0, t1) => [...Array(b - a + 1)].map((_, k) => [lerp(t0, t1, b > a ? k / (b - a) : 0), a + k]);

export const mono = (s, c, px = 72, w = 700) => `<span style="font-family:'JetBrains Mono',monospace;font-size:${px}px;font-weight:${w};color:${c}">${s}</span>`;
export const ring = (P, k) => `<svg width="56" height="56" viewBox="0 0 56 56" style="vertical-align:middle;margin-right:14px"><circle cx="28" cy="28" r="22" stroke="${P.rule}" stroke-width="6" fill="none"/><circle cx="28" cy="28" r="22" stroke="${P.coral}" stroke-width="6" fill="none" stroke-dasharray="138.2" stroke-dashoffset="${(138.2 * (1 - clamp(k))).toFixed(1)}" transform="rotate(-90 28 28)"/></svg>`;

/** A cast member with a name pill on the ground in front of them (never above the head: the top belongs to the HUD). */
export function member(W, who, role = "") {
  const P = W.P, col = who === "Tara" ? P.teal : P.indigo;
  const w = walker(W, col, { scarf: who === "Tara" ? P.amber : P.coral, lantern: false });
  const name = pill(W, "", { size: 44, weight: 700, color: col, style: `border:3px solid ${col}` });
  return {
    set(s = {}) {
      const fade = s.fade ?? 1, r = s.role ?? role;
      text(name, r ? `${who} <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${r}</span>` : who);
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 0, fade, face: s.face ?? 1, scale: s.scale ?? 1.5, refDist: 12, hop: s.hop ?? 0, glow: 0.3 });
      pin(W, name, [s.x ?? 0, 0.06, (s.z ?? 0) + 1.0], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 12 });
    },
  };
}
/** A speaking hop: small bounces while a line is said. */
export const talk = (t, t0, t1) => 0.07 * Math.abs(Math.sin((t - t0) * 7)) * win(t, t0, t1, 0.2);

/**
 * The trace frame as graphView state. Roles keep their colours: focus coral (+ halo), compare indigo, changed amber,
 * visited dimmed teal, found green, error red. Edge roles: focus coral, changed amber, visited teal, found green,
 * error red, discarded faded. o.badges false hides the node badges.
 */
export function graphState(P, F, o = {}) {
  const node = {}, edge = {}, badge = {}, badgeColor = {};
  const NR = { focus: [P.coral, 0.75, 1], compare: [P.indigo, 0.6, 0.8], changed: [P.amber, 0.75, 0.8], visited: [P.teal, 0.35, 0], found: [P.found, 0.65, 0.8], error: [P.error, 0.75, 1] };
  Object.entries(F.marks).forEach(([i, r]) => { const m = NR[r]; if (m) node[i] = { tint: m[0], tintK: m[1], halo: m[2], haloColor: m[0] }; });
  const ER = { focus: [P.coral, 0.4], changed: [P.amber, 0.4], visited: [P.teal, 0.25], found: [P.found, 0.3], error: [P.error, 0.45] };
  D.edges.forEach((e) => {
    const k = ek(e), r = F.er[k];
    if (r === "discarded") edge[k] = { fade: o.gone ?? 0.22 };
    else if (ER[r]) edge[k] = { color: ER[r][0], glow: ER[r][1] };
  });
  if (o.badges !== false) Object.entries(F.badges).forEach(([i, b]) => { badge[i] = b; if (F.marks[i] === "changed") badgeColor[i] = P.amberInk; else if (F.marks[i] === "found") badgeColor[i] = P.foundInk; });
  return { node, edge, badge, badgeColor };
}

// ---------------------------------------------------------------- HUD (docked cards, the Stage's own words)
const box = (P, inner, edge, pad = "14px 34px") => `<div style="background:${P.raised};border:3px solid ${edge};border-radius:18px;padding:${pad};box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">${inner}</div>`;
/** The rule card: the anchor of the frame's step, in the Stage's words, split at ': ' or '; ' into two lines. */
export function ruleHtml(P, at) {
  const a = D.anchors[at] ?? "";
  const k = a.search(/: |; /);
  const head = k > 0 ? a.slice(0, k) : a, tail = k > 0 ? a.slice(k + 2) : "";
  return box(P, `<div style="font-size:50px;font-weight:650;color:${P.ink};white-space:nowrap">${head}</div>${tail ? `<div style="font-size:42px;font-weight:600;color:${P.coralInk};margin-top:4px;white-space:nowrap">${tail}</div>` : ""}`, P.coral);
}
export function counterHtml(P, label, value, o = {}) {
  return box(P, `${cap(P, label)}<div style="font-family:'JetBrains Mono',monospace;font-size:${o.size ?? 76}px;font-weight:700;color:${o.color ?? P.ink};line-height:1.1">${value}</div>${o.sub ? `<div style="font-size:36px;font-weight:600;color:${P.ink2};margin-top:4px">${o.sub}</div>` : ""}`, o.edge ?? P.rule, "12px 30px");
}
export function stepHtml(P, i, n = N - 1) {
  return box(P, `<div style="font-size:48px;font-weight:650;white-space:nowrap"><span style="color:${P.coralInk}">▸▸</span> step ${mono(String(i), P.ink, 54)} <span style="color:${P.ink3}">of</span> ${mono(String(n), P.ink, 54)}</div>`, P.rule, "10px 30px");
}
/** The predict card: "Pause · what happens next?" with the question held, then the answer in found-green. */
export function predictHtml(P, question, answer, answered, hold) {
  return box(P, `<div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${answered ? P.foundInk : P.coralInk}">${answered ? "Answer" : "Pause · what happens next?"}</div>
    <div style="font-size:52px;font-weight:650;color:${P.ink};margin-top:6px;white-space:nowrap">${answered ? answer : ring(P, hold) + question}</div>`, answered ? P.found : P.coral, "16px 36px");
}
/** A docked HUD element: d.set(html, x, y, op, {ax, ay, scale}). */
export function dock(W) {
  const el = tag(W, "", { size: 40 });
  return { el, set(html, x, y, op, o = {}) { text(el, html); hud(el, x, y, op, { ax: o.ax ?? -50, ay: o.ay ?? -50, scale: o.scale ?? 1 }); } };
}
export function lineHtml(P, inner, edge, size = 52) { return box(P, `<div style="font-size:${size}px;font-weight:650;white-space:nowrap">${inner}</div>`, edge ?? P.rule, "12px 34px"); }
export function costHtml(P) {
  return box(P, `<div style="font-size:54px;font-weight:650;white-space:nowrap">${mono(D.time, P.coralInk, 64)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk, 64)} space</div>${D.costNote ? `<div style="font-size:40px;color:${P.ink2};margin-top:4px;white-space:nowrap">${D.costNote}</div>` : ""}`, P.rule, "12px 34px");
}

/** The end card over the world at dusk: "Your turn. / Step through it yourself / Stage · <track label>". */
export function endCard(W) {
  const P = W.P, bg = "rgba(250,250,249,0.9)";
  const end = tag(W, `<div style="text-align:center;background:${bg};padding:34px 64px;border-radius:28px;box-shadow:0 24px 70px rgba(0,0,0,.18)">
    <div style="font-size:104px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
    <div style="font-size:52px;color:${P.ink};margin-top:10px">Step through it yourself</div>
    <div style="display:inline-block;margin-top:26px;padding:14px 34px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">Stage · <span style="font-family:'JetBrains Mono',monospace">${D.label}</span></div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40, style: `background:${bg};padding:6px 18px;border-radius:12px` });
  return (t) => { const ek2 = ramp(t, 0.4, 0.7, E.out); hud(end, 960, 520, ek2, { ax: -50, ay: -50, scale: lerp(0.94, 1, ek2) }); hud(mark, 1824, 1010, ek2, { ax: -100, ay: -100 }); };
}

/** A straight 3D arrow (shaft + head) between two ground points that can move every frame. a.set(from[x,z], to[x,z], {color, fade, glow, y, trim}) */
export function arrow3(W, o = {}) {
  const P = W.P;
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.color ?? "#7C6A58"), roughness: 0.6, transparent: true, emissive: new THREE.Color(0x000000) });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 14), mat);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.56, 20), mat);
  W.scene.add(shaft, head);
  const up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), c = new THREE.Color();
  return {
    set(a, b, s = {}) {
      const f = s.fade ?? 1, y = s.y ?? 0.12, trimA = s.trimA ?? 0.9, trimB = s.trimB ?? 1.0;
      d.set(b[0] - a[0], 0, b[1] - a[1]);
      const L = d.length();
      const vis = f > 0.01 && L > trimA + trimB + 0.3;
      shaft.visible = head.visible = vis; if (!vis) return;
      d.normalize();
      const x0 = a[0] + d.x * trimA, z0 = a[1] + d.z * trimA, x1 = b[0] - d.x * trimB, z1 = b[1] - d.z * trimB;
      const len = Math.hypot(x1 - x0, z1 - z0), hl = 0.5;
      shaft.quaternion.setFromUnitVectors(up, d); head.quaternion.setFromUnitVectors(up, d);
      shaft.scale.set(1, Math.max(0.01, len - hl), 1); shaft.position.set(x0 + d.x * (len - hl) / 2, y, z0 + d.z * (len - hl) / 2);
      head.position.set(x1 - d.x * hl / 2, y, z1 - d.z * hl / 2);
      c.set(s.color ?? o.color ?? "#7C6A58"); mat.color.copy(c); mat.emissive.copy(c).multiplyScalar(s.glow ?? 0); mat.opacity = f;
      void P;
    },
  };
}
