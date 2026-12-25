// s06 "Slow vs smart" (code/examples.json): Auntie's 24 hours as a strip; the window sweeps all 22 stretches while two
// columns of work race: re-add every stretch (slow3 = 66) vs add one, drop one (smart3 = 45 = 3 + 2 × 21). The best,
// hours 15-17 = 57 (best3At, best3), glows green. Then k = 12: 156 vs 36 (slow12, smart12); "about n × k" vs "about 2n"; O(n).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, bar, tara } from "./lib.js";
import { cinematic } from "./cine.js";
import { scenery, track, strip, panel, statCard } from "./rail.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title);
  const H = D.hours, n = H.length, U = 0.017;
  const scen = scenery(W, { n: 34, z0: -8, z1: -26, poles: 0, seed: 23 });
  const rails = track(W, { z: -4.4 });
  const slowB = bar(W, { w: 1.6, d: 1.2 }), fastB = bar(W, { w: 1.6, d: 1.2 });
  const XS = -4.6, XF = -0.6;
  const hs = tag(W, "", { size: 40 }), slowV = tag(W, "", { size: 40 }), fastV = tag(W, "", { size: 40 });
  const slowL = tag(W, "re-add every stretch", { size: 46, weight: 650, color: P.ink2, style: `background:${P.raised};padding:6px 18px;border-radius:12px` });
  const fastL = tag(W, "add one, drop one", { size: 46, weight: 650, color: P.coralInk, style: `background:${P.raised};padding:6px 18px;border-radius:12px` });
  const big = tag(W, "", { size: 40 });
  const T = tara(W, { lantern: false });

  // race 1 (k = 3) and race 2 (k = 12): window s at time t; work counts after window s
  const r1 = c("slow", 2), r1d = Math.max(4, c("fin", 12) - r1);
  const r2 = c("twelve", 30) + 0.4, r2d = Math.max(3, c("nk", 40) - r2 - 0.4);
  const race = (t) => {
    if (t >= r2 - 0.2) { const K = D.k12, m = n - K + 1, s = Math.min(m - 1, Math.floor(clamp((t - r2) / r2d) * m)); return { K, s, slow: (s + 1) * K, fast: K + 2 * s, on: t >= r2 }; }
    const K = D.k, m = n - K + 1, s = Math.min(m - 1, Math.floor(clamp((t - r1) / r1d) * m)); return { K, s, slow: (s + 1) * K, fast: K + 2 * s, on: t >= r1 };
  };

  const cam = camRig([
    { t: 0, pos: [0, 3.4, 16.5], look: [0, 3.2, 0] },
    { t: 0.3, pos: [0.3, 3.4, 16.0], look: [0, 3.2, 0], d: 6 },
    { t: c("twelve", 30) - 0.4, pos: [0, 3.6, 17.0], look: [0, 3.4, 0], d: 2.4 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.2, aperture: 0.0004, bloom: 0.35 });
    scen.set(0, {}); rails.set({});
    const R = race(t), ans = t >= c("same", 1e9) && t < r2 - 0.3;
    const win_ = R.on ? [R.s, R.s + R.K - 1] : null;
    const tintC = {}; if (ans) for (let i = D.best3At; i < D.best3At + 3; i++) tintC[i] = P.found;
    text(hs, strip(P, H, { cell: 80, font: 48, gap: 6, perRow: 12, win: ans ? null : win_, tint: tintC, caption: `Auntie's day · k = ${R.K}`, idxFont: 24 }));
    hud(hs, 960, 96, win(t, 0.2, DUR - 0.4, 0.4), { ax: -50, ay: 0 });
    // the two columns of work
    const grow = ramp(t, 0.3, 0.6);
    const hS = Math.max(0.02, R.on ? R.slow * U : 0) * grow, hF = Math.max(0.02, R.on ? R.fast * U : 0) * grow;
    slowB.set({ x: XS, h: hS, color: theme === "dark" ? "#8C847B" : "#B5ADA3", edge: P.edge });
    fastB.set({ x: XF, h: hF, color: P.coral, edge: P.coralInk });
    const done1 = t >= r1 + r1d, done2 = t >= r2 + r2d;
    text(slowV, statCard(P, R.K === 3 ? "additions" : "additions", R.on ? R.slow : 0, { size: 84, capSize: 26, color: P.ink }));
    text(fastV, statCard(P, "steps", R.on ? R.fast : 0, { size: 84, capSize: 26, color: P.coralInk, edge: P.coral }));
    pin(W, slowV, [XS, hS + 0.95, 0], grow, { ay: -50 });
    pin(W, fastV, [XF, hF + 0.95, 0], grow, { ay: -50 });
    pin(W, slowL, [XS, -0.05, 1.5], grow);
    pin(W, fastL, [XF, -0.05, 1.5], grow);
    // answer, then the big idea
    let bigHtml = "", bigOp = 0;
    if (ans) { bigHtml = `<div style="font-size:30px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:${P.ink3}">same answer</div><div style="font-size:54px;font-weight:700;color:${P.foundInk}">Hours 15–17</div><div style="font-family:'JetBrains Mono',monospace;font-size:84px;font-weight:800;color:${P.foundInk}">${D.best3}</div><div style="font-size:34px;color:${P.ink2}">orders</div>`; bigOp = win(t, c("same", 1e9), r2 - 0.4, 0.4); }
    if (t >= c("nk", 1e9)) { bigHtml = `<div style="font-size:52px;font-weight:700;color:${P.ink2}">slow: about n × k</div><div style="font-size:52px;font-weight:700;color:${P.coralInk};margin-top:8px">window: about 2n</div>${t >= c("on", 1e9) ? `<div style="font-family:'JetBrains Mono',monospace;font-size:72px;font-weight:800;color:${P.foundInk};margin-top:8px">O(n)</div>` : ""}`; bigOp = win(t, c("nk", 1e9), DUR - 0.3, 0.4); }
    text(big, panel(P, bigHtml, { edge: ans ? P.found : P.rule }));
    hud(big, 1480, 470, bigOp, { ax: -50, ay: 0 });
    // Tara watches the race beside the columns
    const tq = win(t, c("tara", 1e9) - 0.4, r2, 0.4);
    T.set({ x: XF + 2.4, z: 1.4, scale: 1.7, fade: ramp(t, 0.3, 0.6), hop: 0.12 * Math.max(0, Math.sin((t - c("tara", 0)) * 7)) * tq, refDist: 13, nameOp: tq });
    void done1; void done2;
  }
  return { W, frame: frame_ };
}
