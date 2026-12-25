// s08 "One more track: islands": the Stage's islands track, all 29 frames (data/islands/trace.json via data.js
// islands.frames) on 11000 / 11001 / 00100 / 00011. Water cells blue, land sandy; the scan pointer (teal ring) walks row
// by row; a new island floods with its letter (A, B, C, D) in found green; the popped cell is ringed coral; the counter
// 'islands' climbs to 4 (trace).
import { E, ramp, win, lerp, clamp, camRig, pin, pill } from "./lib.js";
import { setup, meadow, stageGrid, counters, docked, cardHtml, dark } from "./valley.js";
import D from "./data.js";

const F = D.islands.frames;
const ROWS = F[0].rows.map((r) => r.map((v) => (v === "0" ? "." : "x")).join(""));
const key = (s) => (s ? s.replace(/[()]/g, "") : null);

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 44 });
  const mw = meadow(W, { laneZ: 6.6 });
  const G = stageGrid(W, ROWS, { cs: 1.55, cx: 0, cz: -0.8, size: 66 });
  const cnt = counters(W), head = docked(W);
  const pScan = pill(W, "scan", { size: 44, color: dark(W) ? P.teal : "#17665A" });

  const tA = c("count", 6), tF = c("flood", 8), tW = c("twice", 10), tE = c("four", 13) - 0.3;
  const FT = F.map((_, i) => i === 0 ? 0.2 : i === 1 ? c("scan", 3) : i === 2 ? tA : i <= 8 ? lerp(tF, tW, (i - 3) / 6) : i < F.length - 1 ? lerp(tW + 0.3, tE, (i - 9) / (F.length - 10)) : c("four", 13));
  const fAt = (t) => { let f = 0; FT.forEach((ft, i) => { if (t >= ft) f = i; }); return f; };

  const cam = camRig([
    { t: 0, pos: [0, 9.4, 9.6], look: [0, 0, -0.5] },
    { t: 0.1, pos: [0, 9.0, 9.0], look: [0, 0, -0.5], d: DUR },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: dark(W) ? 0.85 : 0.75, aperture: 0.0004, bloom: 0.45 }); bd.set(t, { cloudFade: 0.5, glow: 0.5 });
    mw.set({});
    const f = fAt(t), fr = F[f];
    const vals = fr.rows.map((r) => r.map((v) => (v === "0" || v === "1" ? null : v)));
    const tint = {};
    fr.rows.forEach((r, i) => r.forEach((v, j) => { tint[`${i},${j}`] = v === "0" ? (dark(W) ? "#3E6C9A" : "#4F86C0") : v === "1" ? (dark(W) ? "#B0965E" : "#D2B072") : P.found; }));
    const rings = [];
    if (key(fr.vars.scan)) rings.push({ key: key(fr.vars.scan), color: P.teal });
    if (key(fr.vars.cur)) rings.push({ key: key(fr.vars.cur), color: P.coral });
    G.set({ vals, tint, rings, refDist: 13, labelColor: Object.fromEntries(Object.keys(tint).map((k) => [k, dark(W) ? "#FFFFFF" : "#173F25"])), show: Object.fromEntries(Object.keys(tint).map((k) => [k, ramp(t, 0.05, 0.4)])) });
    const sk = key(fr.vars.scan);
    if (sk) { const [r, cc] = sk.split(",").map(Number); pin(W, pScan, [G.X(cc), 0.6, G.Z(r) - 1.05], ramp(t, FT[1], 0.3), { refDist: 13 }); } else pScan.style.opacity = 0;
    cnt([["islands", String(fr.vars.count), f === F.length - 1 ? P.foundInk : P.ink]], ramp(t, 0.3, 0.4), { y: 300, vsize: 80, minW: 240, edge: f === F.length - 1 ? P.found : P.rule });
    head(cardHtml(P, `<div style="font-size:52px;font-weight:650;color:${P.ink}">Stage track: <span style="color:${P.foundInk}">Number of islands</span></div>`, { edge: P.found, bw: 3 }), 960, 1040, win(t, 0.3, DUR + 1, 0.4), { ay: -100 });
  }
  return { W, frame };
}
