// tp.js: the Same direction short's shared set-up, HUD pieces and its tray rig (the Two Pointers film's market world).
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next frame, so every read, skip and write on screen is a real step of the tracer.
//   Tara = slow (teal pointer, ptrA), Arjun = fast (indigo pointer, ptrB). Both stand in front of the counter beside
//   their pointers, name pills on the ground in front. A compare rings both tokens coral; a passed duplicate
//   ("discarded") sinks back and turns grey; a write ("changed") flashes yellow while the new value lands; the kept
//   prefix (the trace's window) sits in a coral frame with its note ("2 unique"); at the end the keepers ("found")
//   rise found-green.
import { E, THREE, ramp, win, lerp, clamp, bump, tag, hud, text, pin, pill, walker, card, frame as spanFrame } from "./lib.js";
import { setup as marketSetup, stall, numRow, marker, CH, CZ, FRONT } from "./market.js";
import D from "./data.js";

export const F = D.frames;
export const N = D.nums.length;
export const LAST = F.length - 1;
export const GAP = 1.08;
export const X = (i) => (i - (N - 1) / 2) * GAP;
export const SIDE = GAP / 2;

export function setup(ctx, o = {}) {
  const S = marketSetup(ctx, o);
  const st = stall(S.W);
  const cue = ctx.info.cues;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const world = (t, s = {}) => {
    S.W.mood({ sun: s.sun ?? 0.12, aperture: s.aperture ?? 0.0005, bloom: s.bloom ?? 0.32 });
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
      const sc = s.scale ?? 1.4, fade = s.fade ?? 1;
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
/** The right-column counter: the two indexes (the trace's vars). */
export function varsCard(P, f, o = {}) {
  const rows = [["slow", f.vars.slow, P.teal], ["fast", f.vars.fast ?? "–", P.indigo], ["unique", f.kept, o.green ? P.foundInk : P.coralInk]];
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:18px;padding:10px 30px 14px;box-shadow:0 18px 50px rgba(0,0,0,.18);font-family:'JetBrains Mono',monospace;font-weight:700;line-height:1.08">
    ${rows.map(([l, v, col]) => `<div style="display:flex;align-items:baseline;justify-content:space-between;gap:28px;color:${col}"><span style="font-size:44px">${l}</span><span style="font-size:76px">${v}</span></div>`).join("")}</div>`;
}
/** The predict card: the trace's own question, then its answer. */
export function predictCard(P, p, ans) {
  return `<div style="max-width:1240px;white-space:normal;background:${P.raised};border:3px solid ${ans ? P.found : P.coral};border-radius:18px;padding:14px 36px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
    <div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans ? P.foundInk : P.coralInk}">${ans ? "Answer" : "Pause · what happens next?"}</div>
    <div style="font-size:48px;font-weight:650;color:${ans ? P.foundInk : P.ink};margin-top:6px">${ans ? p.answer : p.prompt}</div></div>`;
}
/** The compare line: nums[fast] against nums[slow], from the frame's own cells and pointers. */
export function cmpHtml(P, f) {
  if (f.fast === undefined || f.fast === null) return "";
  const a = f.cells[f.fast], b = f.cells[f.slow], same = a === b;
  return `${mono("nums[fast]", P.indigo)} ${mono(a, P.indigo)} <span style="color:${P.ink3}">${same ? "=" : "≠"}</span> ${mono(b, P.teal)} ${mono("nums[slow]", P.teal)}`;
}

/** The tray rig. r.set(t, fpos, {fade, idxOp, cast, taraAt, arjunAt, glow, wave, markers, frameOp}) */
export function rig(W, o = {}) {
  const P = W.P;
  const row = numRow(W, D.nums, { gap: GAP, w: 0.86, h: 0.86, size: 64 });
  const tray = card(W, { color: "#8A6446" });
  const S = marker(W, "slow", P.teal), Fm = marker(W, "fast", P.indigo);
  const tara = member(W, "Tara", "slow"), arjun = member(W, "Arjun", "fast");
  const span = spanFrame(W, { color: P.coral });
  const note = pill(W, "", { size: 46, weight: 700, color: P.coralInk, font: "mono" });
  const has = (f, i, role) => (f.marks[String(i)] ?? []).includes(role);
  const lastP = F.slice().reverse().find((f) => f.slow !== undefined && f.slow !== null);
  const green = new THREE.Color(P.found), coral = new THREE.Color(P.coral), tmp = new THREE.Color();
  return {
    row, X,
    set(t, fpos, s = {}) {
      const fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = clamp(fp - k), A = F[k], B = F[Math.min(k + 1, LAST)];
      const fade = s.fade ?? 1, ue = E.inOut(u);
      const mix = (role) => D.nums.map((_, i) => (has(A, i, role) ? (has(B, i, role) ? 1 : 1 - ue) : has(B, i, role) ? ue : 0));
      const gone = mix("discarded"), cmp = mix("compare"), found = mix("found"), chg = mix("changed");
      const wave = s.wave ?? null; // the signature's found-green wave: time each keeper rises
      tray.set({ x: 0, y: CH + 0.04, z: CZ, w: N * GAP + 0.3, h: 0.08, d: 1.05, fade });
      row.set({
        fade,
        each: (i) => {
          const fk = Math.max(found[i], wave ? wave(i) : 0);
          const ch = chg[i] * (B.marks[String(i)]?.includes("changed") ? bump(u, 0, 1) : 1);
          const tint = fk > 0.01 ? P.found : ch > 0.01 ? P.changed : cmp[i] > 0.01 ? P.coral : gone[i] > 0.01 ? "#8F8984" : undefined;
          const tintK = fk > 0.01 ? 0.8 * fk : ch > 0.01 ? 0.85 * ch : cmp[i] > 0.01 ? 0.6 * cmp[i] : 0.75 * gone[i];
          // a write lands at the half-way point of its step
          const txt = String((u > 0.5 ? B : A).cells[i]);
          const ex = s.extra ? s.extra(i) || {} : {};
          return {
            ...ex, ...(ex.tint ? {} : { tint, tintK }),
            z: -0.4 * gone[i], edge: ex.edge ?? (cmp[i] > 0.5 ? P.coral : fk > 0.5 ? P.found : undefined), text: txt,
            color: fk > 0.5 ? "#fff" : gone[i] > 0.5 ? P.ink3 : P.ink, lift: (ex.lift ?? 0) + 0.3 * fk + 0.35 * bump(u, 0.2, 0.8) * (B.marks[String(i)]?.includes("changed") && !A.marks[String(i)]?.includes("changed") ? 1 : 0),
            labelOp: lerp(1, 0.6, gone[i]),
          };
        },
        idxOp: s.idxOp ?? 1, nameOp: 0,
      });
      // the kept prefix: the trace's window, grown with the step
      const wA = A.window, wB = B.window ?? wA;
      const x0 = X(0) - 0.52, x1 = lerp(X(wA.end), X(wB.end), ue) + 0.52;
      const fk = s.frameGreen ?? 0;
      tmp.copy(coral).lerp(green, fk);
      span.set({ x0, x1, z: CZ, y: CH + 0.04, h: 1.1, d: 0.86, fade: fade * (s.frameOp ?? 1), color: "#" + tmp.getHexString() });
      text(note, (u > 0.5 ? B : A).note ?? "");
      note.style.color = fk > 0.5 ? P.foundInk : P.coralInk;
      pin(W, note, [(x0 + x1) / 2, CH + 1.1 + 0.5 + (s.noteDy ?? 0), CZ], fade * (s.frameOp ?? 1) * (s.noteOp ?? 0), { refDist: 12 });
      // the pointers: over the tokens their indexes are on (the done frame has none: they stay where they finished)
      const sA = A.slow ?? lastP.slow, sB = B.slow ?? sA, fA = A.fast ?? lastP.fast, fB = B.fast ?? fA;
      const sx = lerp(X(sA), X(sB), ue), fx = lerp(X(fA ?? sA + 1), X(fB ?? fA ?? sA + 1), ue);
      const mk = (s.markers ?? 1) * fade;
      S.set({ x: sx, y: CH + 1.35, fade: mk * (s.markS ?? 1), t });
      Fm.set({ x: fx, y: CH + 1.35, fade: mk * (s.markF ?? 1) * (fA === undefined || fA === null ? 0 : 1), t });
      // Tara and Arjun walk with their pointers (a small hop while walking)
      const walkS = sA !== sB ? bump(u, 0, 1) : 0, walkF = fA !== fB ? bump(u, 0, 1) : 0;
      const cast = (s.cast ?? 1) * fade;
      tara.set(s.taraAt ? { ...s.taraAt, fade: (s.taraAt.fade ?? 1) * cast } : { x: sx - SIDE * 0.9, face: 1, hop: 0.12 * walkS * Math.abs(Math.sin(t * 9)), fade: cast, nameOp: s.nameOp ?? 1, pillDx: -0.35 });
      arjun.set(s.arjunAt ? { ...s.arjunAt, fade: (s.arjunAt.fade ?? 1) * cast } : { x: fx + SIDE * 0.9, face: -1, hop: 0.12 * walkF * Math.abs(Math.sin(t * 9 + 1)), fade: cast, nameOp: s.nameOp ?? 1, pillDx: 0.35 });
    },
  };
}
export { E, ramp, win, clamp, lerp, bump, tag, hud, text, pin, CH, CZ, FRONT };
