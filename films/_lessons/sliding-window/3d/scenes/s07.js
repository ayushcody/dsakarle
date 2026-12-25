// s07 "Recap": three recap lines (lesson aha / mentalModel / template.notes[0]), the self-test (conceptQuiz[2]),
// and the hand-back to the live Stage ("Your turn").
import { E, ramp, win, lerp, keyed, camRig, studio, eyebrow, tag, hud, pin, text, tile, frame } from "./lib.js";

const NUMS = [2, 1, 5, 1, 3, 2], X = (i) => (i - 2.5) * 1.28;
const LINES = [
  ["stretch", "A window is a contiguous stretch with a running summary."],
  ["moves", "When it moves: add what entered, subtract what left."],
  ["once", "Each element enters once and leaves at most once."],
];

export default function create({ canvas, overlay, theme, info }) {
  const W = studio({ canvas, overlay, theme });
  const P = W.P, cue = info.cues, D = info.dur;
  const brow = eyebrow(W, info.index, info.title);
  const tiles = NUMS.map((n) => tile(W, String(n)));
  const slide = frame(W);
  const lines = LINES.map(([, s], i) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:22px">${i + 1}</span>${s}`, { size: 46, weight: 500, color: P.ink }));
  const quiz = tag(W, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:16px;padding:28px 40px;max-width:1300px;white-space:normal;box-shadow:0 12px 40px rgba(0,0,0,${theme === "dark" ? 0.5 : 0.07})">
    <div style="font-size:26px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">Self-test</div>
    <div style="font-size:46px;font-weight:600;color:${P.ink};margin-top:10px;line-height:1.25">A <code style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">while</code> loop sits inside the <code style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">for</code> loop. Why is it still O(n)?</div></div>`, { size: 40 });
  const end = tag(W, `<div style="text-align:center"><div style="font-size:120px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
    <div style="font-size:46px;color:${P.ink2};margin-top:14px">Step through it, then try your own input.</div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:40px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40 });

  const cam = camRig([
    { t: 0, pos: [3, 5.6, 13.5], look: [1.6, 0.6, 0] },
    { t: 0.4, pos: [5.5, 5.2, 12.5], look: [2.2, 0.8, 0], d: 9 },
    { t: cue.turn - 1.2, pos: [0, 9, 13.5], look: [0, 0.2, -1], d: 2.6 },
  ]);

  function frame_(t) {
    const c = cam(t); W.look(c.pos, c.look);
    brow(t, D);
    const endK = ramp(t, cue.turn ?? 1e9, 0.6);
    // the window slides across once, calmly, under the recap: 0–2, 1–3, 2–4, 3–5
    const L = keyed(t, [[0, 0], [cue.moves ?? 4, 1], [(cue.moves ?? 4) + 1.6, 2], [(cue.moves ?? 4) + 3.2, 3]], 0.7);
    NUMS.forEach((n, i) => {
      const k = ramp(t, 0.15 + i * 0.08, 0.6, E.outBack);
      const inW = i >= Math.round(L) && i <= Math.round(L) + 2;
      tiles[i].set({ x: X(i) + 3.2, y: lerp(-1.4, 0, k), fade: k * (1 - endK), tint: P.coral, tintK: inW ? 0.07 : 0, edge: inW ? P.coral : P.edge, labelOp: 1 - endK });
    });
    slide.set({ x0: X(L) + 3.2 - 0.62, x1: X(L + 2) + 3.2 + 0.62, h: 1.42, d: 1.05, fade: ramp(t, 0.5, 0.5) * (1 - endK) });
    LINES.forEach(([k], i) => hud(lines[i], 96, 170 + i * 78, win(t, cue[k] ?? 1e9, cue.quiz ?? 1e9, 0.4), { scale: 1 }));
    hud(quiz, 96, 170, win(t, cue.quiz ?? 1e9, cue.turn ?? 1e9, 0.4));
    hud(end, 960, 470, endK, { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, cue.turn ?? 1e9, 0.7, E.out)) });
    hud(mark, 1824, 1000, endK, { ax: -100, ay: -100 });
  }
  return { W, frame: frame_ };
}
