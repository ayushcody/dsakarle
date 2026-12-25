// srt.js: the shared set-up, HUD pieces and card-row rig of the three simple-sort shorts (bubble, selection, insertion),
// in the Sorting film's world (desk.js: the school veranda, the wooden desk, paper cards, the chalkboard).
// The same file sits in each of the three short folders (copied, not shared); per-sort details key off D.algo.
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next one, so every swap, slide, pick-up and drop on screen is a real step of the tracer.
//   Cards are keyed by value (every preset's values are distinct): a card sits on the slot of its index in the frame's
//   cells, or, when the trace has lifted it out (insertion's key: a null cell), floats amber over the gap.
//   Tara = the ptrA variable (teal: bubble end, selection i, insertion i); Arjun = ptrB (indigo: j).
//   Card colours from the trace's marks: compare coral, focus amber (selection's lowest, insertion's key), changed
//   light coral, found green. The trace's window is a frame on the desk (settled / sorted / the sorted hand).
import { E, ramp, win, lerp, clamp, bump, tag, hud, text, pin, pill, walker, bar, frame as winFrame, studio, eyebrow, THREE } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { veranda, desk, board, pcard, row } from "./desk.js";
import D from "./data.js";

export const F = D.frames;
export const N = D.nums.length;
export const LAST = F.length - 1;
export const G = 1.3;                                   // slot spacing
export const X = (i) => (i - (N - 1) / 2) * G;          // slot i's x
export const DY = 0.72;                                 // desk top
export const CZ = -0.15;                                // the row's z on the desk
export const KEYUP = 1.25;                              // how high a lifted key floats
export const CASTZ = 1.9;                              // where Tara and Arjun stand (in front of the desk)

/** Per-sort roles: who plays which variable, where they stand, the window's colour and name. */
export const ROLE = {
  "bubble-sort": { tara: "end", arjun: "j", taraX: (v) => X(v) + G / 2, arjunX: (v) => X(v) + G / 2, pair: true, win: "found", winName: "settled", jRest: -1, side: 1 },
  "selection-sort": { tara: "i", arjun: "j", taraX: (v) => X(v) - G / 2, arjunX: (v) => X(v) + G / 2, pair: false, win: "found", winName: "sorted", side: -1 },
  "insertion-sort": { tara: "i", arjun: "j", taraX: (v) => X(v) + G / 2, arjunX: (v) => X(v) - G / 2, pair: false, win: "teal", winName: "sorted hand", side: 0 },
}[D.algo];

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: 32 }), { fogNear: 40, fogFar: 160 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, D.label);
  const c = (k, d = 1e9) => cue[k] ?? d;
  const bd = backdrop(W, { seed: o.seed ?? 18 });
  const ver = veranda(W);
  const dk = desk(W, { w: N * G + 1.5, d: 2.2 });
  const chalk = board(W, { w: N * G + 3.2, h: 3.0 });
  const world = (t, s = {}) => {
    W.mood({ sun: s.sun ?? 0.12, aperture: s.aperture ?? 0.0004, bloom: s.bloom ?? 0.4 });
    bd.set(t, { cloudFade: 0.7, glow: s.glow ?? 0 });
    ver.set({ z: -6.2, glow: s.glow ?? 0 });
    chalk.set({ x: 0, y: 0.95, z: -1.75, fade: s.board ?? 1 });
    dk.set({ x: 0, z: 0 });
  };
  return { W, P, cue, DUR, brow, c, world };
}

/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps on to its frame. */
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}
/** Keys [[time, frame]] for frames a..b from the cues f<a>..f<b>, starting from frame a-1 (or a) at time 0. */
export const keysFor = (c, a, b, from = a - 1) => [[0, Math.max(0, from)], ...[...Array(b - a + 1)].map((_, k) => [c("f" + (a + k)), a + k])];

/** A cast member with a name pill (who · role) on the ground in front of where they stand. */
export function member(W, who, role, o = {}) {
  const P = W.P, col = who === "Tara" ? P.teal : P.indigo;
  const w = walker(W, col, { scarf: who === "Tara" ? P.amber : P.coral, lantern: false });
  const name = pill(W, `${who}${role ? ` <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${role}</span>` : ""}`, { size: o.size ?? 44, weight: 700, color: col, style: `border:3px solid ${col}` });
  return {
    set(s = {}) {
      const sc = s.scale ?? 1.2, fade = s.fade ?? 1, z = s.z ?? CASTZ;
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z, hop: s.hop ?? 0, fade, face: s.face ?? 1, scale: sc, refDist: 12 });
      pin(W, name, [(s.x ?? 0) + (s.pillDx ?? 0), 0.06, z + (s.pillDz ?? 0.42)], fade * (s.nameOp ?? 1), { refDist: 12, scale: s.nameScale ?? 1 });
    },
  };
}

/** the askew pose of card n on the desk before it becomes the row (s01, s02; fixed, no randomness) */
export const messy = (n) => ({ dx: [0.18, -0.16, 0.12, -0.1, 0.2, -0.14][n % 6], dz: [0.32, -0.18, 0.26, -0.08, 0.16, 0.3][n % 6], rz: [0.12, -0.1, 0.08, -0.14, 0.1, -0.06][n % 6] });

// ---------------------------------------------------------------- HUD
export const mono = (s, c) => `<span style="font-family:'JetBrains Mono',monospace;${c ? `color:${c};` : ""}">${s}</span>`;
export function line1(P, html, o = {}) {
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:16px;padding:12px 30px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:${o.size ?? 48}px;font-weight:${o.weight ?? 600};color:${o.color ?? P.ink};text-align:center">${html}</div>`;
}
/** The rule card: the Stage's own words for a trace step (anchors). */
export const ruleCard = (P, at) => line1(P, `<div style="white-space:normal;max-width:940px;line-height:1.15">${D.anchors[at]}</div>`, { size: 48, edge: P.coral, bw: 3 });
/** where the rule card and the predict card dock (left of the counter, clear of it) */
export const RULEX = 790;
/** The right-column counter. */
export function varsCard(P, rows, o = {}) {
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:18px;padding:10px 30px 14px;box-shadow:0 18px 50px rgba(0,0,0,.18);font-family:'JetBrains Mono',monospace;font-weight:700;line-height:1.08">
    ${rows.map(([l, v, col]) => `<div style="display:flex;align-items:baseline;justify-content:space-between;gap:28px;color:${col ?? P.ink}"><span style="font-size:44px">${l}</span><span style="font-size:76px">${v}</span></div>`).join("")}</div>`;
}
/** The counter's rows for frame f, per sort (all counted from the trace's frames by make_data.py). */
export function counterRows(P, f) {
  if (D.algo === "bubble-sort") {
    const sw = f.vars.swapped;
    return [["pass", f.pass ? String(f.pass) : "–", P.teal], ["swapped", sw === null || sw === undefined ? "–" : String(sw), sw ? P.coralInk : P.ink]];
  }
  if (D.algo === "selection-sort") return [["comparisons", String(f.comps), P.ink], ["swaps", String(f.swaps), P.coralInk]];
  return [["comparisons", String(f.comps), P.ink], ["slides", String(f.slides), P.amberInk]];
}
/** The predict card: the trace's own question, then its answer. */
export function predictCard(P, p, ans) {
  return `<div style="max-width:1100px;white-space:normal;background:${P.raised};border:3px solid ${ans ? P.found : P.coral};border-radius:18px;padding:14px 36px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
    <div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans ? P.foundInk : P.coralInk}">${ans ? "Answer" : "Pause · what happens next?"}</div>
    <div style="font-size:${!ans && p.prompt.length > 70 ? 44 : 50}px;font-weight:650;color:${ans ? P.foundInk : P.ink};margin-top:6px;line-height:1.2">${ans ? p.answer : p.prompt}</div></div>`;
}
/** The fast-forward counter. */
export const stepCard = (P, f) => line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(f.i))} <span style="color:${P.ink3}">of</span> ${mono(String(LAST))}`, { size: 56 });
/** The result row and the cost line. */
export const resultCard = (P) => line1(P, `sorted ${mono("[" + D.result.join(", ") + "]", P.foundInk)}`, { size: 64, weight: 700, edge: P.found, bw: 3 });
export const costCard = (P) => line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 56 });
/** The end card ("Your turn"), with the Stage track named as on the site. */
export function endCard(W) {
  const P = W.P, panel = "rgba(250,250,249,0.9)";
  const end = tag(W, `<div style="text-align:center;background:${panel};padding:34px 64px;border-radius:28px;box-shadow:0 24px 70px rgba(0,0,0,.18)">
    <div style="font-size:104px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
    <div style="font-size:52px;color:${P.ink};margin-top:10px">Step through it yourself</div>
    <div style="display:inline-block;margin-top:26px;padding:14px 34px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">Stage · <span style="font-family:'JetBrains Mono',monospace">${D.label}</span></div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40, style: `background:${panel};padding:6px 18px;border-radius:12px` });
  return (t, t0 = 0.4) => {
    const ek = ramp(t, t0, 0.7, E.out);
    hud(end, 960, 500, ek, { ax: -50, ay: -50, scale: lerp(0.94, 1, ek) });
    hud(mark, 1824, 1010, ek, { ax: -100, ay: -100 });
  };
}

// ---------------------------------------------------------------- the card-row rig
const ROLE_ORDER = ["found", "compare", "focus", "changed"];
const roleOf = (f, i) => { const m = f.marks[String(i)] ?? []; return ROLE_ORDER.find((r) => m.includes(r)) ?? null; };
/** where value v is in frame f: [x, up] (up = KEYUP when the trace holds it out of the row) */
function spot(f, v) {
  const i = f.cells.indexOf(v);
  if (i >= 0) return [X(i), 0, i];
  const g = f.cells.indexOf(null);
  return [X(g >= 0 ? g : 0), KEYUP, -1];
}
// a pointer variable's value at every frame, carried over the frames where the trace leaves it null
function carried(name, rest) {
  const raw = F.map((f, i) => (rest !== undefined && i > 0 && i < LAST && (f.vars[name] === null || f.vars[name] === undefined) ? rest : f.vars[name]));
  const first = raw.find((v) => v !== null && v !== undefined) ?? 0;
  let last = first;
  return raw.map((v) => (v === null || v === undefined ? last : (last = v)));
}

/** r.set(t, fpos, { fade, each(k, s), cast, nameOp, taraAt, arjunAt, strips, winOp, winLabel, glow, idxOp, keyLabel }) */
export function rig(W, o = {}) {
  const P = W.P;
  const cards = D.nums.map(() => pcard(W, { w: 1.0, h: 1.1, d: 0.3, size: 92 }));
  const slots = row(W, N, { gap: G, w: 1.0, h: 1.0 });
  const wf = winFrame(W, { color: ROLE.win === "teal" ? P.teal : P.found });
  const wl = pill(W, ROLE.winName, { size: 44, weight: 700, color: ROLE.win === "teal" ? P.teal : P.foundInk });
  const keyL = pill(W, `<span style="font-family:'JetBrains Mono',monospace">key</span>`, { size: 44, weight: 700, color: P.amberInk, style: `border:3px solid ${P.amber}` });
  const lowL = pill(W, `<span style="font-family:'JetBrains Mono',monospace">lowest</span>`, { size: 44, weight: 700, color: P.amberInk, style: `border:3px solid ${P.amber}` });
  const tara = member(W, "Tara", ROLE.tara), arjun = member(W, "Arjun", ROLE.arjun);
  const sA = bar(W, { w: ROLE.pair ? 2.3 : 1.0, d: 0.12 }), sT = bar(W, { w: 1.0, d: 0.12 });
  const PT = carried(ROLE.tara), PJ = carried(ROLE.arjun, ROLE.jRest);
  const cast = { tara, arjun };
  return {
    cards, cast,
    set(t, fpos, s = {}) {
      const fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = clamp(fp - k), A = F[k], B = F[Math.min(k + 1, LAST)];
      const fade = s.fade ?? 1, ue = E.inOut(u);
      // the cards
      D.nums.forEach((v, n) => {
        const [xa, ya, ia] = spot(A, v), [xb, yb, ib] = spot(B, v);
        const dx = xb - xa, sw = Math.sin(Math.PI * ue);
        let x = lerp(xa, xb, ue), up = lerp(ya, yb, ue), z = CZ, lift = 0;
        if (Math.abs(dx) > 0.01 && ya === 0 && yb === 0) {
          // a swap (or a slide): the card going right arcs over the back, the one going left passes in front
          if (dx > 0) { lift = (0.45 + 0.1 * Math.abs(dx) / G) * sw; z = CZ - 0.5 * sw; } else { lift = 0.12 * sw; z = CZ + 0.62 * sw; }
          if (D.algo === "insertion-sort") { lift = 0.1 * sw; z = CZ; }
        }
        const held = (u < 0.5 ? ia : ib) < 0;
        const ra = ia >= 0 ? roleOf(A, ia) : "focus", rb = ib >= 0 ? roleOf(B, ib) : "focus";
        const rr = u < 0.5 ? ra : rb, kk = ra === rb ? 1 : Math.abs(1 - 2 * ue);
        const glow = clamp(s.glow ?? 0);
        const col = { found: P.found, compare: P.coral, focus: P.amber, changed: P.coral }[rr];
        const tk = { found: 0.75, compare: 0.55, focus: 0.6, changed: 0.3 }[rr] ?? 0;
        let cs = { x, y: DY + 0.02 + up, z, lift, fade, tint: glow > 0.01 ? P.found : col ?? null, tintK: glow > 0.01 ? lerp(tk * kk, 0.75, glow) : tk * kk, text: v, color: (rr === "found" && kk > 0.5) || glow > 0.5 ? "#fff" : P.ink, refDist: 12 };
        if (held) cs.tint = P.amber, cs.tintK = 0.6;
        if (s.each) cs = s.each(n, cs, { ia, ib, ue }) ?? cs;
        cards[n].set(cs);
      });
      slots.set({ x0: X(0), y: DY, z: CZ, cells: Array(N).fill(null), fade: fade * (s.slotOp ?? 1), idxOp: s.idxOp ?? 1, refDist: 12 });
      // the key's and the lowest's labels
      const keyV = A.vars.key ?? null, keyB = B.vars.key ?? null;
      if (D.algo === "insertion-sort") {
        const kv = u < 0.5 ? keyV : keyB, heldNow = kv !== null && spot(u < 0.5 ? A : B, kv)[2] < 0;
        const kx = kv !== null ? lerp(spot(A, kv)[0], spot(B, kv)[0], ue) : 0;
        pin(W, keyL, [kx - 0.95, DY + KEYUP + 0.62, CZ], fade * (s.keyLabel ?? 1) * (heldNow ? 1 : 0), { refDist: 12 });
      }
      if (D.algo === "selection-sort") {
        const la = A.vars.lowest, lb = B.vars.lowest, on = (la ?? lb) !== null && (A.at !== "swap" && A.at !== "done");
        const lx = lerp(X(la ?? lb ?? 0), X(lb ?? la ?? 0), ue);
        pin(W, lowL, [lx, DY + 1.65, CZ], fade * (s.keyLabel ?? 1) * (on ? 1 : 0), { refDist: 12 });
      }
      // the trace's window
      const wa = A.window, wb = B.window, ww = wa ?? wb;
      const wop = (wa && wb ? 1 : wa ? 1 - ue : wb ? ue : 0) * fade * (s.winOp ?? 1);
      const ws = ww ? lerp((wa ?? wb).start, (wb ?? wa).start, ue) : 0, we = ww ? lerp((wa ?? wb).end, (wb ?? wa).end, ue) : 0;
      if (s.window) { const o2 = s.window(ws, we); if (o2) { wf.set({ x0: X(o2[0]) - G / 2 + 0.05, x1: X(o2[1]) + G / 2 - 0.05, y: DY, z: CZ, h: 1.25, d: 0.95, fade: fade * o2[2] }); } }
      else wf.set({ x0: X(ws) - G / 2 + 0.05, x1: X(we) + G / 2 - 0.05, y: DY, z: CZ, h: 1.25, d: 0.95, fade: wop });
      const lx = ROLE.win === "teal" ? X(0) - 0.05 : X(N - 1);
      const near = (f) => f.vars.key !== null && f.vars.key !== undefined && spot(f, f.vars.key)[2] < 0 && f.cells.indexOf(null) <= 1;
      const keyNear = D.algo === "insertion-sort" && (near(A) || near(B));
      pin(W, wl, [s.window ? X(0) : ROLE.win === "teal" ? X(ws) : (X(ws) + X(we)) / 2, DY + 1.35 + 0.42, CZ], (s.window ? 0 : wop) * (s.winLabel ?? 1) * (keyNear ? 0 : 1), { refDist: 12 });
      void lx;
      // the pointers: Tara and Arjun stand at their variables, a coloured strip on the desk under what they point at
      const ta = lerp(PT[k], PT[Math.min(k + 1, LAST)], ue), ja = lerp(PJ[k], PJ[Math.min(k + 1, LAST)], ue);
      const walkT = PT[k] !== PT[Math.min(k + 1, LAST)] ? bump(u, 0, 1) : 0, walkJ = PJ[k] !== PJ[Math.min(k + 1, LAST)] ? bump(u, 0, 1) : 0;
      const castOp = (s.cast ?? 1) * fade;
      const txp = ROLE.taraX(ta), jxp = ROLE.arjunX(ja);
      tara.set(s.taraAt ? { ...s.taraAt, fade: (s.taraAt.fade ?? 1) * castOp } : { x: txp, pillDx: 0.38 * ROLE.side, face: 1, hop: 0.12 * walkT * Math.abs(Math.sin(t * 9)), fade: castOp, nameOp: s.nameOp ?? 1 });
      arjun.set(s.arjunAt ? { ...s.arjunAt, fade: (s.arjunAt.fade ?? 1) * castOp } : { x: jxp, pillDx: -0.38 * ROLE.side, face: -1, hop: 0.12 * walkJ * Math.abs(Math.sin(t * 9 + 1)), fade: castOp, nameOp: s.nameOp ?? 1 });
      const jOn = (A.vars[ROLE.arjun] !== null ? 1 - (B.vars[ROLE.arjun] === null ? ue : 0) : B.vars[ROLE.arjun] !== null ? ue : 0);
      const tOn = (A.vars[ROLE.tara] !== null ? 1 - (B.vars[ROLE.tara] === null ? ue : 0) : B.vars[ROLE.tara] !== null ? ue : 0);
      const so = (s.strips ?? 1) * fade;
      sA.set({ x: ROLE.pair ? X(ja) + G / 2 : X(ja), y: DY, z: CZ + 0.5, h: 0.05, fade: so * jOn, color: P.indigo });
      sT.set({ x: X(ta), y: DY, z: CZ + 0.5, h: 0.05, fade: so * tOn * (ROLE.pair ? 0 : 1), color: P.teal });
    },
  };
}
export { E, ramp, win, clamp, lerp, bump, tag, hud, text, pin, pill, THREE };
