// s04 "Name it" (SIGNATURE): the lesson's own picture (content/topics/searching.json shape): linear search scans a
// sorted row 0 1 2 4 5 6 7; the row lifts into a ring that turns in the air; a coral cut between 2 and 4; the ring
// unrolls into 4 5 6 7 0 1 2 (rotated sorted array), the old seam 7→0 glowing coral (the drop / pivot). Then lo, hi,
// mid and the amber "this half is in order" frame over 4..7, and the search space.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, pill, text, bar, tara as mkTara } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { arrRow, chip, mono } from "./home.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 28, fogFar: 130 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Searching");
  const bd = backdrop(W, { clouds: 5, z: -9 });
  const N = D.shape.length, slot = (i) => (i + D.cut) % N;          // ring slot of shape cell i (slot 0 = smallest)
  const row = arrRow(W, D.shape);
  const seam = bar(W, { w: 0.12, d: 0.7, color: P.coral });
  const blade = bar(W, { w: 0.16, d: 0.16, color: P.coral });
  const tara = mkTara(W, { lantern: false });
  const term = tag(W, "", { size: 40 });
  const dropL = pill(W, "the drop: where it wraps", { size: 46, color: P.coralInk, style: `border:3px solid ${P.coral}` });
  const midL = pill(W, "check the middle", { size: 46, color: P.coralInk });
  const halfL = pill(W, "this half is in order", { size: 46, color: P.amberInk, style: `border:3px solid ${P.amber}` });
  const RC = [0, 2.35, 0], R = 2.25, STEP = (Math.PI * 2) / N, SPIN_CUT = Math.PI - 2.5 * STEP;

  const tLin = c("linear", 1), tAny = c("anything", 3), tSort = c("sorted", 5), tTw = c("twist", 7), tRing = c("ring", 8), tCut = c("cut", 10), tFlat = c("flat", 12),
    tFour = c("four", 13), tRot = c("rotated", 17), tDrop = c("drops", 20), tPiv = c("pivot", 24), tLo = c("lo", 26), tHi = c("hi", 27), tMid = c("mid", 28), tSide = c("side", 30), tHalf = c("half", 32), tHere = c("here", 34), tSpace = c("space", 37);
  const spin = (t) => SPIN_CUT - 0.45 * Math.max(0, tCut - t);
  // positions: a sorted row (slot order), the ring, and the final rotated row
  const sortedX = (i) => (slot(i) - (N - 1) / 2) * row.gap;
  const ringPos = (i, t) => { const a = spin(t) + slot(i) * STEP; return [RC[0] + R * Math.sin(a), RC[1] + R * Math.cos(a) - 0.5, RC[2]]; };
  const placeAt = (t) => (i) => { const k = ramp(t, tRing - 0.2 + 0.08 * slot(i), 1.1, E.inOut), rp = ringPos(i, t); return [lerp(sortedX(i), rp[0], k), lerp(0, rp[1], k), lerp(0, rp[2], k)]; };
  // unroll: each tile leaves the ring in turn, outward from the cut
  const order = D.shape.map((_, i) => Math.min(i, N - 1 - i));
  const unroll = (t) => D.shape.map((_, i) => ramp(t, tFlat - 0.3 + 0.12 * (3 - order[i]), 1.2, E.outBack));

  const cam = camRig([
    { t: 0, pos: [0, 3.6, 12.5], look: [0, 0.8, 0] },
    { t: tRing - 0.3, pos: [0, 3.0, 14.2], look: [0, 2.3, 0], d: 1.8 },
    { t: tCut - 0.4, pos: [0.0, 2.7, 14.6], look: [0, 2.2, 0], d: 1.2 },
    { t: tFlat + 0.3, pos: [0, 3.8, 12.2], look: [0, 0.8, 0.6], d: 1.8 },
    { t: tDrop - 0.3, pos: [-1.2, 3.3, 11.4], look: [-1.0, 0.8, 0.8], d: 1.6 },
    { t: tLo - 0.4, pos: [0, 4.2, 12.6], look: [0, 0.7, 0.9], d: 1.8 },
    { t: tHalf - 0.3, pos: [-2.0, 3.6, 10.6], look: [-2.0, 0.8, 0.6], d: 1.8 },
    { t: tSpace - 0.3, pos: [0, 4.4, 12.8], look: [0, 0.7, 0.9], d: 1.8 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.12, aperture: 0.0006, bloom: 0.42 + 0.5 * win(t, tCut - 0.05, tCut + 0.5, 0.15) });
    bd.set(t, { cloudFade: 0.8 });
    // linear search: a coral look walks along the sorted row, one tile at a time
    const scanStep = t > tLin && t < tSort ? Math.floor((t - tLin) / 0.55) % N : -1;
    const roles = D.shape.map((_, i) => (slot(i) === scanStep ? "focus" : null));
    const flat = t >= tFlat - 0.4;
    if (t >= tHalf) for (let i = D.lo; i <= D.mid; i++) roles[i] = i === D.mid ? "focus" : null;
    if (t >= tMid && t < tHalf) roles[D.mid] = "focus";
    const uk = flat ? unroll(t) : D.shape.map(() => 0);
    row.set(t, { place: placeAt(t), ring: uk, roles, rise: ramp(t, 0, 0.6, E.outBack), refDist: 11,
      lo: t >= tLo ? D.lo : null, hi: t >= tHi ? D.hi : null, mid: t >= tMid ? D.mid : null, idxOp: ramp(t, tFour, 0.6),
      sorted: t >= tHalf ? [D.lo, D.mid] : null, sortedK: ramp(t, tHalf, 0.5) });

    // the seam between 7 and 0 (shape cells pivot-1 and pivot) glows coral: on the ring and in the row
    const pa = D.pivot - 1, pb = D.pivot;
    const posOf = (i) => { const p = placeAt(t)(i), k = uk[i]; return [lerp(p[0], row.cellX(i), k), lerp(p[1], 0, k), 0]; };
    const A = posOf(pa), B = posOf(pb);
    const seamK = win(t, tRing + 1.4, 1e9, 0.4) * (t < tFlat ? 0.6 : 1) * (1 + 0.6 * win(t, tDrop, tPiv + 2, 0.3));
    seam.set({ x: (A[0] + B[0]) / 2, y: (A[1] + B[1]) / 2 - 0.05, z: 0, h: 1.12, fade: clamp(seamK), color: P.coral });
    // the cut: a coral blade flashes down through the gap between 2 and 4 at the bottom of the ring
    const bk = win(t, tCut - 0.15, tCut + 0.45, 0.12);
    blade.set({ x: RC[0], y: RC[1] - R - 1.6 + 1.6 * ramp(t, tCut - 0.15, 0.35, E.out), z: 0.55, h: 2.2, fade: bk, color: P.coral });
    pin(W, dropL, [(A[0] + B[0]) / 2, 2.25, 0.2], win(t, tDrop - 0.2, tLo - 0.2, 0.3), { refDist: 11 });
    pin(W, midL, [row.cellX(D.mid), 2.0, 0.2], win(t, tMid, tHalf - 0.2, 0.3), { refDist: 11 });
    pin(W, halfL, [(row.cellX(D.lo) + row.cellX(D.mid)) / 2, 2.05, 0.2], win(t, tHalf + 0.2, tSpace - 0.2, 0.3), { refDist: 11 });

    // Tara at the left end, for her line
    tara.set({ x: row.cellX(0) - 1.0, z: 2.5, face: 1, fade: win(t, tFlat + 0.5, 1e9, 0.4), refDist: 8, nameOp: win(t, tDrop - 0.6, tPiv, 0.3) });

    // the docked term (bottom): the lesson page's words
    const SEG = [
      [tLin, tSort, `linear search <span style="color:${P.ink3}">· one at a time</span>`],
      [tSort, tRing - 0.2, `halving needs a <span style="color:${P.amberInk}">sorted</span> list`],
      [tRot, tDrop - 0.1, `rotated sorted array`],
      [tPiv, tLo - 0.1, `<span style="color:${P.coralInk}">pivot</span> <span style="color:${P.ink3}">· where it drops</span>`],
      [tSide, tHalf - 0.1, `one half is always in order`],
      [tSpace, 1e9, `search space <span style="color:${P.ink3}">· cells still in play</span>`],
    ];
    let op = 0;
    for (const [a, b, html] of SEG) { const k = win(t, a, b, 0.25); if (k > 0) { text(term, chip(P, html, { size: 52 })); op = k; } }
    hud(term, 960, 900, op, { ax: -50, ay: 0 });
  }
  return { W, frame: frame_ };
}
