// s08 "Three traps" (code/examples.py asserts each one), each shown failing in error red, then fixed in found green:
//  1 shrink when size >= k (off by one at the edge): on 2 1 5 1 3 2 the window never holds 3, best is never set;
//    fix: shrink when size > k, best 9 on 5 1 3
//  2 "if" instead of "while" on 2 3 1 2 4 3, target 7: answer 4 (trap2); "while": 2 (the variable track's result)
//  3 negatives: -1 4 3, target 7: the window reaches only 6 and never shrinks (answer 0); 4 + 3 = 7 was there
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, tile, frame } from "./lib.js";
import { cinematic } from "./cine.js";
import { scenery, track, statCard, panel, mono, tint as tnt, onTint, glassK } from "./rail.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, cue = info.cues, DUR = info.dur, B = info.beats;
  const c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title);
  const scen = scenery(W, { n: 44, z0: -8, z1: -26, poles: 0, seed: 37, x0: -45, x1: 45 });
  const rails = track(W, { z: -4.4 });
  const CX = [-16, 0, 16];
  const rows = [D.nums, D.vnums, D.neg];
  const GX = (r, i) => CX[r] + (i - (rows[r].length - 1) / 2) * 1.5;
  const tiles = rows.map((row) => row.map((v) => tile(W, v < 0 ? `−${-v}` : String(v), { w: 1.2, h: 1.2, d: 0.8, size: 80 })));
  const rims = rows.map(() => frame(W, { r: 0.1 }));
  const res = tag(W, "", { size: 40 }), code = tag(W, "", { size: 40 }), mark = tag(W, "", { size: 40 });

  const b2 = B.s08b?.start ?? 20, b3 = B.s08c?.start ?? 40;
  const cam = camRig([
    { t: 0, pos: [CX[0], 5.0, 12.5], look: [CX[0], 1.1, 0] },
    { cut: true, t: b2 - 0.5, pos: [CX[1], 5.0, 12.5], look: [CX[1], 1.1, 0]},
    { cut: true, t: b3 - 0.5, pos: [CX[2], 4.6, 11.0], look: [CX[2], 1.1, 0]},
  ]);
  // trap 1: the wrong window sequence (size >= k drops too soon: never 3)
  const W1 = [[0, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5]];

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.38, aperture: 0.0004, bloom: 0.35 });
    scen.set(0, {}); rails.set({});
    // which trap is on, and is it fixed yet?
    const r = t < b2 - 0.3 ? 0 : t < b3 - 0.3 ? 1 : 2;
    const fixT = [c("fix1", 1e9), c("fix2", 1e9), c("yet", 1e9)][r];
    const fixed = t >= fixT;
    let w = null, resHtml = "", codeHtml = "", bad = !fixed;
    if (r === 0) {
      const w0 = c("wrong1", 3);
      w = fixed ? [2, 4] : W1[Math.min(5, Math.max(0, Math.floor((t - w0) / 0.7)))];
      resHtml = fixed ? statCard(P, "best sum", 9, { size: 84, capSize: 26, color: P.foundInk, edge: P.found, bw: 3 }) : statCard(P, "best sum", "none", { size: 64, capSize: 26, color: P.error, edge: P.error, bw: 3 });
      codeHtml = fixed ? `${mono("if size", P.ink)} ${mono("&gt;", P.foundInk)} ${mono("k: drop", P.ink)}` : `${mono("if size", P.ink)} ${mono("&gt;=", P.error)} ${mono("k: drop", P.ink)}`;
    } else if (r === 1) {
      w = fixed ? [4, 5] : t >= c("wrong2", 1e9) + 1.2 ? [2, 4] : [1, 4];
      resHtml = statCard(P, "shortest length", fixed ? 2 : 4, { size: 84, capSize: 26, color: fixed ? P.foundInk : P.error, edge: fixed ? P.found : P.error, bw: 3 });
      codeHtml = fixed ? `${mono("while", P.foundInk)} ${mono("sum &gt;= 7: shrink", P.ink)}` : `${mono("if", P.error)} ${mono("sum &gt;= 7: shrink", P.ink)}`;
    } else {
      w = fixed ? [1, 2] : [0, 2];
      resHtml = fixed ? statCard(P, "4 + 3", 7, { size: 84, capSize: 26, color: P.foundInk, edge: P.found, bw: 3 }) : statCard(P, "window sum vs 7", 6, { size: 84, capSize: 26, color: P.error, edge: P.error, bw: 3 });
      codeHtml = t >= c("prefix", 1e9) ? `<span style="font-size:46px;font-weight:650;color:${P.ink}">Negatives? Reach for <span style="color:${P.foundInk}">prefix sums</span></span>` : `<span style="font-size:46px;font-weight:650;color:${P.ink}">Shrinking can <span style="color:${P.error}">raise</span> the sum</span>`;
    }
    rows.forEach((row, ri) => {
      const on = ri === r, k = ramp(t, ri === 0 ? 0.1 : (ri === 1 ? b2 : b3) - 0.9, 0.7, E.outBack);
      row.forEach((_, i) => {
        const inW = on && w && i >= w[0] && i <= w[1];
        tiles[ri][i].set({ x: GX(ri, i), y: lerp(-1.4, 0, k), fade: clamp(k * 1.4), ...tnt(W, inW ? (bad ? P.error : P.found) : null, 0.35), color: inW ? onTint(W, bad ? P.error : P.foundInk) : P.ink, refDist: 12 });
      });
      if (on && w) rims[ri].set({ x0: GX(ri, w[0]) - 0.72, x1: GX(ri, w[1]) + 0.72, z: 0, h: 1.65, d: 1.0, color: bad ? P.error : P.found, fade: ramp(t, ri === 0 ? 0.5 : (ri === 1 ? b2 : b3), 0.4), glass: glassK(W, 0.05) });
      else rims[ri].set({ x0: 0, x1: 0.1, fade: 0 });
    });
    const sw = 1 - Math.sin(Math.PI * clamp((t - fixT + 0.25) / 0.5));         // a quick blink as it flips to fixed
    text(res, resHtml);
    pin(W, res, [CX[r], r === 2 ? 2.45 : 2.75, 0], win(t, [c("never", 2), c("wrong2", 1e9) - 0.5, c("six", 1e9) - 0.3][r], [b2, b3, DUR][r] - 0.4, 0.35) * sw, { ax: -50 });
    text(code, panel(P, `<span style="font-size:50px;font-weight:700">${codeHtml}</span>`, { edge: bad && r < 2 ? P.error : bad ? P.rule : P.found }));
    hud(code, 960, 1010, win(t, [c("wrong1", 2), b2 + 0.2, c("six", 1e9)][r], [b2, b3, DUR][r] - 0.4, 0.35) * sw, { ax: -50, ay: -100 });
    text(mark, `<span style="font-size:48px;font-weight:700;color:${P.ink2}">Trap ${r + 1}</span><span style="font-size:48px;font-weight:600;color:${P.ink3}">&nbsp;·&nbsp;${["off by one at the edge", "if instead of while", "negative numbers"][r]}</span>`);
    mark.style.background = theme === "dark" ? "rgba(18,17,16,.78)" : "rgba(250,250,249,.88)"; mark.style.padding = "8px 22px"; mark.style.borderRadius = "14px";
    hud(mark, 960, 140, win(t, [0.3, b2 - 0.2, b3 - 0.2][r], [b2, b3, DUR][r] - 0.4, 0.3), { ax: -50, ay: 0 });
  }
  return { W, frame: frame_ };
}
