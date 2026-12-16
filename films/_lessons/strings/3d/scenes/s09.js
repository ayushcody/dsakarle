// s09 "Spot it": back at the notice board, the lesson's examples (content/topics/strings.json "examples") are pinned
// under "Reach for strings" as they are named; the recognise.notWhen cases go under "Not this", each with its tool.
import { E, ramp, win, lerp, clamp, bump, camRig, studio, eyebrow, tag, hud, pin, text, card, tara, arjun } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { noticeBoard, bunting, isDark , ground } from "./tiles.js";

const YES = [["yes1", "Valid Palindrome"], ["yes2", "Valid Anagram"], ["yes3", "Group Anagrams"]];
const NO = [["no1", "Longest stretch by a rule", "sliding window"], ["no2", "Words by first letters", "trie"]];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  ground(W);
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Strings");
  const bd = backdrop(W, { cx: 0, z: -9, seed: 31 });
  const nb = noticeBoard(W, { w: 12, h: 5.4, base: 0.9 });
  const flags = bunting(W, [-6.4, 7.6, 0.3], [6.4, 7.6, 0.3], { n: 15, sag: 0.5 });
  const T = tara(W, { refDist: 13 }), A = arjun(W, { refDist: 13 });
  const paper = isDark(W) ? "#EDE4D3" : "#FFFDF7", inkP = "#1C1917";
  const heads = [["Reach for strings", P.found], ["Not this", P.error]].map(([s, col]) => tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-size:60px;font-weight:650;color:${col === P.found ? "#256F3A" : "#B23030"}">${col === P.found ? "✓" : "✗"} ${s}</span>`, { size: 60 }));
  const sheets = [...YES, ...NO].map(() => card(W, { color: paper }));
  const labs = [...YES.map(([, s]) => s), ...NO.map(([, s, tool]) => `${s}<div style="font-size:40px;font-weight:600;color:#A83A1D;margin-top:2px">→ ${tool}</div>`)].map((s) => tag(W, `<div style="text-align:center;color:${inkP};line-height:1.1">${s}</div>`, { size: 50, weight: 650 }));

  const cam = camRig([
    { t: 0, pos: [0, 3.9, 15.2], look: [0, 3.4, 0] },
    { t: 0.2, pos: [0, 3.8, 14.0], look: [0, 3.4, 0], d: 6 },
  ]);
  const yX = -3.0, nX = 3.0;
  // the opening question fills the board until the first answer is pinned, so the set is never empty
  const ask = tag(W, `<div style="text-align:center;font-family:Fraunces,Georgia,serif;font-size:76px;font-weight:650;color:${inkP};line-height:1.1">When do you reach<br>for string tricks?</div>`, { size: 76 });
  const askCard = card(W, { color: paper });

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t); brow(t, DUR);
    W.mood({ sun: 0.35, aperture: 0.0005, bloom: 0.45 });
    bd.set(t, { cloudFade: 0.8 }); nb.set({ z: -0.2 }); flags.set(t);
    const q = ramp(t, 0.15, 0.5, E.outBack) * (1 - ramp(t, c("yes1", 3) - 0.5, 0.4));
    askCard.set({ x: 0, y: 3.55, z: 0.03, w: 7.6, h: 2.3, d: 0.04, rz: 0.01, fade: q });
    pin(W, ask, [0, 3.55, 0.12], q, { refDist: 12 });
    pin(W, heads[0], [yX, 5.75, 0.1], ramp(t, c("yes1", 3) - 0.4, 0.5), { refDist: 12 });
    pin(W, heads[1], [nX, 5.75, 0.1], ramp(t, c("no1", 12) - 0.4, 0.5), { refDist: 12 });
    const all = [...YES.map(([k], i) => [k, yX, 4.6 - i * 1.32, 1.05]), ...NO.map(([k], i) => [k, nX, 4.45 - i * 1.85, 1.55])];
    all.forEach(([k, x, y, h], i) => {
      const kk = ramp(t, c(k, 3 + i * 2), 0.55, E.outBack);
      sheets[i].set({ x, y: y + (1 - kk) * 0.8, z: 0.02, w: 5.0, h, d: 0.04, rz: (i % 2 ? -0.015 : 0.02) * kk, fade: kk });
      pin(W, labs[i], [x, y + (1 - kk) * 0.8, 0.1], kk, { refDist: 12 });
    });
    T.set({ x: -5.7, z: 2.6, scale: 2.2, face: 1, glow: 0.2, fade: 0, hop: 0.1 * bump(t, c("yes1", 3), 0.4) + 0.08 * bump(t, 0.6, 0.4), nameOp: 0 });
    A.set({ x: 5.7, z: 2.6, scale: 2.2, face: -1, glow: 0.2, fade: 0, hop: 0.1 * bump(t, c("no1", 12), 0.4), nameOp: 0 });
  }
  return { W, frame };
}
