// s07 "Windows that stretch": the Stage's two other tracks, one shot each.
//  variable   (data/variable/trace.json via VFR): nums 2 3 1 2 4 3, target 7; the window stretches and squeezes; the
//             shortest length goes 4 -> 3 -> 2; it ends on 4, 3 (sum 7, length 2)
//  no-repeats (data/no-repeats/trace.json via NFR): a b c a b c b b; the window slides; longest = 3 ("abc")
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, tile, frame } from "./lib.js";
import { cinematic } from "./cine.js";
import { scenery, track, statCard, panel, tint as tnt, onTint, glassK } from "./rail.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title);
  const scen = scenery(W, { n: 40, z0: -8, z1: -26, poles: 0, seed: 29, x0: -40, x1: 50 });
  const rails = track(W, { z: -4.4 });
  const VX = (i) => -9 + (i - 2.5) * 1.5, LX = (i) => 12 + (i - 3.5) * 1.3;
  const vt = D.vnums.map((v) => tile(W, String(v), { w: 1.2, h: 1.2, d: 0.8, size: 80 }));
  const lt = D.letters.map((v) => tile(W, v, { w: 1.05, h: 1.05, d: 0.7, size: 76 }));
  const vf = frame(W, { r: 0.1 }), lf = frame(W, { r: 0.1 });
  const vSum = tag(W, "", { size: 40 }), vBest = tag(W, "", { size: 40 }), lBest = tag(W, "", { size: 40 });
  const head = tag(W, "", { size: 40 });

  // keep only frames where the window changes (or the best does), then spread them over the narration
  const changes = (FR, wi, bi) => FR.map((f, i) => i).filter((i) => i > 0 && (JSON.stringify(FR[i][wi]) !== JSON.stringify(FR[i - 1][wi]) || FR[i][bi] !== FR[i - 1][bi]));
  const vIdx = changes(D.VFR, 5, 3).filter((i) => D.VFR[i][4] !== "done"), nIdx = changes(D.NFR, 3, 2).filter((i) => i < D.NFR.length - 1);
  const v0 = c("stretch", 6), v1 = c("answer", 16) - 0.3, n0 = c("letters", 22), n1 = c("abc", 30) - 0.3;
  const pick = (t, list, a, b) => { const k = clamp((t - a) / (b - a)); return t < a ? 0 : list[Math.min(list.length - 1, Math.floor(k * list.length))]; };

  const cam = camRig([
    { t: 0, pos: [-9, 5.2, 13], look: [-9, 1.0, 0] },
    { t: 0.3, pos: [-8.6, 5.0, 12.4], look: [-9, 1.0, 0], d: 4 },
    { cut: true, t: c("third", 18) - 0.4, pos: [12, 5.0, 12.4], look: [12, 0.9, 0]},
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, aperture: 0.0004, bloom: 0.35 });
    scen.set(0, {}); rails.set({});
    // the variable window
    const vDone = t >= c("answer", 1e9);
    const vf_ = vDone ? D.VFR[D.VFR.length - 1] : D.VFR[pick(t, vIdx, v0, v1)];
    const vw = vf_[5];
    D.vnums.forEach((_, i) => {
      const inW = vw && i >= vw[0] && i <= vw[1];
      const k = ramp(t, 0.1 + i * 0.08, 0.6, E.outBack);
      vt[i].set({ x: VX(i), y: lerp(-1.4, 0, k), fade: clamp(k * 1.4), ...tnt(W, inW ? (vDone ? P.found : P.coral) : null, vDone ? 0.5 : 0.3), color: vDone && inW ? onTint(W, P.foundInk) : P.ink, refDist: 12 });
    });
    if (vw) vf.set({ x0: VX(vw[0]) - 0.7, x1: VX(vw[1]) + 0.7, z: 0, h: 1.65, d: 1.0, fade: ramp(t, v0 - 0.4, 0.4), color: vDone ? P.found : P.coral, glass: glassK(W, 0.05) });
    else vf.set({ x0: 0, x1: 0.1, fade: 0 });
    const vS = vDone ? 7 : vf_[2];
    text(vSum, statCard(P, "sum vs target 7", vS, { size: 80, capSize: 26, color: vS >= 7 ? P.foundInk : P.ink, edge: vS >= 7 ? P.found : P.rule }));
    text(vBest, statCard(P, "shortest length", vf_[3] ?? "", { size: 80, capSize: 26, color: vDone ? P.foundInk : P.amberInk, edge: vDone ? P.found : P.amber }));
    const vOp = win(t, 0.4, c("third", 1e9) - 0.3, 0.4);
    pin(W, vSum, [VX(0) + 0.6, 3.0, 0], vOp * ramp(t, v0, 0.4), { ax: -50 });
    pin(W, vBest, [VX(5) - 0.6, 3.0, 0], vOp * (vf_[3] === null ? 0 : 1), { ax: -50 });
    // the no-repeats window
    const nDone = t >= c("abc", 1e9);
    const nf = nDone ? D.NFR[D.NFR.length - 1] : D.NFR[pick(t, nIdx, n0, n1)];
    const nw = nf[3];
    D.letters.forEach((_, i) => {
      const inW = nw && i >= nw[0] && i <= nw[1];
      const k = ramp(t, c("third", 18) - 0.6 + i * 0.08, 0.6, E.outBack);
      lt[i].set({ x: LX(i), y: lerp(-1.4, 0, k), fade: clamp(k * 1.4), ...tnt(W, inW ? (nDone ? P.found : P.coral) : null, nDone ? 0.5 : 0.3), color: nDone && inW ? onTint(W, P.foundInk) : P.ink, refDist: 12 });
    });
    if (nw) lf.set({ x0: LX(nw[0]) - 0.62, x1: LX(nw[1]) + 0.62, z: 0, h: 1.5, d: 0.9, fade: ramp(t, n0 - 0.4, 0.4), color: nDone ? P.found : P.coral, glass: glassK(W, 0.05) });
    else lf.set({ x0: 0, x1: 0.1, fade: 0 });
    text(lBest, statCard(P, "longest, no repeats", nf[2], { size: 80, capSize: 26, color: nDone ? P.foundInk : P.amberInk, edge: nDone ? P.found : P.amber }));
    pin(W, lBest, [LX(3.5), 2.9, 0], win(t, n0, DUR - 0.3, 0.4), { ax: -50 });
    // the track names (the Stage's own labels)
    const second = t < c("third", 1e9) - 0.3;
    text(head, panel(P, `<span style="font-size:48px;font-weight:650;color:${P.ink}">${second ? "Track 2 · Variable size" : "Track 3 · Longest without repeats"}</span>`));
    hud(head, 960, 1010, win(t, 0.3, DUR - 0.3, 0.4) * (1 - bumpOut(t, c("third", 1e9) - 0.3)), { ax: -50, ay: -100 });
  }
  const bumpOut = (t, t0) => Math.sin(Math.PI * clamp((t - t0 + 0.3) / 0.6));
  return { W, frame: frame_ };
}
