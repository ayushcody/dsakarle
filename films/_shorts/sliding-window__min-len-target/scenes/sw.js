// sw.js: the Sliding Window shorts' shared set-up, world and rig (the Sliding Window film's "Train Window" world, rail.js).
//  cabin(W): the cut-away carriage of the lesson film, numbered trees (the trace's cells) gliding past the hero window,
//            Tara and Arjun on the benches (scenes 1-2).
//  rig(W):   the Stage's picture at a FRACTIONAL frame position: rig.set(t, fpos) shows trace frame floor(fpos) moving
//            towards the next, so every add (Arjun = right steps on), every drop (Tara = left steps on) and every window
//            change on screen is a real tracer step. Tiles, the coral window frame, + / − pops, the cast as pointers.
//  hudRun(W): rule card top centre (the Stage's anchor words), one counter on the right, step counter bottom centre.
// Pure in t: no Math.random, Date or rAF. Every value comes from data.js (code/make_data.py <- data/trace.json).
import { studio, eyebrow, tag, pin, hud, text, tile, frame as wframe, tara, arjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { carriage, track, scenery, numTrees, seat, CAR, screenX, glassK } from "./rail.js";
import { member, counter, ruleCard, stepPill, line1, mono, clamp, lerp, E, ramp, win } from "./cards.js";
import D from "./data.js";

export const F = D.frames, LAST = F.length - 1, N = D.cells.length;
export const G = N > 6 ? 1.4 : 1.6, X = (i) => (i - (N - 1) / 2) * G;
/** A window value as the Stage shows it: a number, or the set of letters. */
export const fmt = (v) => (Array.isArray(v) ? `{${v.length ? v.join(" ") : "&nbsp;"}}` : String(v));
export const cell = (i) => String(D.cells[i]);
/** The row camera: distance and height grow with the row (8 letters need a wider view than 6 numbers). */
export const CD = N > 6 ? 13.4 : 11.4, CH = N > 6 ? 5.6 : 4.9;

export function setup(ctx) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Sliding window");
  const c = (k, d = 1e9) => cue[k] ?? d;
  return { W, P, cue, DUR, brow, c };
}

// ------------------------------------------------------------------ the carriage (scenes 1-2), as in the lesson film
export const WX = 1.8, ZW = -CAR.ZW / 2, CAMZ = 5.6, ZT = -5.6;
export const S = (2 * WX * (CAMZ - ZT) / (CAMZ - ZW)) / 3;       // three trees fill the hero window
export const shiftOf = (k) => (k + 1) * S;                        // the window shows trees k .. k + 2
/** The train moves on one tree at a time: k holds, then slides one step (0.8 s) every `per` seconds. */
export const stepK = (t, k0, k1, per = 1.8, t0 = 0) => { const q = Math.max(0, t - t0) / per, n = Math.floor(q); return Math.min(k1, k0 + n + E.inOut(clamp((q - n - (1 - 0.8 / per)) / (0.8 / per)))); };
export function cabin(W) {
  const P = W.P;
  const car = carriage(W, { len: 12, windows: [[-5.4, -3.6], [-WX, WX], [3.6, 5.4]], interior: true, benches: [-2.75, 2.75] });
  const rails = track(W, {});
  const scen = scenery(W, { n: 40, z0: -8, z1: -24, poles: 0, seed: 7 });
  const trees = numTrees(W, D.cells, { S, z: ZT, x0: 0, s: 1.25, labelY: 2.2 });
  const rim = wframe(W, { r: 0.1 });
  const T = tara(W, { lantern: false }), A = arjun(W, { lantern: false });
  return {
    trees, rim,
    /** s: {shift, fade, rim, labels, hi(i), sink(i), taraHop, arjunHop, nameOp} */
    set(t, s = {}) {
      const shift = s.shift ?? 0, fade = s.fade ?? 1;
      car.set({ x: 0, near: 0, fade }); rails.set({ shift, fade }); scen.set(shift, {});
      if (s.rim !== false) rim.set({ fade: (s.rimOp ?? 1) * fade, x0: -WX, x1: WX, y: CAR.SILL - 0.02, h: CAR.TOP - CAR.SILL + 0.06, z: ZW + 0.06, d: 0.02, glass: 0 });
      const sxL = screenX(W, [-WX, 2.3, ZW]), sxR = screenX(W, [WX, 2.3, ZW]);
      const lab = s.labels ?? 1;
      trees.set(shift, {
        op: (i, x) => { const sx = screenX(W, [x, 2.2, ZT + 0.6]); return lab * (1 - (s.sink?.(i) ?? 0)) * (s.anyLabel ? 1 : clamp((sx - sxL - 30) / 50) * clamp((sxR - 30 - sx) / 50)); },
        color: (i) => (s.hi?.(i) ? P.coralInk : null),
        pop: (i) => (s.hi?.(i) ? 1 : 0),
      });
      if (s.sink) trees.trees.forEach((tr, i) => { const k = s.sink(i); tr.set({ x: trees.X(i, shift), z: ZT, scale: 1 - 0.98 * k, fade: 1 - k }); });
      seat(T, { x: -WX - 0.45, y: CAR.FY + 0.33 + (s.taraHop ?? 0), z: ZW + 0.85, scale: 1.55, ry: 0.75, refDist: 7, fade, nameOp: s.nameOp ?? 1 });
      seat(A, { x: WX + 0.45, y: CAR.FY + 0.33 + (s.arjunHop ?? 0), z: ZW + 0.85, scale: 1.65, ry: -0.75, refDist: 7, fade, nameOp: s.nameOp ?? 1 });
    },
  };
}

// ------------------------------------------------------------------ the row world (scenes 3-6): rails and the valley behind
export function valley(W) {
  const scen = scenery(W, { n: 36, z0: -9, z1: -26, poles: 0, seed: 7 });
  const rails = track(W, { z: -4.2 });
  return { set(t, s = {}) { scen.set(s.shift ?? 0, {}); rails.set({ shift: s.shift ?? 0 }); } };
}

// ------------------------------------------------------------------ the Stage's picture, drawn from the trace
export function rig(W, o = {}) {
  const P = W.P, z0 = o.z0 ?? 0, TILE = "#E3DED4", GONE = "#C9C3B8";
  const tiles = D.cells.map((v) => tile(W, String(v), { w: 1.25, h: 0.7, d: 1.0, size: 84, weight: 700 }));
  const idx = D.cells.map((_, i) => tag(W, String(i), { font: "mono", size: 44, weight: 600, color: P.ink2, style: "background:rgba(255,255,255,.85);border-radius:10px;padding:0 12px" }));
  const fr = wframe(W, { color: P.coral });
  const tm = member(W, "Tara", ""), am = member(W, "Arjun", "");
  const pillOf = (who, role, col) => tag(W, `${who} <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${role}</span>`, { size: 44, weight: 700, color: col, style: `background:rgba(255,255,255,.92);padding:6px 18px;border-radius:14px;border:3px solid ${col};box-shadow:0 6px 24px rgba(0,0,0,.14)` });
  const tp = pillOf("Tara", "left", P.teal), ap = pillOf("Arjun", "right", P.indigo);
  const plus = tag(W, "", { font: "mono", size: 72, weight: 800, color: P.indigo }), minus = tag(W, "", { font: "mono", size: 72, weight: 800, color: P.teal });
  const roleTint = { focus: P.coral, changed: P.changed, found: P.found };
  const DONE = F[LAST];
  return {
    X, z0,
    /** s: {fade, rise(i), win, winOp, green, wave, cast, pills, pops, taraAt, arjunAt, taraHop, arjunHop, idxOp} */
    set(t, fpos, s = {}) {
      const fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = k === LAST ? 0 : fp - k, e = E.inOut(u);
      const A = F[k], B = F[Math.min(k + 1, LAST)], sh = F[Math.round(fp)];
      const fade = s.fade ?? 1, green = s.green ?? sh.at === "done";
      const gw = DONE.win;
      for (let i = 0; i < N; i++) {
        const role = sh.marks[i];
        const won = green && gw && i >= gw[0] && i <= gw[1] && (s.wave === undefined || s.wave > i - gw[0]);
        const passed = !green && i < sh.left && role !== "focus";
        const rk = s.rise ? s.rise(i) : 1;
        const tint = won ? P.found : role && roleTint[role] && !green ? roleTint[role] : passed || role === "discarded" ? GONE : TILE;
        tiles[i].set({ x: X(i), y: (rk - 1) * 1.4, z: z0, lift: role === "focus" && !green ? 0.15 : 0, fade: fade * clamp(rk * 1.4),
          tint, tintK: won ? 0.5 : tint === TILE || tint === GONE ? 1 : 0.45, edge: won ? P.found : roleTint[role] && !green ? roleTint[role] : P.edge,
          color: won ? P.foundInk : passed ? P.ink3 : P.ink, refDist: 13 });
        pin(W, idx[i], [X(i), 0.05, z0 + 0.95], fade * (s.idxOp ?? 1) * clamp(rk), { refDist: 13, minPx: 44 });
      }
      // the window, eased between frames
      const wa = s.win !== undefined ? s.win : A.win, wb = s.win !== undefined ? s.win : B.win;
      const w0 = wa ?? wb, w1 = wb ?? wa;
      if (w0) {
        const x0 = lerp(X(w0[0]), X(w1[0]), e) - 0.72, x1 = lerp(X(w0[1]), X(w1[1]), e) + 0.72;
        fr.set({ x0, x1, z: z0, h: s.winH ?? 1.05, d: 1.3, fade: fade * (s.winOp ?? 1) * (wa ? 1 : u) * (wb ? 1 : 1 - u), color: green ? P.found : P.coral, glass: glassK(W, 0.05) });
      } else fr.set({ x0: 0, x1: 0.1, z: z0, fade: 0 });
      // the cast are the pointers: Tara stands behind left, Arjun behind right
      // right = -1 (not on the row yet): Arjun waits just right of Tara
      const RX = (f) => X(Math.max(f.right, f.left)), lx = lerp(X(A.left), X(B.left), e), rx = lerp(RX(A), RX(B), e);
      const cast = (s.cast ?? 1) * fade;
      tm.set({ x: lx - 0.32, z: z0 - 1.6, face: 1, fade: cast * (s.taraOp ?? 1), hop: s.taraHop ?? 0, nameOp: 0, scale: 1.7, ...(s.taraAt || {}) });
      am.set({ x: rx + 0.32, z: z0 - 1.6, face: -1, fade: cast * (s.arjunOp ?? 1), hop: s.arjunHop ?? 0, nameOp: 0, scale: 1.7, ...(s.arjunAt || {}) });
      // name pills on the ground in front, centred under each; when the two would touch, Arjun's drops one row
      const tx = s.taraAt?.x ?? lx - 0.32, ax_ = s.arjunAt?.x ?? rx + 0.32, near = clamp((3.0 - Math.abs(ax_ - tx)) / 0.3);
      pin(W, tp, [Math.max(tx, X(0)), 0.05, z0 + 1.8], cast * (s.pills ?? 1) * (s.taraOp ?? 1), { refDist: 13 });
      pin(W, ap, [Math.max(ax_, X(0) + 0.3), 0.05, z0 + 1.8 + 0.75 * near], cast * (s.pills ?? 1) * (s.arjunOp ?? 1), { refDist: 13 });
      // + what Arjun adds (indigo, over right), − what Tara drops (teal, over the old left)
      const pop = (f) => (f.at === "expand" ? ["+", f.right] : f.at === "shrink" ? ["−", F[f.i - 1].left] : null);
      const g = Math.round(fp), use = pop(F[g]);
      const pk = (s.pops ?? 1) * fade * clamp((0.5 - Math.abs(fp - g)) * 4);
      for (const [el, sign] of [[plus, "+"], [minus, "−"]]) {
        const on = use && use[0] === sign;
        if (on) text(el, `<span style="background:${P.raised};border:3px solid ${sign === "+" ? P.indigo : P.teal};border-radius:14px;padding:0 16px">${sign}${cell(use[1])}</span>`);
        pin(W, el, [X(on ? use[1] : 0), 1.45 + 0.2 * pk, z0 + 0.2], on ? pk : 0, { refDist: 13 });
      }
    },
  };
}

// ------------------------------------------------------------------ the HUD while it runs
export function hudRun(W) {
  const P = W.P;
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 });
  const cap = D.letters ? "letters in window" : D.target !== null && D.target !== undefined ? `window sum · target ${D.target}` : D.valLabel;
  return (t, f, o = {}) => {
    text(rule, ruleCard(P, D.anchors[f.at], { size: 50 }));
    hud(rule, 960, 110, o.ruleOp ?? 1, { ax: -50 });
    const hit = D.target != null && f.val >= D.target;
    const best = f.best === null ? "" : `<div style="font-size:44px;font-weight:650;color:${P.ink2};margin-top:2px">${D.bestLabel} ${mono(String(f.best), o.allGreen ? P.foundInk : P.amberInk)}</div>`;
    text(cnt, counter(P, cap, fmt(f.val), { size: 76, color: hit && !o.allGreen ? P.foundInk : P.ink, edge: o.allGreen || f.at === "record" ? P.found : P.rule, extra: best }));
    hud(cnt, 1860, 320, o.cntOp ?? 1, { ax: -100, ay: -50, scale: 1 + 0.05 * (o.bump ?? 0) });
    text(step, stepPill(P, f.i, LAST));
    hud(step, 960, 1010, o.stepOp ?? 0, { ax: -50, ay: -100 });
  };
}
export { line1, mono, clamp, lerp, E, ramp, win };
