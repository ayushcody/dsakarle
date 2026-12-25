// s05 "Watch it run": the Stage's range-sum preset, frame by frame (data/range-sum/trace.json, code/examples.json):
// build prefix = 0, 3, 2, 6, 7, 12, 21 (pointer i walks nums), then the predict pause on frame 6 ("which two cells for
// sum(2..4)?", the trace's three options, held 2.5 s), then sum(2..4) = 12 - 2 = 10, sum(0..1) = 2 - 0 = 2,
// sum(3..5) = 21 - 6 = 15. Amber = the two prefix cells read (the site's compare role); green = the found stretch.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, stepped } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { road, cardHTML, mono } from "./world.js";
import { rows } from "./rows.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Prefix sum");
  const bd = backdrop(W, { z: -10 });
  const rd = road(W, { z0: -1.2, z1: 4.4 });
  const X = -3.0, rw = rows(W, { x: X, z: 0, pitch: 1.12, tw: 0.96 });
  const eq = tag(W, "", { size: 40 }), ansP = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 }), strip = tag(W, "", { size: 40 });
  const dip = pill(W, "it can dip", { font: "hand", size: 54, weight: 500, color: P.coralInk });
  const zeroP = pill(W, "leading zero", { size: 44, color: P.amberInk, style: `border:2px solid ${P.amber}` });
  const NUMS = D.nums, PRE = D.pre;
  const T = { start: c("start", 2), walk: c("walk", 3.5), b: [c("b1", 5), c("b2", 7), c("b3", 10), c("b4", 11.5), c("b5", 13), c("b6", 14.5)], dip: c("dip", 8), full: c("full", 17),
    q1: c("q1", 20), pause: c("pause", 23), ans: c("ans", 29), upto: c("upto", 31), ten: c("ten", 36), check: c("check", 38),
    q2: c("q2", 42), two: c("two", 45), zero: c("zero", 47), q3: c("q3", 51), fifteen: c("fifteen", 54), three: c("three", 56) };
  const QS = [[T.q1, T.ten], [T.q2, T.two], [T.q3, T.fifteen]];
  const cam = camRig([
    { t: 0, pos: [X + 1.85, 11.6, 13.2], look: [X + 1.85, 0, 1.0] },
    { t: 0.1, pos: [X + 1.85, 11.4, 12.7], look: [X + 1.85, 0, 1.0], d: Math.max(2, T.full - 0.5) },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.15, aperture: 0.0012, bloom: 0.4 });
    bd.set(t, { dark: 0, glow: 0 });
    rd.set({});
    // build: which prefix cells are filled; build step k (1..6) starts at T.b[k-1]
    const k = T.b.filter((b) => t >= b).length;
    const building = t >= T.b[0] && t < T.q1 - 0.3;
    const q = t >= T.q3 ? 2 : t >= T.q2 ? 1 : t >= T.q1 ? 0 : -1;
    const [l, r] = q >= 0 ? D.queries[q] : [0, 0];
    const answered = q >= 0 && t >= QS[q][1];
    const reading = q === 0 ? t >= T.ans : q >= 0 ? t >= QS[q][0] + 0.6 : false;
    rw.set({
      refDist: 16, t,
      numFade: (i) => ramp(t, 0.15 + i * 0.06, 0.4),
      numText: (i) => String(NUMS[i]),
      numRole: (i) => (building && i === k - 1 ? "focus" : q >= 0 && answered && i >= l && i <= r ? "found" : null),
      numLift: (i) => (building && i === k - 1 ? 0.12 : 0),
      preFade: (i) => (i === 0 ? ramp(t, T.start - 0.1, 0.4, E.outBack) : ramp(t, T.b[i - 1] + 0.35, 0.4, E.outBack)),
      preText: (i) => String(PRE[i]),
      preRole: (i) => {
        if (building) return i === k ? "changed" : i === k - 1 ? "compare" : null;
        if (t >= T.start && t < T.b[0]) return i === 0 ? "changed" : null;
        if (q >= 0 && reading && (i === r + 1 || i === l)) return "compare";
        return null;
      },
      preLift: (i) => (q >= 0 && reading && (i === r + 1 || i === l) ? 0.12 : 0),
      preScale: (i) => (i >= 1 && i <= 6 ? 1 + 0.12 * Math.sin(Math.PI * clamp((t - T.b[i - 1] - 0.35) / 0.4)) : 1),
      idxOp: 1, tickOp: ramp(t, T.start, 0.6),
      i: { x: rw.numX(Math.max(0, k - 1)), fade: building ? 1 : 0 },
      l: { x: rw.numX(l), fade: q >= 0 ? win(t, QS[q][0] - 0.2, 1e9, 0.3) : 0 },
      r: { x: rw.numX(r), fade: q >= 0 ? win(t, QS[q][0] - 0.2, 1e9, 0.3) : 0 },
      win: { a: l, b: r, fade: q >= 0 ? ramp(t, QS[q][0], 0.4) : 0, color: answered ? P.found : P.coral },
    });
    pin(W, dip, [rw.preX(2), 1.0, rw.ZP], win(t, T.dip, T.b[2] + 0.2, 0.3), { refDist: 16, ay: -100 });
    pin(W, zeroP, [rw.preX(0), 0.02, rw.ZP + 1.3], win(t, T.zero, T.q3 - 0.2, 0.3), { refDist: 16, ay: 0 });
    // top: the step's arithmetic (the trace's "say"), or the query
    let html = "";
    if (t >= T.start && t < T.b[0]) html = `prefix[0] = ${mono("0", 64, P.ink)}`;
    else if (building) { const i = k - 1; html = `prefix[${i + 1}] = ${mono(PRE[i], 64)} + ${mono(NUMS[i] < 0 ? `(${NUMS[i]})` : NUMS[i], 64, P.coralInk)} = ${mono(PRE[i + 1], 64, P.ink)}`; }
    else if (q >= 0) html = `sum(${l}..${r})${t >= (q === 0 ? T.ans : QS[q][0] + 0.6) ? ` = prefix[${r + 1}] − prefix[${l}]` : ""}`;
    text(eq, cardHTML(W, `<span style="font-family:'JetBrains Mono',monospace">${html}</span>`, { size: 52 }));
    const eqOp = q === 0 ? win(t, T.q1 - 0.1, T.pause - 0.1, 0.25) + win(t, T.upto, 1e9, 0.3) : win(t, T.start - 0.1, 1e9, 0.3);
    hud(eq, 960, 130, html ? clamp(eqOp) : 0, { ax: -50, ay: 0 });
    // right: the answer plate (the trace's "answer" var, label sum(l..r))
    const val = q >= 0 && answered ? `${PRE[r + 1]} − ${PRE[l]} = <span style="color:${P.foundInk}">${D.ans[q]}</span>` : "";
    text(ansP, cardHTML(W, `<div style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">sum(l..r)</div>${mono(val, 76)}`, { edge: P.found, pad: "10px 36px" }));
    hud(ansP, 1630, 330, val ? win(t, QS[q][1], q < 2 ? QS[q + 1][0] - 0.2 : T.three - 0.2, 0.3) : 0, { ax: -50, ay: -50, scale: lerp(0.92, 1, ramp(t, QS[Math.max(0, q)][1], 0.45, E.outBack)) });
    // the predict pause: the trace's options, held through the gap, then the answer lights green
    const pk = win(t, T.pause - 0.2, T.upto, 0.3), ok = t >= T.ans;
    text(pred, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:20px;padding:16px 34px;box-shadow:0 18px 50px rgba(0,0,0,.2)"><div style="font-size:50px;font-weight:650;color:${P.ink};text-align:center;margin-bottom:6px">Pause. Which two cells?</div>${D.predict.options.map((o) => `<div style="margin-top:12px;padding:6px 24px;border-radius:14px;border:3px solid ${ok && o === D.predict.answer ? P.found : P.rule};background:${ok && o === D.predict.answer ? P.found : P.raised};font-family:'JetBrains Mono',monospace;font-size:46px;font-weight:700;color:${ok && o === D.predict.answer ? "#FFFFFF" : ok ? P.ink3 : P.ink}">${o}</div>`).join("")}</div>`);
    hud(pred, 1555, 330, pk, { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, T.pause - 0.2, 0.4, E.outBack)) });
    // the three answers, then "three subtractions"
    text(strip, cardHTML(W, `${mono(D.ans.join("  ·  "), 72, P.foundInk)}<div style="font-size:44px;font-weight:650;color:${P.ink2}">3 questions, 3 subtractions</div>`, { edge: P.found }));
    hud(strip, 1540, 330, win(t, T.three, 1e9, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame: frame_ };
}
