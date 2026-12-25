// str.js: the Palindrome short's shared set-up, HUD pieces and its shelf rig.
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next frame, so every skip, compare and step on screen is a real step of the tracer.
//   Tara = left (teal hand, ptrA), Arjun = right (indigo hand, ptrB). They stand at the two ends of the shelf with their
//   name pills on the ground in front; their hands float over the tiles their pointers are on. A skipped tile fades to a
//   ghost (the trace's "discarded"), a compare rings both tiles coral, a match links them with a thread of light that stays.
import { studio, eyebrow, walker, pill, pin, tag, hud, text, clamp, lerp, E, ramp, win, bump } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { letterRow, hand, thread, bunting } from "./tiles.js";
import D from "./data.js";

export const F = D.frames;
export const N = D.cells.length;
export const H = [1.75, 1.3, 0.88];             // the three nested arches, outside in

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: o.fov ?? 32 }), { fogNear: 40, fogFar: 170 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Palindrome");
  const c = (k, d = 1e9) => cue[k] ?? d;
  const bd = backdrop(W, { cx: 0, z: -9, seed: o.seed ?? 31 });
  const flags = o.bunting === false ? null : bunting(W, [-11, 6.4, -3.2], [11, 6.4, -3.2], { n: 18, sag: 0.9 });
  const world = (t, s = {}) => {
    W.mood({ sun: s.sun ?? 0.15, aperture: s.aperture ?? 0.0004, bloom: s.bloom ?? 0.5 });
    bd.set(t, { cloudFade: 0.8, glow: s.glow ?? 0 }); flags?.set(t, { lamps: s.lamps ?? 0 });
  };
  return { W, P, cue, DUR, brow, c, world };
}

/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps on to its frame. */
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}

/** A cast member with a name pill (who · role) on the ground in front of where they stand. */
export function member(W, who, role, o = {}) {
  const P = W.P, col = who === "Tara" ? P.teal : P.indigo;
  const w = walker(W, col, { scarf: who === "Tara" ? P.amber : P.coral, lantern: false });
  const name = pill(W, `${who} <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${role}</span>`, { size: o.size ?? 46, weight: 700, color: col, style: `border:3px solid ${col}` });
  return {
    set(s = {}) {
      const sc = s.scale ?? 2.0, fade = s.fade ?? 1;
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 0, fade, face: s.face ?? 1, scale: sc, refDist: 14 });
      pin(W, name, [(s.x ?? 0) + (s.pillDx ?? 0), 0.06, (s.z ?? 0) + (s.pillDz ?? 1.0)], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 15, scale: s.nameScale ?? 1 });
    },
  };
}

// ---------------------------------------------------------------- HUD (the pilot's)
export const mono = (s, c) => `<span style="font-family:'JetBrains Mono',monospace;${c ? `color:${c};` : ""}">${s}</span>`;
export function line1(P, html, o = {}) {
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:16px;padding:12px 30px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:${o.size ?? 48}px;font-weight:${o.weight ?? 600};color:${o.color ?? P.ink};text-align:center">${html}</div>`;
}
/** The rule card: the Stage's own words for a trace step (anchors). */
export const ruleCard = (P, at) => line1(P, D.anchors[at], { size: 50, edge: P.coral, bw: 3 });
/** The right-column card: the two indexes the method keeps. */
export function varsCard(P, f, o = {}) {
  const v = f.vars;
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:18px;padding:10px 30px 14px;box-shadow:0 18px 50px rgba(0,0,0,.18);font-family:'JetBrains Mono',monospace;font-weight:700;line-height:1.08">
    <div style="display:flex;align-items:baseline;justify-content:space-between;gap:24px;color:${P.teal}"><span style="font-size:44px">left</span><span style="font-size:80px">${v.left}</span></div>
    <div style="display:flex;align-items:baseline;justify-content:space-between;gap:24px;color:${P.indigo}"><span style="font-size:44px">right</span><span style="font-size:80px">${v.right}</span></div></div>`;
}
/** The predict card: the trace's own question, then its answer. */
export function predictCard(P, p, ans) {
  return `<div style="max-width:1180px;white-space:normal;background:${P.raised};border:3px solid ${ans ? P.found : P.coral};border-radius:18px;padding:14px 36px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
    <div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans ? P.foundInk : P.coralInk}">${ans ? "Answer" : "Pause · what happens next?"}</div>
    <div style="font-size:48px;font-weight:650;color:${ans ? P.foundInk : P.ink};margin-top:6px">${ans ? p.answer : p.prompt.replace(/'/g, "’")}</div></div>`;
}

/** The shelf rig. r.set(t, fpos, {fade, shelfFade, tileFade[], dy[], cast, hands, glow, arcK, taraAt, arjunAt}) */
export function rig(W, o = {}) {
  const P = W.P;
  const row = letterRow(W, D.cells);
  const X = row.X, TOP = row.top + 1.35;
  const hl = hand(W, P.teal, "left", { phase: 0 }), hr = hand(W, P.indigo, "right", { phase: 1.7, cuff: P.coral });
  const arcs = D.pairs.map(() => thread(W, P.found));
  const tara = member(W, "Tara", "left"), arjun = member(W, "Arjun", "right");
  const has = (f, i, role) => (f.marks[String(i)] ?? []).includes(role);
  return {
    row, X, TOP,
    set(t, fpos, s = {}) {
      const LAST = F.length - 1, fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = clamp(fp - k), A = F[k], B = F[Math.min(k + 1, LAST)];
      const fade = s.fade ?? 1, ue = E.inOut(u);
      const mix = (role) => D.cells.map((_, i) => (has(A, i, role) ? (has(B, i, role) ? 1 : 1 - ue) : has(B, i, role) ? ue : 0));
      const ghost = mix("discarded"), cmp = mix("compare"), found = mix("found");
      // a pair stays lightly green once it has matched (the trace marks it visited after the match frame)
      const matched = D.cells.map((_, i) => clamp(D.pairs.reduce((m, [a, b, mf]) => (i === a || i === b ? Math.max(m, clamp(fp - (mf - 1))) : m), 0)));
      const ring = D.cells.map((_, i) => (cmp[i] > found[i] ? P.coral : P.found));
      const ringK = D.cells.map((_, i) => Math.max(cmp[i], found[i] * 0.8, (s.glow ?? 0) * matched[i] * 0.6));
      const tintK = D.cells.map((_, i) => Math.max(0.32 * found[i], 0.18 * matched[i]));
      row.set(t, { fade, shelfFade: s.shelfFade ?? 1, tileFade: s.tileFade, dy: s.dy, ghost, ring, ringK, tint: P.found, tintK,
        lift: D.cells.map((_, i) => 0.12 * bump(fp, (D.pairs.find((p) => p[0] === i || p[1] === i) ?? [0, 0, -9])[2] - 1, 1)), idxOp: s.idxOp ?? 1 });
      // the hands: over the tiles their pointers are on (the done frame has no pointers: they stay where they met)
      const lA = A.left ?? F[LAST - 1].left, lB = B.left ?? lA, rA = A.right ?? F[LAST - 1].right, rB = B.right ?? rA;
      const lx = lerp(X(lA), X(lB), E.outBack(u)), rx = lerp(X(rA), X(rB), E.outBack(u));
      const apart = Math.max(0, (1.7 - (rx - lx)) / 2);
      const tapL = B.at === "compare" ? bump(u, 0.2, 0.8) : 0, tapR = B.at === "compare" || (B.at === "skip" && rA !== rB) ? bump(u, 0.1, 0.8) : 0;
      const hk = (s.hands ?? 1) * fade;
      const kL = s.handL ?? 1, kR = s.handR ?? 1; // fly in from the shelf's ends
      hl.set(t, { x: lerp(X(0) - 3, lx - apart, kL), y: TOP + 0.2 + 0.4 * (1 - kL), fade: hk * clamp(kL * 1.5), tap: tapL, labelOp: s.handLabels ?? 1 });
      hr.set(t, { x: lerp(X(N - 1) + 3, rx + apart, kR), y: TOP + 0.2 + 0.4 * (1 - kR), fade: hk * clamp(kR * 1.5), tap: tapR, labelOp: s.handLabels ?? 1 });
      // the threads of light: each pair links on the step into its match frame, and stays
      D.pairs.forEach(([a, b, mf], j) => arcs[j].set({ x0: X(a), x1: X(b), y: TOP + 0.08, z: 0, h: H[j], k: s.arcK ?? clamp(fp - (mf - 1)) , fade, pulse: 1 + 0.5 * (s.glow ?? 0) * Math.sin(t * 3 + j) }));
      // Tara and Arjun at the two ends of the shelf
      const cast = (s.cast ?? 1) * fade;
      tara.set(s.taraAt ? { ...s.taraAt, fade: (s.taraAt.fade ?? 1) * cast } : { x: X(0) - 1.5, z: 1.0, pillDx: 0.8, face: 1, fade: cast, nameOp: s.nameOp ?? 1 });
      arjun.set(s.arjunAt ? { ...s.arjunAt, fade: (s.arjunAt.fade ?? 1) * cast } : { x: X(N - 1) + 1.5, z: 1.0, pillDx: -0.8, face: -1, fade: cast, nameOp: s.nameOp ?? 1 });
    },
  };
}
export { E, ramp, win, clamp, lerp, tag, hud, text, pin, pill, bump };
