// s07 "The other track" (beat 7; Stage track `window-max`, data/window-max/trace.json via code/examples.py):
// nums 1 3 -1 -3 5 3 6 7, a coral window of 3 slides; the deque below keeps candidates, biggest at its front
// (shown by value; the Stage stores their indexes); the window maxima fill 3 3 5 5 6 7.
import { E, ramp, win, lerp, clamp, stepped, camRig, studio, eyebrow, tag, hud, pin, text, tile, bar, frame as wframe } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { fair, flag, cardCss, cap, mono } from "./fair.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Queues");
  const bd = backdrop(W, { z: -12 });
  const fr = fair(W, { stalls: [[-12, -7], [12, -8]] });
  const M = D.wmax, n = M.nums.length, G = 1.3, X = (i) => (i - (n - 1) / 2) * G;
  const nums = M.nums.map((v) => tile(W, String(v), { w: 1.1, h: 0.5, d: 1.0, size: 72, weight: 700 }));
  const nIdx = M.nums.map((_, i) => tag(W, String(i), { font: "mono", size: 40, weight: 500, color: P.ink3 }));
  const win3 = wframe(W, { color: P.coral });
  const DQ = 3, DX = (j) => -1.4 + j * 1.4, DZ = 3.0;
  const pads = [...Array(DQ)].map(() => bar(W, { w: 1.25, d: 1.2 }));
  const dv = [...Array(DQ)].map(() => tile(W, "", { w: 1.05, h: 0.42, d: 1.0, size: 72, weight: 700 }));
  const dqL = tag(W, "deque", { font: "mono", size: 46, weight: 650, color: P.ink2 });
  const ends = tag(W, "", { size: 46 });
  const fl = tag(W, "▲ front", { font: "mono", size: 46, weight: 700, color: "#fff", style: `background:${P.teal};border-radius:14px;padding:2px 18px` });
  const outC = tag(W, "", { size: 48 });
  const trk = tag(W, "", { size: 48 });

  const s0 = c("slide", 6), o3 = c("o3", s0 + 6), e1 = c("end", o3 + 4);
  const FT = M.frames.map((_, i) => (i <= 4 ? lerp(s0, o3 - 0.2, i / 5) : lerp(o3 - 0.2, e1, (i - 4) / (M.frames.length - 5))));

  const cam = camRig([
    { t: 0, pos: [0, 6.8, 13.5], look: [0, 0.4, 1.2] },
    { t: 0.4, pos: [0.6, 6.2, 12.4], look: [0.4, 0.4, 1.3], d: Math.max(2, s0) },
    { t: s0 + 0.5, pos: [0.3, 6.6, 12.8], look: [0.2, 0.4, 1.3], d: e1 - s0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.6, aperture: 0.0008, bloom: 0.5 }); bd.set(t, { glow: 0.25 }); fr.set(t, { glow: 0.3 });
    const fi = stepped(t, FT.map((tt, i) => [tt, i])), f = M.frames[fi];
    const w = f.window;
    for (let i = 0; i < n; i++) {
      const k = ramp(t, 0.15 + i * 0.07, 0.5, E.outBack), inW = w && i >= w.start && i <= w.end;
      nums[i].set({ x: X(i), z: 0, lift: (1 - k) * 1.5, fade: k, tint: inW ? (theme === "dark" ? "#7A4A38" : "#F2DCD2") : (theme === "dark" ? "#57524B" : "#E3DED4"), tintK: 1, refDist: 13 });
      pin(W, nIdx[i], [X(i), 0.05, 0.85], k, { refDist: 13, minPx: 54 });
    }
    const ws = w ? keyedW(t, "s") : 0, we = w ? keyedW(t, "e") : 0;
    function keyedW(t, which) { let v = null; M.frames.forEach((g, i) => { if (g.window && t >= FT[i] - 0.25) { const target = which === "s" ? g.window.start : g.window.end; v = v === null ? target : lerp(v, target, ramp(t, FT[i] - 0.25, 0.3)); } }); return v ?? 0; }
    win3.set({ x0: X(ws) - 0.66, x1: X(we) + 0.66, z: 0, h: 1.0, d: 1.2, fade: w ? ramp(t, s0 - 0.2, 0.4) : 0 });
    // the deque (by value), biggest at the front (left)
    const dOn = ramp(t, c("deque", 2) - 0.2, 0.5, E.outBack);
    for (let j = 0; j < DQ; j++) {
      pads[j].set({ x: DX(j), z: DZ, h: 0.14, fade: dOn, color: theme === "dark" ? "#2B2D32" : "#5C6068", edge: theme === "dark" ? "#6A6F78" : undefined });
      const has = j < f.deque.length;
      dv[j].set({ x: DX(j), y: 0.14, z: DZ, fade: dOn * (has ? 1 : 0), text: has ? String(M.nums[f.deque[j]]) : "", tint: j === 0 && has ? P.teal : (theme === "dark" ? "#57524B" : "#E3DED4"), tintK: j === 0 && has ? 0.35 : 1, refDist: 12 });
    }
    pin(W, dqL, [DX(0) - 1.1, 0.1, DZ], dOn, { refDist: 12, ax: -100 });
    pin(W, fl, [DX(0), 0.05, DZ + 1.0], dOn, { refDist: 12, ay: 0 });
    text(ends, `<span style="background:${P.raised};border:3px solid ${P.ink3};border-radius:14px;padding:4px 18px;color:${P.ink2};font-weight:650">⇄ add or remove at both ends</span>`);
    pin(W, ends, [DX(2) + 0.9, 0.1, DZ + 0.2], win(t, c("deque", 2), s0 - 0.2, 0.3), { refDist: 12, ax: 0 });
    // the window maxima
    const cells = M.out.map((v, i) => `<span style="display:inline-block;width:76px;text-align:center;font-family:'JetBrains Mono',monospace;font-size:68px;font-weight:700;color:${i < f.out.length ? P.foundInk : P.ink3};opacity:${i < f.out.length ? 1 : 0.25}">${i < f.out.length ? v : "·"}</span>`).join("");
    text(outC, `<div style="${cardCss(P, P.found, "text-align:center")}">${cap(P, "max of each window of 3")}<div>${cells}</div></div>`);
    hud(outC, 960, 112, win(t, s0, 1e9, 0.4), { ax: -50, ay: 0 });
    text(trk, `<div style="${cardCss(P, P.coral, "text-align:center")}">${cap(P, "on the stage")}<div style="font-size:52px;font-weight:700;color:${P.coralInk}">Window maximum (deque)</div></div>`);
    hud(trk, 1840, 1000, win(t, c("track", 1e9) - 0.2, 1e9, 0.4), { ax: -100, ay: -100 });
  }
  return { W, frame: frame_ };
}
