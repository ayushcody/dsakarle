// fs.js: the Fast & Slow Pointers shorts' shared set-up, HUD pieces and the race rig (the same file in each of the three
// shorts: cycle, middle, cycle-start). The world (station square, stones, fog, cinder track) is the lesson film's
// world.js / film.js, copied unchanged.
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next frame, so every hop on screen is a real step of the tracer. Tara = slow (teal, ptrA), Arjun = fast
// (indigo, ptrB). A pointer that moves follows the list's own links: one link (slow, phase 2), two links (fast), the
// tail's link back round the U on the ground (into the loop entry), or, for phase 2's reset, one high jump to the head.
import { camRig, walker, pill, pin, tag, hud, text, clamp, lerp, E, ramp, win, THREE } from "./lib.js";
import { node, arrow, nullBox, cinder, fogBank, station, flatPin, TOPY } from "./world.js";
import { setup as filmSetup } from "./film.js";
import D from "./data.js";

export const F = D.frames, N = D.values.length, LOOP = D.loop; // LOOP: the node the tail links back to, or null
export const SP = N >= 6 ? 3.3 : N === 5 ? 3.5 : 3.75;          // spacing between stones
const XOFF = LOOP === null ? -1.4 : N >= 6 ? -0.6 : -0.4;
export const X = (i) => (i - (N - 1) / 2) * SP + XOFF;
export const NULLX = X(N - 1) + 2.75;
export const UZ = N >= 6 ? -7.2 : -8.2, UBX = 1.2;               // the return U's control point (z) and its x nudge
export const nextOf = (i) => (i === N - 1 ? LOOP : i + 1);

export function setup(ctx, o = {}) {
  const S = filmSetup(ctx, o);
  const { W } = S;
  const st = station(W, {});
  const trk = cinder(W);
  const fog = o.fog ? fogBank(W, { x0: X(0) - 3, x1: X(N - 1) + 9, z0: -11, z1: 3.5 }) : null;
  const path = trackPath();
  /** world(t, {sun, storm, glow, haze, fogOp, fogLift, fogMask}) */
  const world = (t, s = {}) => {
    W.mood({ sun: s.sun ?? 0.3, storm: s.storm ?? 0.12, aperture: s.aperture ?? 0.0006, bloom: s.bloom ?? 0.48 });
    S.haze(s.haze ?? 0.45);
    st.set(t, { glow: s.glow ?? 0.6, dark: s.dark ?? 0.06 });
    trk.set({ path });
    if (fog) fog.set(t, { op: s.fogOp ?? 0.45, lift: s.fogLift ?? 0, mask: s.fogMask ?? fogMask });
  };
  return { ...S, world };
}
/** The default fog: over the return U and past the tail; the row itself stays clear. */
export const fogMask = (x, z) => clamp((-z - 1.3) / 1.4) + clamp((x - X(N - 1) - 1.0) / 1.2);

/** The cinder track: straight from before the head to the tail, then the U back to the loop entry (or on to the gate). */
export function trackPath() {
  const x0 = X(0) - 1.8;
  if (LOOP === null) { const x1 = NULLX + 1.4; return (u) => [lerp(x0, x1, u), 0]; }
  const U = uPath(), L1 = X(N - 1) - x0, L2 = Math.abs(UZ) * 1.15 + (X(N - 1) - X(LOOP)) * 0.75, tot = L1 + L2;
  return (u) => { const d = u * tot; return d <= L1 ? [x0 + d, 0] : U((d - L1) / L2); };
}
/** The U from the tail back to the loop entry, on the ground: u 0..1 -> [x, z] (quadratic bezier). */
export function uPath() {
  const a = X(N - 1), b = X(LOOP), xm = (a + b) / 2 + UBX;
  return (u) => { const p = (1 - u) * (1 - u), q = 2 * u * (1 - u), r = u * u; return [p * a + q * xm + r * b, q * UZ]; };
}

/** fpos at time t from keys [[t0, frame, d?], ...]: starts at the first frame, each later key ramps on to its frame. */
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], keys[i][2] ?? d, E.inOut);
  return f;
}
/** Cue keys for frames a..b: [[c("f"+n), n, d] ...], starting from frame `from` at t=0. A move along the U gets longer. */
export const keysFor = (c, from, a, b, dU = 2.0) => [[0, from], ...[...Array(b - a + 1)].map((_, k) => [c("f" + (a + k)), a + k, usesU(a + k) ? dU : undefined])];
/** Does the step into frame k run a pointer round the U (the tail's link back)? */
export const usesU = (k) => k > 0 && k < F.length && ["slow", "fast"].some((p) => route(F[k - 1][p], F[k][p]).some((l) => l[2] === "u"));
/** The frame shown at fpos (rounded). */
export const frameAt = (fp) => F[clamp(Math.round(fp), 0, F.length - 1)];

// ---------------------------------------------------------------- the runners' routes
/** The links a pointer follows from node a to node b: [[from, to, kind]], kind hop | u | reset. */
export function route(a, b) {
  if (a === null || b === null || a === b) return [];
  const r = []; let c = a;
  for (let s = 0; s < 2; s++) {
    const n = nextOf(c); if (n === null) break;
    r.push([c, n, c === N - 1 ? "u" : "hop"]); c = n;
    if (c === b) return r;
  }
  return [[a, b, "reset"]];
}
const W8 = { hop: 1, u: 2.6, reset: 1.6 };
/** Where a runner is at k (0..1) along one link. */
function linkPos(l, k) {
  const [i, j, kind] = l;
  if (kind === "u") {
    const U = uPath(), e = 0.12;
    if (k < e) { const q = k / e, p = U(0.02 * q); return { x: lerp(X(i), p[0], q) + 0.4 * q, z: p[1], y: TOPY * (1 - q) + Math.sin(Math.PI * q) * 0.5, dir: 1 }; }
    if (k > 1 - e) { const q = (k - (1 - e)) / e, p = U(0.98 + 0.02 * q); return { x: lerp(p[0], X(j), q), z: lerp(p[1], 0, q), y: TOPY * q + Math.sin(Math.PI * q) * 0.5, dir: -1 }; }
    const v = (k - e) / (1 - 2 * e) * 0.96 + 0.02, p = U(v);
    return { x: p[0], z: p[1], y: 0, dir: v < 0.5 ? 1 : -1 };
  }
  const h = kind === "reset" ? 2.4 : 0.85;
  return { x: lerp(X(i), X(j), k), z: kind === "reset" ? Math.sin(Math.PI * k) * 1.4 : 0, y: TOPY + Math.sin(Math.PI * clamp(k)) * h, dir: Math.sign(X(j) - X(i)) };
}
/** A runner going from node a to node b, k 0..1 over the whole route. */
export function runPos(a, b, k) {
  const r = route(a, b);
  if (!r.length || k <= 0) return { x: X(a), z: 0, y: TOPY, dir: 0 };
  if (k >= 1) return { x: X(b), z: 0, y: TOPY, dir: 0 };
  const tot = r.reduce((s, l) => s + W8[l[2]], 0);
  let acc = 0;
  for (const l of r) { const w = W8[l[2]] / tot; if (k <= acc + w) return linkPos(l, (k - acc) / w); acc += w; }
  return { x: X(b), z: 0, y: TOPY, dir: 0 };
}

/** A cast member with a name pill (who · role) on the ground in front of where they stand (never above the head). */
export function member(W, who, role, o = {}) {
  const P = W.P, col = who === "Tara" ? P.teal : P.indigo;
  const w = walker(W, col, { scarf: who === "Tara" ? P.amber : P.coral });
  const name = pill(W, role ? `${who} <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${role}</span>` : who, { size: o.size ?? 44, weight: 700, color: col, style: `border:3px solid ${col}` });
  return {
    set(s = {}) {
      const sc = s.scale ?? 1.3, fade = s.fade ?? 1;
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 0, fade, face: s.face ?? 1, scale: sc, hop: s.hop ?? 0, glow: s.glow ?? 0.8, refDist: 12 });
      pin(W, name, [(s.x ?? 0) + (s.pdx ?? 0), 0.06, (s.pz ?? 1.35)], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 12, scale: s.nameScale ?? 1 });
    },
  };
}
/** A small speaking hop at cue time th. */
export const hopAt = (t, th) => (t > th && t < th + 0.6 ? Math.sin(Math.PI * (t - th) / 0.6) * 0.3 : 0);

/**
 * The race rig. r.set(t, fpos, {fade, cast, nameOp, back: {k, color, glow, fade}, tintOf(i, foundK) -> {tint, k, edge, color} | null,
 *   taraAt, arjunAt, hide (node indices), arrowColor(i) -> colour, nullColor, labelScale})
 */
export function rig(W, o = {}) {
  const P = W.P;
  const nodes = D.values.map(() => node(W));
  const fwd = D.values.slice(0, N - 1).map(() => arrow(W));
  const back = LOOP !== null ? arrow(W, { r: 0.075, hl: 0.5, hr: 0.22 }) : null;
  const toNull = LOOP === null ? arrow(W) : null;
  const nul = LOOP === null ? nullBox(W) : null;
  const tara = member(W, "Tara", "slow"), arjun = member(W, "Arjun", "fast");
  const head = flatPin(W, "head", P.ink2, { size: 44 });
  return {
    nodes, back, nul,
    top: (i) => [X(i), TOPY + 0.2, 0],
    set(t, fpos, s = {}) {
      const LAST = F.length - 1, fp = clamp(fpos, 0, LAST), k = Math.floor(fp + 1e-6), u = clamp(fp - k), A = F[k], B = F[Math.min(k + 1, LAST)];
      const fade = s.fade ?? 1;
      D.values.forEach((v, i) => {
        const fk = lerp(A.found.includes(i) ? 1 : 0, B.found.includes(i) ? 1 : 0, u);
        const tt = s.tintOf ? s.tintOf(i, fk) : null;
        const found = fk > 0.5;
        nodes[i].set({ x: X(i), value: v, fade: fade * (s.nodeFade ? s.nodeFade(i) : 1),
          tint: tt?.tint ?? (fk > 0 ? P.found : undefined), tintK: tt?.k ?? 0.7 * fk,
          edge: tt?.edge ?? (found ? P.found : undefined), color: tt?.color ?? (found ? P.foundInk : P.ink), labelScale: s.labelScale ?? 1.25 });
      });
      fwd.forEach((a, i) => a.set({ a: nodes[i].out(), b: nodes[i + 1].in(), bend: 0.25, k: s.arrowK?.(i) ?? 1, fade: fade * (s.nodeFade ? Math.min(s.nodeFade(i), s.nodeFade(i + 1)) : 1), color: s.arrowColor?.(i) ?? P.ink2, glow: s.arrowGlow?.(i) ?? 0.12 }));
      if (back) {
        const b = s.back ?? {};
        back.set({ a: nodes[N - 1].back(), b: nodes[LOOP].back(), bend: 0.35, bx: UBX, bz: UZ + 0.5, k: b.k ?? 1, fade: fade * (b.fade ?? 1), color: b.color ?? P.ink2, glow: b.glow ?? 0.2 });
      }
      if (nul) {
        nul.set({ x: NULLX, z: 0, fade, color: s.nullColor ?? P.ink2, tint: s.nullTint });
        toNull.set({ a: nodes[N - 1].out(), b: nul.in(), bend: 0.25, fade, color: s.arrowColor?.(N - 1) ?? P.ink2, glow: s.arrowGlow?.(N - 1) ?? 0.12 });
      }
      head.set({ x: X(0), z: 1.0, fade: fade * (s.headOp ?? 0), lz: 2.0 });
      // the runners
      // slow may run on its own fractional position (fposSlow), so the two moves of one trace step can be told apart
      const fs2 = clamp(s.fposSlow ?? fp, 0, LAST), ks = Math.floor(fs2 + 1e-6), us = clamp(fs2 - ks);
      const sp = runPos(F[ks].slow, F[Math.min(ks + 1, LAST)].slow, us), fq = runPos(A.fast, B.fast, u);
      // side by side (and pills apart) only while the two stand close together
      const off = clamp(1 - Math.hypot(sp.x - fq.x, sp.z - fq.z) / 1.4);
      const cast = (s.cast ?? 1) * fade;
      const face = (p, d) => (p.dir ? p.dir : d);
      if (s.taraAt) tara.set({ ...s.taraAt, fade: cast * (s.taraAt.fade ?? 1) });
      else tara.set({ x: sp.x - 0.36 * off, y: sp.y, z: sp.z + 0.05, face: face(sp, 1), fade: cast, nameOp: s.taraName ?? s.nameOp ?? 1, pdx: -1.45 * off, hop: s.taraHop ?? 0 });
      if (s.arjunAt) arjun.set({ ...s.arjunAt, fade: cast * (s.arjunAt.fade ?? 1) });
      else arjun.set({ x: fq.x + 0.38 * off, y: fq.y, z: fq.z + 0.05, face: face(fq, 1), fade: cast, nameOp: (s.arjunName ?? s.nameOp ?? 1) * (fq.z < -1 ? 0.5 : 1), pdx: 1.5 * off, glow: fq.z < -1 ? 1.5 : 0.8, hop: s.arjunHop ?? 0 });
    },
  };
}

/** A flat found-green ring on the ground that pulses out from a node. rp.set({x, z, k (0..1), fade}) */
export function ringPulse(W) {
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(W.P.found), transparent: true, depthWrite: false });
  const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 64), mat); m.rotation.x = -Math.PI / 2; W.scene.add(m);
  return { set(s) { const k = clamp(s.k ?? 0); m.position.set(s.x ?? 0, 0.06, s.z ?? 0); m.scale.setScalar(1 + 2.4 * k); mat.opacity = (s.fade ?? 1) * (1 - k) * 0.85; m.visible = mat.opacity > 0.01; } };
}

// ---------------------------------------------------------------- HUD (the pilot's)
export const mono = (s, c) => `<span style="font-family:'JetBrains Mono',monospace;${c ? `color:${c};` : ""}">${String(s).replace(/(^|[ ,(])-(\d)/g, "$1−$2")}</span>`;
export const num = (v) => String(v).replace("-", "−");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
export function line1(P, html, o = {}) {
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:16px;padding:${o.pad ?? "12px 30px"};box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:${o.size ?? 48}px;font-weight:${o.weight ?? 600};color:${o.color ?? P.ink};text-align:center">${html}</div>`;
}
/** The rule card: the Stage's own words for a trace step (anchors). */
export const ruleCard = (P, at) => line1(P, esc(D.anchors[at]), { size: D.anchors[at].length > 40 ? 44 : 50, edge: P.coral, bw: 3 });
/** A rule chip (s02): a number and the Stage's words. */
export const ruleChip = (P, i, at) => `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:8px 26px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:44px;font-weight:650;color:${P.ink};text-align:left;white-space:nowrap">
  <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i}</span>&nbsp; ${esc(D.anchors[at])}</div>`;
/** The right-column counter: slow and fast values (the trace's vars "slow value" / "fast value"). */
export function valuesCard(P, f, o = {}) {
  if (o.fs) f = { vars: { slow: o.fs.vars.slow, fast: f.vars.fast } };
  const row = (cap, v, col) => `<div style="display:flex;justify-content:space-between;gap:30px;align-items:baseline"><span style="font-size:44px;font-weight:650;color:${col};font-family:'JetBrains Mono',monospace">${cap}</span><span style="font-family:'JetBrains Mono',monospace;font-size:76px;font-weight:700;line-height:1.08;color:${o.same ? P.foundInk : P.ink}">${v === null || v === undefined ? "–" : num(v)}</span></div>`;
  return `<div style="background:${P.raised};border:3px solid ${o.same ? P.found : P.rule};border-radius:18px;padding:8px 30px 10px;box-shadow:0 18px 50px rgba(0,0,0,.18);min-width:290px">${row("slow", f.vars.slow, P.teal)}${row("fast", f.vars.fast, P.indigo)}</div>`;
}
/** The predict card: "Pause · what happens next?" + the question; then the answer (with options for a choice predict). */
export function predictCard(P, p, ans, body, answerHtml) {
  const opts = p.options ? `<div style="display:flex;gap:22px;justify-content:center;margin-top:12px">${p.options.map((v) => {
    const right = v === p.answer;
    return `<div style="padding:4px 24px;border-radius:14px;border:3px solid ${ans && right ? P.found : P.rule};background:${ans && right ? P.found : P.raised};font-size:48px;font-weight:700;color:${ans && right ? "#FFFFFF" : ans ? P.ink3 : P.ink}">${esc(v)}</div>`;
  }).join("")}</div>` : "";
  return `<div style="background:${P.raised};border:3px solid ${ans ? P.found : P.coral};border-radius:18px;padding:14px 36px 18px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
    <div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans ? P.foundInk : P.coralInk}">${ans ? "Answer" : "Pause · what happens next?"}</div>
    <div style="font-size:50px;font-weight:650;color:${P.ink};margin-top:6px">${ans && answerHtml ? answerHtml : body}</div>${opts}</div>`;
}
/** The fast-forward counter. */
export const stepCard = (P, i, n) => line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(i))} <span style="color:${P.ink3}">of</span> ${mono(String(n))}`, { size: 48 });
/** The cost card (time and space, from the lesson). */
export function costCard(P) {
  return line1(P, `<div style="font-size:60px;font-weight:700">${mono(D.time, P.foundInk)} <span style="font-size:46px;color:${P.ink2}">time</span></div><div style="font-size:46px;color:${P.ink2};margin-top:2px">${mono(D.space, P.coralInk)} space</div>`, { edge: P.found, bw: 3 });
}

/** The end card scene (s06): the square in late-morning light, lamps lit, "Your turn. / Step through it yourself / Stage · <track label>". */
export function endScene(ctx, o = {}) {
  const S = setup(ctx, o);
  const { W, P, DUR, brow, world } = S;
  const r = rig(W);
  const panel = "rgba(250,250,249,0.9)";
  const end = tag(W, `<div style="text-align:center;background:${panel};padding:34px 64px;border-radius:28px;box-shadow:0 24px 70px rgba(0,0,0,.18)">
    <div style="font-size:104px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
    <div style="font-size:52px;color:${P.ink};margin-top:10px">Step through it yourself</div>
    <div style="display:inline-block;margin-top:26px;padding:14px 34px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">Stage · ${esc(D.label)}</div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40, style: `background:${panel};padding:6px 18px;border-radius:12px` });
  const cam = camRig(o.cam);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const warm = ramp(t, 0, 3, E.inOutSine);
    world(t, { sun: lerp(0.3, 0.75, warm), storm: 0.05, glow: lerp(0.5, 1, warm), haze: 0.3, ...(o.world ?? {}) });
    r.set(t, F.length - 1, { nameOp: 0, back: { color: P.found, glow: 0.3 }, ...(o.rig ?? {}) });
    const ek = ramp(t, 0.4, 0.7, E.out);
    hud(end, 960, 520, ek, { ax: -50, ay: -50, scale: lerp(0.94, 1, ek) });
    hud(mark, 1824, 1010, ek, { ax: -100, ay: -100 });
  }
  return { W, frame };
}
export { E, ramp, win, clamp, lerp, tag, hud, text, pin, camRig, THREE, arrow, TOPY };
