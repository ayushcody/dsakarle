// bs.js: the Binary Search shorts' shared set-up, HUD pieces and the row rig (the lesson film's valley station world).
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next frame, so every pointer move, every dropped half and every look on screen is a real tracer step.
//   lo = the teal arrow (Tara's end of the row), hi = the indigo arrow (Arjun's end), mid = the coral marker,
//   the coral frame = the window still in play; dropped cells sink and grey, the compared cell rings coral,
//   the answer rises found-green.
import { E, ramp, win, lerp, clamp, bump, studio, eyebrow, tag, hud, pin, pill, text, tara as mkTara, arjun as mkArjun, v3 } from "./lib.js";
import { cinematic } from "./cine.js";
import { station, row, moodOf, PY } from "./world.js";
import D from "./data.js";

export const F = D.frames, N = D.nums.length, LAST = F.length - 1;
export const RZ = 2.6, S = 1.05;

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { floorY: PY }), { fogNear: 30, fogFar: 120 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Binary search");
  const st = station(W);
  const c = (k, d = 1e9) => cue[k] ?? d;
  /** the station at mood k (0 golden afternoon … 1 dusk) with the departure board showing `board` */
  const world = (t, k, board) => st.set(t, { board, lantern: moodOf(W, k, { aperture: o.aperture ?? 0.0012 }) });
  return { W, P, DUR, brow, c, st, world };
}

/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps on to its frame. */
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}

// the last lo / hi / mid / window at or before each frame (the done frame drops its pointers; they stay where they met)
const KNOWN = [];
F.forEach((f, i) => {
  const p = KNOWN[i - 1] ?? {};
  KNOWN.push({ lo: f.lo ?? p.lo, hi: f.hi ?? p.hi, mid: f.mid ?? p.mid, win: f.win ?? p.win });
});

/** pin(), but the pill is nudged so its whole box stays inside the frame; once its owner is well outside, it fades out. */
export function pinIn(W, el, p, op, o = {}) {
  const q = v3(p[0], p[1], p[2]), dist = W.camera.position.distanceTo(q); q.project(W.camera);
  const x = (q.x * 0.5 + 0.5) * 1920, y = (-q.y * 0.5 + 0.5) * 1080;
  const s = Math.max(o.refDist ? clamp(o.refDist / dist, 0.35, 2.5) : 1, (o.minPx ?? 40) / el.__size);
  const hw = el.offsetWidth * s / 2 + 24, hh = el.offsetHeight * s / 2 + 24;
  const dx = clamp(x, hw, 1920 - hw) - x, dy = clamp(y, hh, 1080 - hh) - y;
  const off = Math.max(Math.abs(dx) / hw, Math.abs(dy) / (hh * 1.6));
  pin(W, el, p, op * (1 - clamp((off - 1) / 0.4)), { ...o, dx, dy });
}

/** The row rig. r.set(t, fpos, {fade, morph(i) → {lift, dz, fade}, idxOp, nameOp, ptrOp, winOp, state(i), lift(i),
 *  taraAt, arjunAt, cast, refDist}) */
export function rig(W, o = {}) {
  const P = W.P, R = row(W, { z: RZ, S });
  const X = (i) => R.X(i, N);
  const tara = mkTara(W, { lantern: false, name: null }), arjun = mkArjun(W, { lantern: false, name: null });
  const pillOf = (who, color) => pill(W, who, { size: 38, weight: 700, color });  // the kit's name pill, kept in frame
  const names = { tara: pillOf("Tara", P.teal), arjun: pillOf("Arjun", P.indigo) };
  const namePin = (el, a) => pinIn(W, el, [a.x, (a.y ?? 0) - 0.05, a.z + 0.7], a.fade * (a.nameOp ?? 1), { refDist: a.refDist });
  const has = (f, i, role) => (f.marks[String(i)] ?? []).includes(role);
  return {
    R, X,
    set(t, fpos, s = {}) {
      const fp = clamp(fpos, 0, LAST), k = Math.min(LAST, Math.floor(fp + 1e-6)), u = clamp(fp - k), ue = E.inOut(u);
      const A = F[k], B = F[Math.min(k + 1, LAST)], KA = KNOWN[k], KB = KNOWN[Math.min(k + 1, LAST)];
      const Kd = u >= 0.5 ? B : A, fade = s.fade ?? 1;
      const mix = (role, i) => (has(A, i, role) ? (has(B, i, role) ? 1 : 1 - ue) : has(B, i, role) ? ue : 0);
      const stateOf = (i) => s.state?.(i) ?? (has(Kd, i, "found") ? "found" : has(Kd, i, "compare") ? "cmp" : has(Kd, i, "discarded") ? "gone" : "live");
      const midK = A.mid != null && B.mid != null ? 1 : A.mid != null ? 1 - ue : B.mid != null ? ue : 0;
      const midX = A.mid != null && B.mid != null ? lerp(X(A.mid), X(B.mid), ue) : X(A.mid ?? B.mid ?? 0);
      const wa = KA.win, wb = KB.win;
      const winK = (A.win ? 1 : 0) * (B.win ? 1 : 1 - ue) + (A.win ? 0 : B.win ? ue : 0);
      const ptrK = (f) => (f.lo != null ? 1 : 0);
      const pK = ptrK(A) * (ptrK(B) ? 1 : 1 - ue) + (ptrK(A) ? 0 : ptrK(B) * ue);
      R.set(t, {
        vals: D.nums, fade, refDist: s.refDist ?? 15, nameOp: s.nameOp ?? 1, idxOp: s.idxOp ?? 1,
        state: stateOf,
        // a dropped cell sinks smoothly (the row sinks "gone" cells by 0.22 at once: undo that and ease it instead)
        lift: (i) => {
          const m = s.morph ? s.morph(i) : null;
          return -0.22 * mix("discarded", i) + (stateOf(i) === "gone" ? 0.22 : 0) + 0.32 * mix("found", i) + 0.14 * mix("compare", i)
            + (m?.lift ?? 0) + (s.lift ? s.lift(i) : 0);
        },
        dz: s.morph ? (i) => s.morph(i).dz ?? 0 : undefined,
        lo: Kd.lo ?? KB.lo, hi: Kd.hi ?? KB.hi, loX: lerp(X(KA.lo), X(KB.lo), ue), hiX: lerp(X(KA.hi), X(KB.hi), ue),
        loOp: (s.ptrOp ?? 1) * pK * (s.loOp ?? 1), hiOp: (s.ptrOp ?? 1) * pK * (s.hiOp ?? 1),
        mid: Kd.mid ?? null, midX, midOp: (s.ptrOp ?? 1) * midK * (s.midOp ?? 1),
        win: wa ?? wb, winX0: lerp(X((wa ?? wb)[0]), X((wb ?? wa)[0]), ue), winX1: lerp(X((wa ?? wb)[1]), X((wb ?? wa)[1]), ue),
        winOp: (s.winOp ?? 1) * winK,
      });
      // the cast at the two ends of the row (Tara by lo's end, Arjun by hi's end); name pills on the ground in front
      const cast = s.cast ?? fade;
      const tA = { x: X(0) - 2.2, z: RZ + 0.5, face: 1, scale: 1.4, refDist: 11, nameOp: s.nameOp ?? 1, ...(s.taraAt ?? {}) };
      const aA = { x: X(N - 1) + (o.arjunDx ?? 1.6), z: RZ + 0.5, face: -1, scale: 1.4, refDist: 11, nameOp: s.nameOp ?? 1, ...(s.arjunAt ?? {}) };
      const tS = { ...tA, fade: cast * (tA.fade ?? 1), glow: 0.3 }, aS = { ...aA, fade: cast * (aA.fade ?? 1), glow: 0.3 };
      tara.set(tS); arjun.set(aS); namePin(names.tara, tS); namePin(names.arjun, aS);
    },
  };
}

/** A small hop while a character speaks (t0 = the cue of their line). */
export const talk = (t, t0, d = 0.6) => (t > t0 && t < t0 + d ? Math.sin(Math.PI * (t - t0) / d) * 0.3 : 0);

// ---------------------------------------------------------------- HUD (the pilot's)
export const mono = (s, c) => `<span style="font-family:'JetBrains Mono',monospace;${c ? `color:${c};` : ""}">${s}</span>`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export function line1(P, html, o = {}) {
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:16px;padding:12px 30px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:${o.size ?? 48}px;font-weight:${o.weight ?? 600};color:${o.color ?? P.ink};text-align:center;${o.wrap ? `white-space:normal;text-wrap:balance;max-width:${o.wrap}px;` : ""}">${html}</div>`;
}
/** The rule card: the Stage's own words for a trace step (anchors); a code part ("lo = mid + 1") on its own mono line. */
export function ruleCard(P, at, o = {}) {
  const a = D.anchors[at], i = a.indexOf(": ");
  let head = a, code = "";
  if (i > 0) {
    const name = a.slice(0, i), rest = a.slice(i + 2), m = rest.match(/^(.*?)\s*\(([^()]*=[^()]*)\)$/);
    if (m) { head = `${name}: ${m[1]}`; code = m[2]; } else if (/^[\w[\]]+\s*=/.test(rest)) { head = name; code = rest; }
  }
  return line1(P, `${esc(head)}${code ? `<div style="font-family:'JetBrains Mono',monospace;font-size:44px;color:${P.coralInk};margin-top:4px">${esc(code)}</div>` : ""}`,
    { size: 50, edge: P.coral, bw: 3, wrap: 960, ...o });
}
/** The top-right counter: rows of [label, value, colour]. */
export function counter(P, rows, o = {}) {
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:18px;padding:10px 30px 14px;box-shadow:0 18px 50px rgba(0,0,0,.18);line-height:1.08">
    ${rows.map(([l, v, col]) => `<div style="display:flex;align-items:baseline;justify-content:space-between;gap:28px;color:${col ?? P.ink}"><span style="font-size:40px;font-weight:650">${l}</span><span style="font-family:'JetBrains Mono',monospace;font-weight:700;font-size:76px">${v}</span></div>`).join("")}</div>`;
}
/** The predict card: the trace's own question and options, then its answer. */
export function predictCard(P, p, ans) {
  const opt = (s) => { const good = s === p.answer; return `<span style="display:inline-block;margin:0 12px;padding:6px 24px;border-radius:14px;border:3px solid ${ans ? (good ? P.found : P.rule) : P.rule};color:${ans ? (good ? P.foundInk : P.ink3) : P.ink};background:${ans && good ? "rgba(22,163,74,.10)" : P.raised};${ans && !good ? "opacity:.55;" : ""}">${ans && good ? "✓ " : ""}${esc(s)}</span>`; };
  return `<div style="max-width:1240px;white-space:normal;background:${P.raised};border:3px solid ${ans ? P.found : P.coral};border-radius:18px;padding:14px 36px 18px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
    <div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans ? P.foundInk : P.coralInk}">${ans ? "Answer" : "Pause · what happens next?"}</div>
    <div style="font-size:48px;font-weight:650;color:${P.ink};margin-top:6px">${esc(p.prompt)}</div>
    <div style="font-size:44px;font-weight:650;margin-top:12px;white-space:nowrap">${p.options.map(opt).join("")}</div></div>`;
}
/** The one line of code a frame runs, built from the frame's own vars and the Stage's anchor (never typed by hand). */
export function stepCode(f) {
  const v = f.vars;
  switch (f.at) {
    case "init": return `lo = ${v.lo} · hi = ${v.hi}`;
    case "mid": return `mid = ${v.lo} + (${v.hi} − ${v.lo}) / 2 = ${v.mid}`;
    case "check": case "compare": return `nums[${v.mid}] = ${D.nums[v.mid]} · ${f.ann[0]}`;
    case "done": return `return ${D.result}`;
  }
  const m = D.anchors[f.at].match(/\b(lo|hi) = ([^,()]+?)\s*(?:\)|,|$)/);
  return m ? `${m[1]} = ${m[2]} = ${v[m[1]]}` : f.ann[0] ?? "";
}
export const codeLine = (P, f, o = {}) => line1(P, mono(esc(stepCode(f)), o.color), { size: o.size ?? 56, weight: 650, edge: o.edge ?? (f.at === "check" || f.at === "compare" ? P.coral : P.amber), bw: 3 });
export { E, ramp, win, lerp, clamp, bump, tag, hud, pin, pill, text, esc };
