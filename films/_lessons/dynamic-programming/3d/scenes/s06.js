// s06 "Watch it run": the Stage's stairs preset (data/stairs/trace.json, n = 10), frame by frame on the flattened stair
// row: an empty table of 11 cells; the base cases 1, 1; the indigo i pointer on cell 2 reading two amber compare cells.
// Predict pause on the trace's predict frame 2 ("What goes in dp[2]?", options 3 / 2 / 1), held; then 2, and the fill
// speeds up: 3, 5, 8, 13, 21, 34, 55, 89. The trace's gauge "cells filled" counts to 11 in the right column.
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, pill, text, line } from "./lib.js";
import { setup, fort, cast, lantern, box, cap, mono, stairX, N, FACE_Z, ROW_H } from "./fort.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const F = fort(W);
  const { ta, ar } = cast(W); lantern(ta, dark); lantern(ar, dark);
  const form = tag(W, "", { size: 44 }), gauge = tag(W, "", { size: 44 }), pred = tag(W, "", { size: 44 });
  const iPtr = pill(W, `<span style="font-family:'JetBrains Mono',monospace">▲ i</span>`, { size: 48, weight: 700, color: P.indigo, style: `border:3px solid ${P.indigo}` });
  const dpLab = pill(W, `<span style="font-family:'JetBrains Mono',monospace">dp</span>`, { size: 52, weight: 700, color: P.ink });
  const arcPts = (a, b, h) => { const pts = []; for (let k = 0; k <= 14; k++) { const u = k / 14; pts.push([lerp(stairX(a), stairX(b), u), ROW_H + 0.12 + Math.sin(Math.PI * u) * h, FACE_Z - 0.1]); } return pts; };
  // one arc pair per stair (built once; only the current pair draws)
  const arcs = [...Array(N + 1)].map((_, i) => (i >= 2 ? [line(W, arcPts(i - 1, i, 0.45), { color: P.amber, r: 0.04 }), line(W, arcPts(i - 2, i, 0.8), { color: P.amber, r: 0.04 })] : null));

  const T = { table: c("table", 2.5), base: c("base", 7), two: c("two", 13), pause: c("pause", 22.5), ans: c("ans", 30), s3: c("s3", 33), w3: c("w3", 35), s4: c("s4", 36.5), w5: c("w5", 38.5),
    e8: c("e8", 40), d34: c("d34", 44.5), d55: c("d55", 45.5), last: c("last", 47), w89: c("w89", 50), answer: c("answer", 52), once: c("once", 55) };
  // trace frame shown at each moment (frames 0..20 of data/stairs/trace.json)
  const KEYS = [[0, -1], [T.table, 0], [T.base, 1], [T.two, 2], [T.ans, 3], [T.s3, 4], [T.w3, 5], [T.s4, 6], [T.w5, 7],
    [T.e8 - 0.45, 8], [T.e8, 9], [T.e8 + 0.35, 10], [T.e8 + 0.75, 11], [T.e8 + 1.1, 12], [T.e8 + 1.5, 13],
    [T.d34 - 0.4, 14], [T.d34, 15], [T.d55 - 0.35, 16], [T.d55, 17], [T.last, 18], [T.w89, 19], [T.answer, 20]];
  const frameAt = (t) => { let f = -1, k0 = 0; for (const [k, v] of KEYS) if (t >= k) { f = v; k0 = k; } return { f, since: t - k0 }; };
  const cam = camRig([
    { t: 0, pos: [-1.6, 2.4, 9.6], look: [-1.4, 1.0, 0] },
    { t: 0.05, pos: [-1.2, 2.3, 10.2], look: [-1.0, 1.0, 0], d: 2.6 },
    { t: T.s3 - 0.3, pos: [-0.5, 2.35, 12.4], look: [-0.5, 1.0, 0], d: 2.4 },
    { t: T.d34 - 0.6, pos: [-0.2, 2.35, 12.0], look: [-0.2, 1.0, 0], d: 2.2 },
    { t: T.answer - 0.2, pos: [-0.5, 2.4, 12.4], look: [-0.5, 1.0, 0], d: 2.0 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.5, dusk: 0.25, aperture: 0.0008, bloom: 0.4 });
    back.set(t, { glow: dark ? 0.6 : 0 });
    const { f, since } = frameAt(t), fr = f >= 0 ? D.frames[f] : null;
    const row = fr ? fr.row : D.frames[0].row, at = fr?.at, focus = fr?.focus ?? (at === "fill" ? D.frames[f - 1].focus : null);
    const vals = row.map((v) => (v === null ? null : v));
    const tint = [], tintK = [], edge = [], col = [], lit = [], pop = [];
    for (let i = 0; i <= N; i++) {
      let r = null, k = 0;
      if (at === "base" && i <= 1) { r = P.found; k = 0.45; }
      else if (at === "done") { r = i === N ? P.found : null; k = i === N ? 0.5 : 0; }
      else if (focus !== null && (at === "look" || at === "fill")) {
        if (i === focus) { r = at === "fill" ? P.changed : P.coral; k = at === "fill" ? 0.65 : 0.4; }
        else if (i === focus - 1 || i === focus - 2) { r = P.amber; k = 0.35; }
      }
      tint.push(r); tintK.push(k);
      edge.push(r === P.coral ? P.coral : r === P.amber ? P.amber : r === P.found ? P.found : r === P.changed ? P.amber : P.edge);
      col.push(r === P.coral ? P.coralInk : r === P.amber ? P.amberInk : r === P.found ? P.foundInk : P.ink);
      lit.push(r === P.changed ? 1 - ramp(since, 0.2, 0.6) : at === "done" && i === N ? 0.8 : 0);
      pop.push(at === "fill" && i === focus ? lerp(0.6, 1, ramp(since, 0, 0.45, E.outBack)) : 1);
    }
    F.set(t, { flat: 1, towerFade: 0, vals, tint, tintK, plaqueEdge: edge, plaqueColor: col, lit, glowColor: tint.map((x) => x ?? P.amber), plaqueScale: pop,
      plaqueOpAll: ramp(t, T.table, 0.4), idxOp: ramp(t, T.table, 0.6), refDist: 10.5, plaquePx: 84, plaqueW: 104, torches: dark ? 1 : 0.25 });
    pin(W, dpLab, [stairX(0) - 0.95, ROW_H * 0.55, FACE_Z], ramp(t, T.table, 0.5), { refDist: 10.5 });
    // the pointer i under the focus cell; the read arcs
    const fx = focus !== null ? stairX(focus) : stairX(2);
    pin(W, iPtr, [fx, -0.32, FACE_Z + 0.4], focus !== null && at !== "done" ? 1 : 0, { refDist: 10.5 });
    arcs.forEach((a, i) => { if (!a) return; const on = focus === i && (at === "look" || at === "fill"); const k = on ? ramp(since + (at === "fill" ? 1 : 0), 0, 0.4) : 0; a[0].draw(k, on ? 1 : 0); a[1].draw(k, on ? 1 : 0); });
    ta.set({ x: stairX(0) - 2.0, y: 0, z: 0.9, scale: 1.45, face: 1, refDist: 9, nameOp: 0, fade: 0 });
    ar.set({ x: stairX(N) + 1.9, y: 0, z: 0.9, scale: 1.45, face: -1, refDist: 9, nameOp: 0, fade: 0 });
    // formula (bottom) with the current values
    let fm = `${mono("dp[i]", P.coralInk, 60)} ${mono("=", P.ink2, 60)} ${mono("dp[i − 1]", P.amberInk, 60)} ${mono("+", P.ink2, 60)} ${mono("dp[i − 2]", P.amberInk, 60)}`;
    if (focus !== null && (at === "look" || at === "fill")) {
      const a1 = row[focus - 1] ?? D.dp[focus - 1], a2 = row[focus - 2] ?? D.dp[focus - 2];
      fm = `${mono(`dp[${focus}]`, P.coralInk, 64)} ${mono("=", P.ink2, 64)} ${mono(a1, P.amberInk, 64)} ${mono("+", P.ink2, 64)} ${mono(a2, P.amberInk, 64)}${at === "fill" ? ` ${mono("=", P.ink2, 64)} ${mono(row[focus], P.ink, 72)}` : (focus === 2 ? "" : ` ${mono("=", P.ink2, 64)} ${mono("?", P.ink3, 64)}`)}`;
      if (focus === 2 && at === "look") fm += ` ${mono("=", P.ink2, 64)} ${mono("?", P.coralInk, 64)}`;
    }
    if (at === "done") fm = `${mono("dp[10]", P.foundInk, 64)} ${mono("=", P.ink2, 64)} ${mono(D.dp[10], P.foundInk, 80)} <span style="font-size:48px;font-weight:650;color:${P.ink}">ways</span>`;
    if (at === "base") fm = `${mono("dp[0] = 1", P.foundInk, 60)}<span style="display:inline-block;width:40px"></span>${mono("dp[1] = 1", P.foundInk, 60)}`;
    text(form, box(P, fm, { edge: at === "done" ? P.found : P.coral, bw: 3 }));
    hud(form, 960, 900, win(t, T.base - 0.1, 1e9, 0.3), { ax: -50, ay: -50 });
    // gauge (right column): cells filled
    const filled = row.filter((v) => v !== null).length;
    text(gauge, box(P, `${cap("cells filled", P.ink3, 30)}${mono(`${filled}`, filled === N + 1 ? P.foundInk : P.ink, 88)}${mono(` / ${N + 1}`, P.ink3, 56)}`, { pad: "10px 32px" }));
    hud(gauge, 1700, 150, win(t, T.table + 0.3, 1e9, 0.3), { ax: -50, ay: 0 });
    // the predict pause: held through the gap, then the answer
    const p = D.predict, ansOn = t >= T.ans;
    text(pred, box(P, `${cap("pause · predict", P.coralInk, 30)}<div style="font-size:54px;font-weight:700;color:${P.ink};margin:4px 0 10px">What goes in ${mono("dp[2]", P.coralInk, 60)}?</div><div style="display:flex;gap:24px;justify-content:center">${p.options.map((o) => { const right = o === p.answer; return `<span style="display:inline-block;min-width:110px;border:3px solid ${ansOn && right ? P.found : P.rule};border-radius:14px;padding:2px 18px;background:${ansOn && right ? (dark ? "rgba(92,199,126,.18)" : "rgba(47,143,78,.12)") : "transparent"};opacity:${ansOn && !right ? 0.35 : 1}">${mono(o, ansOn && right ? P.foundInk : P.ink, 72)}</span>`; }).join("")}</div>`, { edge: P.coral, bw: 3, pad: "14px 44px" }));
    hud(pred, 840, 140, win(t, T.pause, T.s3 - 0.2, 0.35), { ax: -50, ay: 0, scale: lerp(0.94, 1, ramp(t, T.pause, 0.5, E.outBack)) });
  }
  return { W, frame };
}
