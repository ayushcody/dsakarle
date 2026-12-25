// s06 "Slide or step" (beat 6, slow vs smart; code/examples.py printer): two lanes print the same 20 jobs.
// Top lane slides every waiting job one box left after each print (19 + 18 + ... + 0 = 190 moves, red counter);
// bottom lane steps the teal front marker once per job (20 moves, green). Then 1000 jobs: 499,500 vs 1,000.
// O(n) vs O(1) per dequeue.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, card, bar } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { fair, flag, cardCss, cap, mono, col } from "./fair.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Queues");
  const bd = backdrop(W, { z: -12 });
  const fr = fair(W, { stalls: [[-12, -7], [12, -8]] });
  const PR = D.printer, N = PR.n, G = 0.66, X = (i) => -5.6 + i * G, ZT = -1.0, ZB = 1.6;
  const boxes = [ZT, ZB].map(() => [...Array(N)].map(() => bar(W, { w: G * 0.86, d: 0.7 })));
  const SHEET = theme === "dark" ? "#D8D0C4" : P.raised;
  const jobsT = [...Array(N)].map(() => card(W, {})), jobsB = [...Array(N)].map(() => card(W, {}));
  const fl = flag(W, "front", P.teal, { h: 1.5 });
  const laneT = tag(W, "slide everyone", { size: 46, weight: 650, color: P.error, style: `background:${P.raised};border:3px solid ${P.error};border-radius:14px;padding:4px 18px` });
  const laneB = tag(W, "step front", { size: 46, weight: 650, color: P.foundInk, style: `background:${P.raised};border:3px solid ${P.found};border-radius:14px;padding:4px 18px` });
  const cnt = tag(W, "", { size: 48 });
  const big = tag(W, "", { size: 48 });

  const a = c("race", 1.5) + 0.4, b = c("t190", 14);
  // job j (1..20) finishes printing at tj; the first three slowly, as they're read out
  const TJ = [...Array(N + 1)].map((_, j) => j === 0 ? a : a + (b - a) * Math.pow(j / N, 0.62));
  const a2 = c("marker", 16) + 0.6, b2 = Math.max(a2 + 2, c("t20", 20));
  const TB = [...Array(N + 1)].map((_, j) => a2 + (b2 - a2) * (j / N));
  const kAtB = (t) => { let k = 0; for (let j = 1; j <= N; j++) k += ramp(t, TB[j] - 0.2, 0.2, E.inOut); return k; };
  const kAt = (t) => { let k = 0; for (let j = 1; j <= N; j++) k += ramp(t, TJ[j] - 0.35, 0.35, E.inOut); return k; };

  const cam = camRig([
    { t: 0, pos: [0.7, 6.6, 12.6], look: [0.7, 0.2, 0.3] },
    { t: 0.4, pos: [0.6, 6.2, 12.0], look: [0.7, 0.2, 0.3], d: Math.max(2, b - 0.4) },
    { t: c("thousand", 30) - 0.4, pos: [0.7, 7.0, 13.4], look: [0.9, 0.1, 0.3], d: 2.2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.5, aperture: 0.0008, bloom: 0.5 }); bd.set(t, { glow: 0.2 }); fr.set(t, { glow: 0.2 });
    const refill = t > b2 + 1.0, k = refill ? 0 : kAt(t), kd = Math.floor(kAt(t) + 1e-6), kB = refill ? 0 : kAtB(t), kBd = Math.floor(kAtB(t) + 1e-6), laneBOn = ramp(t, c("marker", 16) - 0.3, 0.5);
    const appear = (i) => refill ? ramp(t, b2 + 1.0 + i * 0.04, 0.4, E.outBack) : ramp(t, 0.15 + i * 0.03, 0.4, E.outBack);
    for (let i = 0; i < N; i++) {
      boxes[0][i].set({ x: X(i), z: ZT, h: 0.12, fade: appear(i), color: theme === "dark" ? "#7A7F88" : "#6A6F78" });
      boxes[1][i].set({ x: X(i), z: ZB, h: 0.12, fade: appear(i) * laneBOn, color: theme === "dark" ? "#7A7F88" : "#6A6F78" });
      // top: job i is printed when k > i; otherwise it has slid left by k boxes
      const printed = clamp(k - i);
      const pos = i - Math.min(k, i);
      const moving = k > 0.01 && k < N && i > k && Math.abs(k - Math.round(k)) > 0.02;
      jobsT[i].set({ x: X(pos) - 1.2 * printed, y: 0.5 + printed * 0.8, z: ZT, w: 0.5, h: 0.66, d: 0.04, rx: -0.2, fade: appear(i) * (1 - printed), color: col(moving ? P.error : SHEET), edge: moving ? P.error : P.edge });
      // bottom: jobs never move; printed ones leave
      const pB = clamp(kB - i);
      jobsB[i].set({ x: X(i) - 1.2 * pB, y: 0.5 + pB * 0.8, z: ZB, w: 0.5, h: 0.66, d: 0.04, rx: -0.2, fade: appear(i) * laneBOn * (1 - pB), color: col(SHEET) });
    }
    fl.set({ x: X(Math.min(N - 1, kB)), z: ZB - 0.75, fade: laneBOn * (1 - ramp(t, b2 + 0.8, 0.5)), t, refDist: 13 });
    pin(W, laneT, [X(0) - 0.3, 1.35, ZT], ramp(t, c("sliding", 2), 0.4), { refDist: 13, ax: 0, ay: -100 });
    pin(W, laneB, [X(0) - 0.3, 1.35, ZB], ramp(t, c("marker", 16) - 0.2, 0.4), { refDist: 13, ax: 0, ay: -100 });
    // counters: moves so far (from code: slide = 19 + 18 + ..., marker = one per job)
    const slide = PR.slidePer.slice(0, kd).reduce((s, v) => s + v, 0);
    const done = t >= b, big1000 = t >= c("thousand", 1e9);
    const sv = big1000 && t >= c("half", 1e9) ? PR.slideBig.toLocaleString("en-US") : done ? PR.slideTotal : slide;
    const mv = big1000 && t >= c("justK", 1e9) ? PR.markerBig.toLocaleString("en-US") : t < a2 - 0.3 ? "" : Math.min(N, kBd);
    const row = (lab, v, col) => v === "" ? "" : `<div style="display:flex;justify-content:space-between;align-items:baseline;gap:30px;margin:4px 0"><span style="font-size:44px;font-weight:600;color:${P.ink2}">${lab}</span>${mono(v, 76, col)}</div>`;
    text(cnt, `<div style="${cardCss(P, P.rule, "min-width:520px")}">${cap(P, big1000 ? "moves for 1,000 jobs" : "moves for 20 jobs")}${row("slide", sv, P.error)}${row("step", mv, P.foundInk)}</div>`);
    hud(cnt, 1840, 110, win(t, a - 0.3, 1e9, 0.4), { ax: -100, ay: 0 });
    // the cost in big O
    text(big, `<div style="display:flex;gap:22px">${[["O(n)", "per dequeue, sliding", P.error, c("on", 1e9)], ["O(1)", "per dequeue, markers", P.foundInk, c("o1", 1e9)]].map(([o, s, col, k0]) => `<div style="${cardCss(P, col, `opacity:${ramp(t, k0, 0.4).toFixed(2)}`)}">${mono(o, 72, col)} <span style="font-size:44px;color:${P.ink2};font-weight:600">${s}</span></div>`).join("")}</div>`);
    hud(big, 960, 960, win(t, c("on", 1e9) - 0.1, 1e9, 0.3), { ax: -50, ay: -100 });
  }
  return { W, frame: frame_ };
}
