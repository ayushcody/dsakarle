// s09 "Three traps", each shown failing (error red) then fixed (found green):
// 1) "Every sort is n log n?" Quick sort, last number as pivot, on the sorted list 1-8: every round peels off one
//    number, a red staircase of 8, 7, ... 1 rows; 28 comparisons (data.js quick.sorted8 = 8 x 7 / 2). A random pivot:
//    the staircase gives way to balanced halves (green).
// 2) Ties: two papers both scoring 2 (badges a, b; the merge track's tie, frame 39). Stable keeps a before b (green);
//    an unstable sort may swap them (red).
// 3) Only the smallest: one pass over 8 papers (the merge preset) finds 1 (green); a full sort is crossed out (red).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, beam, pointer } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { veranda, pcard, docked, cardHtml, board } from "./desk.js";
import D from "./data.js";

const V2 = 18, V3 = 36, SW = 0.62;

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Sorting");
  const bd = backdrop(W, { seed: 23, cx: 18 });
  const ver = veranda(W, { w: 70, wins: 14, pillars: 13 });
  // 1) the staircase: 8 rounds, round r holds 8 - r numbers (1..8-r); pivot = last, red
  const stair = [...Array(8)].map((_, r) => [...Array(8 - r)].map(() => pcard(W, { w: SW, h: 0.5, d: 0.05, size: 44 })));
  const bal = [0, 1, 2].map((L) => [...Array(8)].map(() => pcard(W, { w: SW, h: 0.5, d: 0.05, size: 44 })));
  const c28 = docked(W), head = docked(W);
  // 2) the tie
  const IN = [[5, ""], [2, "a"], [4, ""], [2, "b"]], ST = [[2, "a"], [2, "b"], [4, ""], [5, ""]], UN = [[2, "b"], [2, "a"], [4, ""], [5, ""]];
  const tieRows = [IN, ST, UN].map((rw) => rw.map(() => pcard(W, { w: 1.0, h: 1.0, d: 0.3, size: 76 })));
  const tieL = [pill(W, "papers in", { size: 46, color: P.ink2 }), pill(W, "stable ✓", { size: 48, color: P.foundInk }), pill(W, "not stable ✗", { size: 48, color: P.error })];
  // 3) the smallest
  const papers = D.eight.map(() => pcard(W, { w: 0.9, h: 0.9, d: 0.3, size: 72 }));
  const scan = pointer(W, "min", P.coral, { flat: true, size: 50 });
  const chalks = [0, V2, V3].map(() => board(W, { w: 11, h: 5 }));
  const sortX = pill(W, "sort all 8? ✗", { size: 48, color: P.error });

  const t1 = c("first", 3), tQ = c("quick", 8), tFix = c("random", 14), t2 = c("second", 20), tSt = c("stable", 24), tUn = c("isnt", 28), t3 = c("third", 31), tPass = c("onepass", 34), tDont = c("dont", 36);
  const cam = camRig([
    { t: 0, pos: [0, 2.75, 6.4], look: [0, 2.35, 0] },
    { t: 0.1, pos: [0, 2.7, 6.0], look: [0, 2.3, 0], d: Math.max(1, tQ - 0.3) },
    { t: tQ - 0.2, pos: [0, 2.3, 11.4], look: [0, 1.45, 0], d: 2.6 },
    { cut: true, t: t2 - 0.5, pos: [V2, 2.6, 11.0], look: [V2, 1.6, 0]},
    { cut: true, t: t3 - 0.4, pos: [V3, 2.6, 10.4], look: [V3, 1.3, 0]},
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.45, aperture: 0.0005, bloom: 0.42 }); bd.set(t, { cloudFade: 0.7 });
    ver.set({ z: -9, cx: 18, fade: 0 });
    chalks.forEach((b, i) => b.set({ x: [0, V2, V3][i], y: -0.3, z: -0.7 }));
    // --- 1) the staircase of quick sort's worst case, then the fix
    const fix = ramp(t, tFix, 0.8, E.inOut);
    stair.forEach((rw, r) => {
      const k = ramp(t, r === 0 ? 0.1 : tQ + r * 0.35, 0.4, E.outBack);
      rw.forEach((cd, i) => {
        const last = i === rw.length - 1;
        cd.set({ x: (i - 3.5) * (SW + 0.08), y: 2.55 - r * 0.42, z: 0, fade: clamp(k) * (1 - fix), tint: last ? P.error : null, tintK: 0.5, text: i + 1, refDist: 11 });
      });
    });
    bal.forEach((rw, L) => rw.forEach((cd, i) => {
      const k = ramp(t, tFix + 0.4 + L * 0.3, 0.5, E.outBack);
      let x = (i - 3.5) * (SW + 0.08); for (let l = 1; l <= L; l++) x += (((i >> (3 - l)) & 1) ? 1 : -1) * 0.5 / l;
      cd.set({ x, y: 2.6 - L * 0.85, z: 0, fade: clamp(k) * (1 - ramp(t, t2 - 0.3, 0.3)), tint: P.found, tintK: 0.4, text: [[1, 2, 3, 4, 5, 6, 7, 8], [1, 2, 3, 4, 5, 6, 7, 8], [1, 2, 3, 4, 5, 6, 7, 8]][L][i], refDist: 11 });
    }));
    const bad = t < tFix;
    head(cardHtml(P, bad ? `<div style="font-size:30px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3}">trap 1</div><div style="font-size:54px;font-weight:650;color:${P.ink}">Every sort is <span style="color:${P.error}">n log n</span>?</div>`
      : `<div style="font-size:30px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3}">the fix</div><div style="font-size:54px;font-weight:650;color:${P.foundInk}">pick the pivot at random</div>`, { edge: bad ? P.error : P.found }), 960, 110, win(t, t1, t2 - 0.4, 0.4));
    c28(cardHtml(P, `<div style="font-size:30px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">quick sort, sorted input</div><div style="font-family:'JetBrains Mono',monospace;font-size:72px;font-weight:700;color:${P.error}">${D.quick.sorted8} comparisons</div>`, { edge: P.error }), 1850, 360, win(t, tQ + 2.2, tFix, 0.4), { ax: -100 });
    // --- 2) the tie
    const head2 = t >= t2 && t < t3 - 0.4;
    tieRows.forEach((rw, r) => {
      const k = r === 0 ? ramp(t, t2 - 0.2, 0.5, E.outBack) : ramp(t, r === 1 ? tSt : tUn, 0.5, E.outBack);
      const src = [IN, ST, UN][r];
      rw.forEach((cd, i) => {
        const [v, b] = src[i];
        cd.set({ x: V2 - 2.0 + i * 1.3, y: 2.5 - r * 1.15, z: 0, fade: clamp(k), tint: b ? (b === "a" ? P.teal : P.indigo) : null, tintK: 0.4, text: b ? `${v}<span style="font-size:0.5em;vertical-align:sub">${b}</span>` : v, refDist: 10 });
      });
      pin(W, tieL[r], [V2 - 4.4, 2.95 - r * 1.15, 0], clamp(k) * (r === 0 ? 1 : 1), { refDist: 10 });
    });
    if (head2) head(cardHtml(P, `<div style="font-size:30px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3}">trap 2</div><div style="font-size:54px;font-weight:650;color:${P.ink}">two papers, the <span style="color:${P.coralInk}">same score</span></div>`, { edge: P.coral }), 960, 110, win(t, t2, t3 - 0.4, 0.4));
    // --- 3) only the smallest
    const sk = ramp(t, t3 - 0.2, 0.5, E.outBack);
    const sweep = clamp((t - tPass) / 1.6), at = Math.min(7, Math.floor(sweep * 8));
    let mi = 0; for (let i = 0; i <= at; i++) if (D.eight[i] < D.eight[mi]) mi = i;
    papers.forEach((cd, i) => cd.set({ x: V3 - 3.85 + i * 1.1, y: 0.8, z: 0.5, fade: clamp(sk), tint: t >= tPass && i === mi ? (sweep >= 1 ? P.found : P.coral) : null, tintK: 0.45, text: D.eight[i], lift: t >= tPass && i === mi && sweep >= 1 ? 0.35 : 0, refDist: 10 }));
    scan.set({ x: V3 - 3.85 + at * 1.1, z: 1.7, fade: win(t, tPass, DUR, 0.3), refDist: 10 });
    pin(W, sortX, [V3, 2.3, 0.5], win(t, tDont, DUR, 0.4), { refDist: 10 });
    if (t >= t3 - 0.4) head(cardHtml(P, `<div style="font-size:30px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3}">trap 3</div><div style="font-size:54px;font-weight:650;color:${P.ink}">only need the <span style="color:${P.foundInk}">smallest</span>? one pass</div>`, { edge: P.found }), 960, 110, ramp(t, t3 - 0.2, 0.4));
  }
  return { W, frame };
}
