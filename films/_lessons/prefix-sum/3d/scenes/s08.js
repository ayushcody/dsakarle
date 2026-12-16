// s08 "Three traps" (template.notes[2], [1], [5]; code/examples.json traps). Late afternoon.
// 1 off-by-one: sum(2..4) with prefix[4] - prefix[2] = 7 - 2 = 5 (red: the 5 at index 4 is missing), then prefix[5] -
//   prefix[2] = 12 - 2 = 10 (green).  2 the leading zero: Arjun asks; without prefix[0] the query 0..1 has no cell before
//   it ("special case", red); the zero slides back: 2 - 0 = 2 (green).  3 overflow: an odometer of 10 digits rolls past
//   2,147,483,647, then shows what a Java int really stores for 10,000,000,000 (1,410,065,408); fix: a 64-bit type (long in Java, long long in C++).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, arjun } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { road, noLantern, odometer, cardHTML, mono, fmt } from "./world.js";
import { rows } from "./rows.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Prefix sum");
  const bd = backdrop(W, { z: -10 });
  const rd = road(W, { z0: -1.2, z1: 4.4 });
  const X = -0.6, rw = rows(W, { x: X, z: 0, pitch: 1.12, tw: 0.96 });
  const ar = noLantern(arjun(W));
  const head = tag(W, "", { size: 40 }), res = tag(W, "", { size: 40 }), fix = tag(W, "", { size: 40 });
  const miss = pill(W, "missing!", { font: "hand", size: 58, weight: 500, color: P.error, style: `border:2px solid ${P.error}` });
  const q = pill(W, "?", { font: "mono", size: 72, weight: 700, color: P.error, style: `border:3px solid ${P.error}` });
  const od = odometer(W, { digits: 10, size: 64, label: "a 32-bit int total" });
  const T = { three: c("three", 1), obo: c("obo", 2.5), incl: c("incl", 4.5), rp1: c("rp1", 6.5), reach: c("reach", 8.5), five: c("five", 11.5), missing: c("missing", 13.5), fix1: c("fix1", 16),
    arjun: c("arjun", 20.5), trap2: c("trap2", 26), without: c("without", 28), with: c("with", 31), trap3: c("trap3", 35), million: c("million", 37), billion: c("billion", 40), past: c("past", 41.5), use64: c("use64", 45) };
  const cam = camRig([
    { t: 0, pos: [X - 0.4, 10.4, 12.4], look: [X - 0.4, 0, 1.0] },
    { t: T.arjun - 0.4, pos: [X - 1.2, 9.4, 12.4], look: [X - 1.2, 0.3, 1.0], d: 2 },
    { t: T.trap3 - 0.4, pos: [X - 0.4, 12.5, 14.5], look: [X - 0.4, 0, 0.0], d: 2.2 },
  ]);
  const icon = (ok) => `<span style="color:${ok ? P.foundInk : P.error};font-weight:800">${ok ? "✓" : "✗"}</span>`;

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.8, aperture: 0.0012, bloom: 0.45 });
    bd.set(t, { dark: 0, glow: 0.15 });
    rd.set({});
    const trap = t >= T.trap3 ? 3 : t >= T.arjun - 0.3 ? 2 : 1;
    const diag = 1 - ramp(t, T.trap3 + 0.2, 0.8);
    const wrong1 = t >= T.reach && t < T.fix1, right1 = t >= T.fix1 && trap === 1;
    // trap 2: prefix[0] lifts out of the row (no zero), then drops back in
    const out0 = ramp(t, T.arjun + 0.3, 0.6, E.inOut) * (1 - ramp(t, T.with, 0.6, E.outBack));
    rw.set({
      refDist: 16, t, fade: diag,
      numText: (i) => String(D.nums[i]), preText: (i) => String(D.pre[i]),
      numRole: (i) => (trap === 1 && i === 4 && wrong1 && t >= T.five ? "error" : trap === 1 && right1 && i >= 2 && i <= 4 ? "found" : trap === 2 && t >= T.with + 0.5 && i <= 1 ? "found" : null),
      preRole: (i) => {
        if (trap === 1) { if (i === 2 && t >= T.reach) return "compare"; if (i === 4 && wrong1) return "error"; if (i === 5 && right1) return "compare"; }
        if (trap === 2) { if (i === 2 && t >= T.arjun) return "compare"; if (i === 0 && t >= T.with + 0.3) return "compare"; }
        return null;
      },
      preLift: (i) => (i === 0 ? 1.4 * out0 : 0), preFade: (i) => (i === 0 ? 1 - 0.85 * out0 : 1),
      idxOp: 1, tickOp: 0.6,
      l: { x: rw.numX(trap === 1 ? 2 : 0), fade: trap === 3 ? 0 : 1 }, r: { x: rw.numX(trap === 1 ? 4 : 1), fade: trap === 3 ? 0 : 1 },
      win: { a: trap === 1 ? 2 : 0, b: trap === 1 ? 4 : 1, fade: trap === 3 ? 0 : 1, color: (trap === 1 && right1) || (trap === 2 && t >= T.with + 0.5) ? P.found : wrong1 && t >= T.five ? P.error : P.coral },
    });
    pin(W, miss, [rw.numX(4), 1.1, 0], trap === 1 ? win(t, T.missing - 0.2, T.fix1, 0.25) : 0, { refDist: 16, ay: -100 });
    pin(W, q, [rw.preX(0), 0.5, rw.ZP], trap === 2 ? win(t, T.arjun + 0.8, T.with, 0.25) : 0, { refDist: 16 });
    ar.set({ x: rw.numX(0) - 3.3, z: -0.5, scale: 1.6, face: 1, fade: win(t, T.arjun - 0.5, T.trap2 + 1, 0.4), refDist: 9, hop: 0.05 * Math.max(0, Math.sin((t - T.arjun) * 5)) * win(t, T.arjun, T.arjun + 2) });
    // top: which trap
    const heads = ["", "1 · the off-by-one", "2 · the leading zero", "3 · totals grow fast"];
    text(head, cardHTML(W, `<span style="color:${P.coralInk}">trap</span> ${heads[trap]}`, { size: 50, edge: P.coral }));
    hud(head, 960, 125, win(t, T.three + 0.2, 1e9, 0.3), { ax: -50, ay: 0 });
    // bottom: the wrong result, then the fixed one
    let r = "", ok = false;
    if (trap === 1 && t >= T.rp1 && t < T.reach) { r = `sum(l..r) = prefix[r + 1] − prefix[l]`; ok = true; }
    else if (trap === 1 && wrong1 && t >= T.five - 0.3) r = `prefix[4] − prefix[2] = ${D.pre[4]} − ${D.pre[2]} = <span style="color:${P.error}">${D.traps.wrong}</span> ${icon(false)}`;
    else if (trap === 1 && right1) { r = `prefix[5] − prefix[2] = ${D.pre[5]} − ${D.pre[2]} = <span style="color:${P.foundInk}">${D.ans[0]}</span> ${icon(true)}`; ok = true; }
    else if (trap === 2 && t >= T.without && t < T.with) r = `no zero: <span style="color:${P.error}">if l == 0 …</span> ${icon(false)}`;
    else if (trap === 2 && t >= T.with) { r = `prefix[2] − prefix[0] = ${D.pre[2]} − 0 = <span style="color:${P.foundInk}">${D.ans[1]}</span> ${icon(true)}`; ok = true; }
    else if (trap === 3 && t >= T.use64) { r = `64-bit: <b>long</b> (Java) · <b>long long</b> (C++) ${icon(true)}`; ok = true; }
    text(res, cardHTML(W, `<span style="font-family:'JetBrains Mono',monospace">${r}</span>`, { size: 48, edge: ok ? P.found : P.error, bw: 3 }));
    hud(res, 960, 920, r ? 1 : 0, { ax: -50, ay: -50 });
    // trap 3: a Java int (32-bit) total climbs to its biggest value, then the real product lands as the wrapped value
    // (1,000,000 x 10,000 stored in a Java int is 1,410,065,408: code/examples.py wrap32; C++ is undefined, so not shown)
    const roll = ramp(t, T.million, Math.max(1.5, T.past - T.million), E.inOut);
    const start = D.traps.int32 - 950, wrapped = t >= T.past + 0.3;
    od.set(wrapped ? D.traps.wrap32 : Math.round(start + (D.traps.int32 - start) * roll), { neg: false });
    od.label(wrapped ? `<span style="color:#F07171">what a Java int stores</span>` : roll >= 1 ? "biggest Java int (32-bit)" : "a Java int total");
    hud(od.el, 960, 500, trap === 3 ? win(t, T.trap3 + 0.4, 1e9, 0.4) : 0, { ax: -50, ay: -50, scale: 1.3 + 0.06 * Math.sin(Math.PI * clamp((t - T.past - 0.6) / 0.4)) });
    text(fix, cardHTML(W, `${mono(fmt(D.traps.bigN), 56)} × ${mono(fmt(D.traps.bigV), 56)} = ${mono(fmt(D.traps.big), 56, P.error)}`, { size: 46, edge: P.error }));
    hud(fix, 960, 760, trap === 3 ? win(t, T.billion, T.use64, 0.3) : 0, { ax: -50, ay: -50 });
  }
  return { W, frame: frame_ };
}
