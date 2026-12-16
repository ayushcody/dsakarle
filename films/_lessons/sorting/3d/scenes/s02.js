// s02 "What you need first": two tools, each in one picture, each dropping into Tara's satchel.
// 1) The locker corridor (Arrays film): six numbered boxes 0-5 holding the hand 5 2 4 6 1 3 (data.js hand). A swap of
//    boxes 0 and 1: 5 is held aside (amber), 2 moves across, 5 drops into the gap. Card "Array: swap two boxes".
// 2) Recursion's split in half: eight papers 5 2 4 7 1 3 2 6 (the merge track preset) split level by level into piles of
//    one, drawn as a tree going down; the last row glows found green: "a pile of one is sorted". Card "Split in half".
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, pill, tile, bar, tara as mkTara } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { pcard, arc, tools, paper, dark, board, chalk as chalkInk } from "./desk.js";
import D from "./data.js";

const LG = 1.25, LX = (i) => (i - 2.5) * LG, SX = 14; // locker gap; the split set sits at x = SX
const SPLIT_ROWY = [4.3, 3.05, 1.8, 0.55];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Sorting");
  const bd = backdrop(W, { seed: 15, cx: 7 });
  const lockers = [...Array(6)].map(() => tile(W, null, { w: LG * 0.94, h: 2.2, d: 0.7 }));
  const back = bar(W, { w: 6 * LG + 0.6, d: 0.2 });
  const idx = [...Array(6)].map((_, i) => tag(W, String(i), { font: "mono", size: 48, weight: 600, color: P.ink3 }));
  const vals = D.hand.map(() => pcard(W, { w: 0.82, h: 0.82, d: 0.3, size: 80 }));
  const aside = pill(W, "held aside", { size: 48, color: P.amberInk });
  const T = mkTara(W, { lantern: false });
  const tl = tools(W);
  // the split tree: four rows of eight papers
  const rows = SPLIT_ROWY.map(() => D.eight.map(() => pcard(W, { w: 0.62, h: 0.84, d: 0.05, size: 60 })));
  const lvl = SPLIT_ROWY.map((_, L) => tag(W, L === 0 ? "8 papers" : `${8 >> L} + ${8 >> L}${L > 1 ? " …" : ""}`, { font: "mono", size: 44, weight: 600, color: chalkInk(W) }));
  const chalk = board(W, { w: 15, h: 5.6 });
  const one = pill(W, "a pile of one is sorted", { size: 50, color: P.foundInk });

  const tSplit = c("second", 30);
  const SPL = [c("cut1", tSplit + 3), c("cut2", tSplit + 5), c("cut3", tSplit + 6.5)];
  const cam = camRig([
    { t: 0, pos: [-0.6, 2.8, 9.4], look: [0, 1.2, 0] },
    { t: 0.1, pos: [0.2, 2.9, 10.2], look: [0, 1.2, 0], d: c("swap", 10) },
    { t: c("swap", 10) - 0.3, pos: [-2.2, 2.4, 6.8], look: [-2.4, 1.3, 0.4], d: 2.0 },
    { cut: true, t: tSplit - 0.5, pos: [SX, 2.6, 12.4], look: [SX, 2.3, 0]},
  ]);
  const SEP = (L, i) => { // x of paper i at split level L: groups of 8 >> L drift apart
    let x = SX + (i - 3.5) * 0.7;
    for (let l = 1; l <= L; l++) x += (((i >> (3 - l)) & 1) ? 1 : -1) * 0.6 / l;
    return x;
  };

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.12, aperture: 0.0006, bloom: 0.42 }); bd.set(t, { cloudFade: 0.8 });
    // --- tool 1: the locker corridor and a swap
    const lockCol = dark(W) ? "#5B6B7A" : "#9FB0C0";
    back.set({ x: 0, z: -0.55, h: 2.6, color: dark(W) ? "#3E3833" : "#E2D6C2" });
    lockers.forEach((L, i) => { const k = ramp(t, 0.05 + i * 0.1, 0.5, E.outBack); L.set({ x: LX(i), z: 0, fade: clamp(k), lift: (1 - k) * 1.2, tint: lockCol, tintK: 0.85, refDist: 9 }); });
    idx.forEach((el, i) => pin(W, el, [LX(i), 0.05, 0.95], ramp(t, 0.3 + i * 0.1, 0.4), { refDist: 9 }));
    const sw = [c("hold", 14), c("across", 16), c("drop", 18)];
    const kHold = ramp(t, sw[0], 0.7, E.inOut), kAcross = ramp(t, sw[1], 0.8, E.inOut), kDrop = ramp(t, sw[2], 0.8, E.inOut);
    D.hand.forEach((v, i) => {
      let p = [LX(i), 1.05, 0.42], tint = null;
      if (i === 0) { p = kDrop > 0 ? arc([LX(0), 2.9, 0.9], [LX(1), 1.05, 0.42], kDrop, 0.4) : arc([LX(0), 1.05, 0.42], [LX(0), 2.9, 0.9], kHold, 0.2); tint = kHold > 0 && kDrop < 1 ? P.amber : null; }
      if (i === 1) { p = arc([LX(1), 1.05, 0.42], [LX(0), 1.05, 0.42], kAcross, 0.5); tint = kAcross > 0 && kAcross < 1 ? P.coral : null; }
      const app = ramp(t, c("which", 8) - 0.4 + i * 0.08, 0.4, E.outBack);
      vals[i].set({ x: p[0], y: p[1] - 0.41, z: p[2], fade: clamp(app) * (i < 2 && kDrop >= 1 ? 1 : 1), tint, tintK: 0.5, text: v, refDist: 9 });
    });
    pin(W, aside, [LX(0), 3.85, 0.9], win(t, sw[0] + 0.3, sw[2] + 0.2, 0.3), { refDist: 9 });
    T.set({ x: LX(0) - 1.6, z: 1.3, face: 1, scale: 1.4, fade: 1, refDist: 9 });
    // --- tool 2: split in half, down to piles of one
    chalk.set({ x: SX, y: -0.2, z: -0.6, fade: ramp(t, tSplit - 1.5, 0.6) });
    rows.forEach((r, L) => {
      const k = L === 0 ? ramp(t, tSplit - 0.2, 0.6, E.outBack) : ramp(t, SPL[L - 1], 0.7, E.outBack);
      r.forEach((card, i) => {
        const from = [L === 0 ? SX + (i - 3.5) * 0.7 : SEP(L - 1, i), SPLIT_ROWY[Math.max(0, L - 1)], 0];
        const to = [SEP(L, i), SPLIT_ROWY[L], 0];
        const p = L === 0 ? [to[0], to[1] + (1 - clamp(k)) * 1.5, 0] : arc(from, to, clamp(k), 0.15);
        const sorted = L === 3 ? ramp(t, c("sorted", SPL[2] + 2), 0.5) : 0;
        card.set({ x: p[0], y: p[1], z: 0.3 + L * 0.05, fade: clamp(k * 2), tint: sorted > 0.5 ? P.found : null, tintK: 0.45, text: D.eight[i], refDist: 11 });
      });
      pin(W, lvl[L], [SX - 3.8, SPLIT_ROWY[L] + 0.42, 0.3], L === 0 ? ramp(t, tSplit, 0.4) : 0, { refDist: 11 });
    });
    pin(W, one, [SX, -0.15, 0.9], ramp(t, c("sorted", SPL[2] + 2) + 0.2, 0.4), { refDist: 11 });
    tl(t, [c("tool1", 22), c("tool2", 44)], { hold: 2.4 });
  }
  return { W, frame };
}
