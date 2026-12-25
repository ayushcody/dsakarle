// tp.js: the Converging short's shared set-up, HUD pieces and its counter rig (the Two Pointers film's market world).
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next frame, so every look, drop and step on screen is a real step of the tracer.
//   Tara = left (teal pointer, ptrA), Arjun = right (indigo pointer, ptrB). They stand in front of the counter beside
//   their pointers, name pills on the ground in front. A compare rings both tiles coral; a dropped number ("discarded")
//   sinks back and turns grey; the pair ("found") rises found-green.
import { E, ramp, win, lerp, clamp, bump, tag, hud, text, pin, pill, walker, beam } from "./lib.js";
import { setup as marketSetup, stall, numRow, marker, X, CH, CZ, FRONT, SIDE } from "./market.js";
import D from "./data.js";

export const F = D.frames;
export const N = D.nums.length;
export const LAST = F.length - 1;

export function setup(ctx, o = {}) {
  const S = marketSetup(ctx, o);
  const st = stall(S.W);
  const cue = ctx.info.cues;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const world = (t, s = {}) => {
    S.W.mood({ sun: s.sun ?? 0.1, aperture: s.aperture ?? 0.0005, bloom: s.bloom ?? 0.32 });
    S.back.set(t, { glow: s.glow ?? 0 });
    st.set(t, { lamps: s.lamps });
  };
  return { ...S, st, c, world };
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
  const name = pill(W, `${who}${role ? ` <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${role}</span>` : ""}`, { size: o.size ?? 46, weight: 700, color: col, style: `border:3px solid ${col}` });
  return {
    set(s = {}) {
      const sc = s.scale ?? 1.45, fade = s.fade ?? 1;
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 1.35, hop: s.hop ?? 0, fade, face: s.face ?? 1, scale: sc, refDist: 12 });
      pin(W, name, [(s.x ?? 0) + (s.pillDx ?? 0), 0.06, (s.z ?? 1.35) + (s.pillDz ?? 0.95)], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 12, scale: s.nameScale ?? 1 });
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
/** The right-column counter: the target, and how many looks (compare steps) so far. */
export function varsCard(P, rows, o = {}) {
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:18px;padding:10px 30px 14px;box-shadow:0 18px 50px rgba(0,0,0,.18);font-family:'JetBrains Mono',monospace;font-weight:700;line-height:1.08">
    ${rows.map(([l, v, col]) => `<div style="display:flex;align-items:baseline;justify-content:space-between;gap:28px;color:${col ?? P.ink}"><span style="font-size:44px">${l}</span><span style="font-size:76px">${v}</span></div>`).join("")}</div>`;
}
export const counterRows = (P, f) => [["target", String(D.target), P.coralInk], ["looks", String(f.looks), P.ink]];
/** The predict card: the trace's own question, then its answer. */
export function predictCard(P, p, ans) {
  return `<div style="max-width:1180px;white-space:normal;background:${P.raised};border:3px solid ${ans ? P.found : P.coral};border-radius:18px;padding:14px 36px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
    <div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans ? P.foundInk : P.coralInk}">${ans ? "Answer" : "Pause · what happens next?"}</div>
    <div style="font-size:50px;font-weight:650;color:${ans ? P.foundInk : P.ink};margin-top:6px">${ans ? p.answer : p.prompt}</div></div>`;
}
/** The last look at or before frame k: the sum on screen, from the trace's own vars. */
export function lastLook(k) {
  for (let j = Math.min(k, LAST); j >= 0; j--) if (F[j].at === "compare") return F[j];
  return null;
}
export function sumHtml(P, k, o = {}) {
  const f = lastLook(k);
  if (!f) return "";
  const s = f.vars.total, cmp = s < D.target ? "&lt;" : s > D.target ? "&gt;" : "=";
  const col = s === D.target ? P.foundInk : P.coralInk;
  return `${mono(D.nums[f.left], P.teal)} <span style="color:${P.ink3}">+</span> ${mono(D.nums[f.right], P.indigo)} <span style="color:${P.ink3}">=</span> ${mono(s, col)}${o.verdict === false ? "" : ` <span style="color:${P.ink3}">${cmp}</span> ${mono(D.target, P.ink2)}`}`;
}

/** The counter rig. r.set(t, fpos, {fade, morph(i), idxOp, nameOp, cast, taraAt, arjunAt, trail, glow, markers}) */
export function rig(W, o = {}) {
  const P = W.P;
  const row = numRow(W, D.nums, { name: "nums", nameDx: 1.95 });
  const L = marker(W, "left", P.teal), R = marker(W, "right", P.indigo);
  const tara = member(W, "Tara", "left"), arjun = member(W, "Arjun", "right");
  const trL = beam(W, P.teal, { r: 0.05 }), trR = beam(W, P.indigo, { r: 0.05 });
  const has = (f, i, role) => (f.marks[String(i)] ?? []).includes(role);
  const lastP = F.slice().reverse().find((f) => f.left !== undefined && f.left !== null);
  return {
    row, X,
    set(t, fpos, s = {}) {
      const fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = clamp(fp - k), A = F[k], B = F[Math.min(k + 1, LAST)];
      const fade = s.fade ?? 1, ue = E.inOut(u);
      const mix = (role) => D.nums.map((_, i) => (has(A, i, role) ? (has(B, i, role) ? 1 : 1 - ue) : has(B, i, role) ? ue : 0));
      const gone = mix("discarded"), cmp = mix("compare"), found = mix("found");
      const glow = s.glow ?? 0;
      row.set({
        fade,
        each: (i) => {
          const m = s.morph ? s.morph(i) : null;
          const fk = Math.max(found[i], glow * (D.found.includes(i) ? 1 : 0));
          const tint = fk > 0.01 ? P.found : cmp[i] > 0.01 ? P.coral : gone[i] > 0.01 ? "#8F8984" : undefined;
          const tintK = fk > 0.01 ? 0.8 * fk : cmp[i] > 0.01 ? 0.6 * cmp[i] : 0.75 * gone[i];
          return {
            ...(m ?? {}),
            z: -0.42 * gone[i], tint, tintK, edge: cmp[i] > 0.5 ? P.coral : fk > 0.5 ? P.found : undefined,
            color: fk > 0.5 ? "#fff" : gone[i] > 0.5 ? P.ink3 : P.ink, lift: (m?.lift ?? 0) + 0.28 * fk + 0.12 * bump(fp, (D.drop[String(i)] ?? -9) - 1, 1),
            labelOp: (m?.labelOp ?? 1) * lerp(1, 0.6, gone[i]),
          };
        },
        idxOp: s.idxOp ?? 1, nameOp: s.rowName ?? 1,
      });
      // the pointers: over the tiles their indexes are on (the done frame has none: they stay where they met)
      const lA = A.left ?? lastP.left, lB = B.left ?? lA, rA = A.right ?? lastP.right, rB = B.right ?? rA;
      const lx = lerp(X(lA), X(lB), ue), rx = lerp(X(rA), X(rB), ue);
      const mk = (s.markers ?? 1) * fade;
      L.set({ x: lx, y: CH + 1.12, fade: mk * (s.markL ?? 1), t });
      R.set({ x: rx, y: CH + 1.12, fade: mk * (s.markR ?? 1), t });
      // Tara and Arjun walk with their pointers (a small hop while walking)
      const walkL = lA !== lB ? bump(u, 0, 1) : 0, walkR = rA !== rB ? bump(u, 0, 1) : 0;
      const cast = (s.cast ?? 1) * fade;
      tara.set(s.taraAt ? { ...s.taraAt, fade: (s.taraAt.fade ?? 1) * cast } : { x: lx - SIDE, face: 1, hop: 0.12 * walkL * Math.abs(Math.sin(t * 9)), fade: cast, nameOp: s.nameOp ?? 1 });
      arjun.set(s.arjunAt ? { ...s.arjunAt, fade: (s.arjunAt.fade ?? 1) * cast } : { x: rx + SIDE, face: -1, hop: 0.12 * walkR * Math.abs(Math.sin(t * 9 + 1)), fade: cast, nameOp: s.nameOp ?? 1 });
      // the signature's light trails: the walk each pointer made, from its end to the pair
      const tk = s.trail ?? 0, yT = CH + 0.05, zT = FRONT - 0.12;
      trL.set({ x0: X(0), x1: lerp(X(0), X(D.found[0]), tk), y: yT, z: zT, fade: fade * clamp(tk * 4) });
      trR.set({ x0: lerp(X(N - 1), X(D.found[1]), tk), x1: X(N - 1), y: yT, z: zT, fade: fade * clamp(tk * 4) });
    },
  };
}
export { E, ramp, win, clamp, lerp, bump, tag, hud, text, pin, X, CH, CZ, SIDE };
