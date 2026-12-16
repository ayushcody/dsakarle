// s06 "Every pair, or one walk?" (SIGNATURE): all 21 pairs of the shelf as a grid board on the stall (rows: the left
// gift, columns: the right gift). The slow way scans cell by cell and reaches 8 + 10 on check 19. Then the converging walk
// (data/converging/trace.json) replays, and each look tips a whole row or column off the board, until only 8 + 10 stands.
// 100 prices: 4,950 vs at most 99 (code/examples.json). O(n²) vs O(n).
import { E, THREE, ramp, win, lerp, clamp, bump, camRig, card } from "./lib.js";
import { setup, stall, pairGrid, counters, hudCard, mono, giftCard } from "./market.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, dark } = setup(ctx);
  const st = stall(W);
  const CX = -1.0, Z = 1.5, CS = 0.86, Y0 = -0.2;
  const grid = pairGrid(W, D.nums, { cx: CX, cs: CS, y0: Y0, z: Z });
  const board = card(W, {});
  const cnt = counters(W), big = hudCard(W), gc = giftCard(W);
  const order = D.pairs;                               // the slow way's order: (0,1), (0,2), ... (4,5) is check 19
  const N19 = D.bruteChecks;
  const collapse = D.collapse;                          // 5 rows/columns, in the walk's order
  const cam = camRig([
    { t: 0, pos: [0.1, 3.4, 16.6], look: [0.1, 3.05, Z] },
    { t: 0.1, pos: [0.2, 3.4, 15.4], look: [0.2, 3.05, Z], d: 4 },
    { t: c("watch", 16) - 0.4, pos: [0.2, 3.4, 15.0], look: [0.2, 3.05, Z], d: 2.2 },
    { t: c("hundred", 40) - 0.4, pos: [0.3, 3.4, 16.0], look: [0.3, 3.0, Z], d: 2.6 },
  ]);
  const scan0 = c("oneByOne", 5), scan1 = c("nineteenth", 11);
  const scanAt = (k) => lerp(scan0, scan1, k / (N19 - 1));
  const fallT = ["c0", "c1", "c2", "c3", "c4"].map((k, i) => c(k, 20 + i * 2.5));
  const foundT = c("found", 33), watchT = c("watch", 16);
  const lookT = [...fallT.map((x) => x - 1.0), foundT - 0.9];   // each look lights its cell just before the fall

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.1, aperture: 0.0004, bloom: 0.3 });
    back.set(t, {}); st.set(t);
    gc("$18", 1, { scale: 0.8, y: 110 });
    // the board behind the cells (a wooden price board)
    board.set({ x: CX + 0.05, y: Y0 + 2.75 * CS, z: Z - 0.12, w: 7.9 * CS, h: 7.6 * CS, d: 0.1, color: new THREE.Color(dark ? "#3E444A" : "#A3AAB1"), edge: dark ? "#2A2E32" : "#7C838A", fade: ramp(t, 0, 0.5) });
    const slowK = Math.min(N19, Math.max(0, Math.floor((t - scan0) / ((scan1 - scan0) / (N19 - 1))) + 1));
    const reset = ramp(t, watchT - 0.2, 0.6);
    const step = lookT.filter((x) => t >= x).length;      // how many looks of the walk have happened
    grid.set(t, {
      cell: (i, j) => {
        const k = order.findIndex(([a, b]) => a === i && b === j), pop = ramp(t, c("grid", 1) + 0.05 * k, 0.45, E.outBack);
        const e = { fade: clamp(pop * 1.5) };
        const is18 = i === D.answer[0] && j === D.answer[1];
        // slow way: checked cells go grey, the current one coral; on check 19 the 8 + 10 cell turns green
        if (t < watchT) {
          if (k < slowK - 1) e.color = dark ? "#4E4945" : "#B8B1AA";
          if (k === slowK - 1 && t >= scan0) { e.color = is18 ? P.found : P.coral; e.label = String(D.nums[i] + D.nums[j]); e.labelOp = 1; e.labelColor = "#fff"; }
          if (is18 && t >= scan1) { e.color = P.found; e.label = "18"; e.labelOp = 1; e.labelColor = "#fff"; }
          e.fade *= 1 - 0.0 * reset;
        } else {
          // the walk: the looked-at cell glows coral with its sum, then its whole row or column falls
          collapse.forEach((cl, q) => { if (cl.cells.some(([a, b]) => a === i && b === j)) e.fall = ramp(t, fallT[q], 1.1, E.in); });
          const s = D.steps[step - 1];
          if (s && s.l === i && s.r === j && step <= 6) { e.color = s.move === "found" ? P.found : P.coral; e.label = String(s.sum); e.labelOp = 1; e.labelColor = "#fff"; }
          if (is18 && t >= foundT) { e.color = P.found; e.label = "18"; e.labelOp = 1; e.labelColor = "#fff"; }
        }
        return e;
      },
      rowOp: (i) => (t < watchT ? 1 : 1 - ramp(t, fallT[collapse.findIndex((cl) => cl.kind === "row" && cl.drop === i)] ?? 1e9, 0.5) * 0.75),
      colOp: (j) => (t < watchT ? 1 : 1 - ramp(t, fallT[collapse.findIndex((cl) => cl.kind === "col" && cl.drop === j)] ?? 1e9, 0.5) * 0.75),
      refDist: 12,
    });
    // counters: the slow way's checks, then the walk's looks
    const walkK = Math.min(6, step);
    const rows = [["slow way", String(Math.max(0, slowK)), t >= scan1 ? P.error : P.ink]];
    if (t >= watchT) rows.push(["two pointers", String(walkK), walkK === 6 ? P.foundInk : P.coralInk]);
    if (t < c("hundred", 40) - 0.3) cnt(rows, win(t, scan0 - 0.3, 1e9, 0.3), { y: 330, vsize: 80 });
    else cnt([["100 prices: slow", "4,950", P.error], ["two pointers", "≤ 99", P.foundInk]], 1, { y: 330, vsize: 80 });
    // the cost, in plain words
    const oT = c("bigO", 46);
    big.set(`<div style="font-size:64px;font-weight:700">${mono("O(n²)", P.error, 72)} <span style="color:${P.ink3};font-size:52px;margin:0 18px">vs</span> ${mono("O(n)", P.foundInk, 72)}</div>`, 960, 940, win(t, oT, 1e9, 0.4), { edge: P.found, scale: 1 + 0.06 * bump(t, oT, 0.5) });
  }
  return { W, frame };
}
