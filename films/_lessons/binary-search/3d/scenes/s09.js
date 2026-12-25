// s09 "Three traps", each failing in error red, then fixed in found green (code/examples.json):
// 1 unsorted: the Find numbers shuffled; mid 4 holds 16, the left half (which holds 23) is dropped → not found. Sort first.
// 2 lo = mid in a boundary search (Boundary preset): lo 1, hi 2, mid 1 → lo stays 1 forever. lo = mid + 1 finishes at 2.
// 3 overflow: lo 1,500,000,000 + hi 2,000,000,000 passes 2,147,483,647; Java wraps to −794,967,296, mid −397,483,648.
//   lo + (hi − lo) / 2 = 1,750,000,000.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill, pin, text, bar, beam } from "./lib.js";
import { cinematic } from "./cine.js";
import { station, row, card2, mono, cap, moodOf, PY } from "./world.js";
import D from "./data.js";

const fmt = (n) => n.toLocaleString("en-US").replace("-", "−");

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }, { floorY: PY }), { fogNear: 30, fogFar: 120 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search");
  const st = station(W);
  const RZ = 2.6, R = row(W, { z: RZ, S: 1.05 }), N = 9;
  const here = pill(W, "23 was here", { size: 46, color: P.error });
  const top = card2(W), bottom = card2(W);
  // the overflow meter: a bar from a raised baseline, the int ceiling as a red beam
  const BASE = 1.0, U = 0.6 / 1e9; // 1 world unit per billion
  const meter = bar(W, { w: 1.4, d: 1.0 }), ceil = beam(W, P.error, { r: 0.04 }), base = beam(W, P.ink3, { r: 0.025 });
  const ceilL = pill(W, "biggest int 2,147,483,647", { size: 44, color: P.error });
  const sumL = pill(W, "", { font: "mono", size: 52, color: P.ink });
  const O = D.overflow, sorted = [...D.unsorted].sort((a, b) => a - b);
  const tA = c("a", 1), tSees = c("sees", 5), tDrop = c("drops", 7), tNF = c("nf", 10), tSort = c("sort", 12);
  const tB = c("b", 16), tWrite = c("bwrite", 19), tLands = c("lands", 22), tNever = c("never", 24), tFix = c("bfix", 26);
  const tC = c("c", 30), tPass = c("pass", 33), tWrap = c("wrap", 36), tSafe = c("safe", 39);
  const cam = camRig([
    { t: 0, pos: [0.4, 6.2, 16.0], look: [0.4, 0.3, RZ] },
    { t: tB - 0.4, pos: [-0.6, 5.8, 14.6], look: [-0.6, 0.3, RZ], d: 2.0 },
    { t: tC - 0.4, pos: [0.4, 3.0, 12.5], look: [0.4, 2.0, 0.8], d: 2.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.88);
    st.set(t, { board: { top: "", big: "" }, lantern: lan });
    const sec = t < tB - 0.3 ? 0 : t < tC - 0.3 ? 1 : 2;
    if (sec !== 0) here.style.opacity = 0;
    if (sec !== 2) { meter.set({ h: 0.01, fade: 0 }); ceil.set({ x0: 0, x1: 0, fade: 0 }); base.set({ x0: 0, x1: 0, fade: 0 }); ceilL.style.opacity = 0; sumL.style.opacity = 0; }
    if (sec === 0) {
      // trap 1: an unsorted list
      // sort first: every tile sinks into the platform, slides under it, and rises in its sorted place (nothing crosses)
      const down = (i) => ramp(t, tSort + i * 0.04, 0.4, E.in), up = (i) => ramp(t, tSort + 0.75 + sorted.indexOf(D.unsorted[i]) * 0.06, 0.45, E.out);
      const sk = ramp(t, tSort, 1.4, E.inOut), fixed = t >= tSort + 0.7;
      const xs = D.unsorted.map((v, i) => R.X(fixed ? sorted.indexOf(v) : i, N));
      R.set(t, { vals: D.unsorted, refDist: 15, nameOp: 1, idxOp: 1 - sk, fade: ramp(t, 0.1, 0.4) * (1 - ramp(t, tB - 0.6, 0.3)), xs,
        lift: (i) => -1.5 * (down(i) - up(i)), labelOp: (i) => 1 - clamp((down(i) - up(i)) * 2.5),
        state: (i) => (fixed ? (D.unsorted[i] === 23 ? "found" : "live") : i === 1 && t >= tDrop ? "bad" : i < 4 && t >= tDrop ? "gone" : i === 4 && t >= tSees ? "cmp" : "live"),
        lo: t >= tDrop ? 5 : 0, hi: 8, loX: lerp(R.X(0, N), R.X(5, N), ramp(t, tDrop, 0.5)), hiX: R.X(8, N), loOp: fixed ? 0 : 1, hiOp: fixed ? 0 : 1,
        mid: 4, midOp: win(t, tSees, tDrop + 0.6, 0.3) });
      pin(W, here, [R.X(1, N), 2.2, RZ], win(t, tDrop + 0.3, tSort - 0.2, 0.3), { refDist: 15 });
      top.set(`<div style="font-size:54px;font-weight:650">${mono("1", P.coral, 54)} an unsorted list · find ${mono("23", P.coralInk, 60)}</div>`, 960, 165, win(t, tA, tB - 0.4, 0.3), { edge: P.coral });
      bottom.set(t < tSort ? `<div style="font-size:56px;font-weight:700;color:${P.error}">✕ not found ${mono("(−1)", P.error, 56)}</div>` : `<div style="font-size:56px;font-weight:700;color:${P.foundInk}">✓ sort first</div>`,
        960, 885, win(t, tNF, tB - 0.4, 0.3), { edge: t < tSort ? P.error : P.found });
    } else if (sec === 1) {
      // trap 2: lo = mid never moves
      const fixed = t >= tFix, mv = ramp(t, tFix + 0.4, 0.6, E.inOut);
      const rounds = t < tLands ? 0 : fixed ? Math.floor((tFix - tLands) * 3) : Math.floor((t - tLands) * 3);
      R.set(t, { vals: D.bnums, refDist: 11, nameOp: 1, idxOp: 1, fade: ramp(t, tB - 0.2, 0.4) * (1 - ramp(t, tC - 0.6, 0.3)),
        state: (i) => (fixed && mv > 0.5 && i === 2 ? "found" : i === 0 || i >= 2 ? "gone" : !fixed && t >= tNever && i === 1 ? "bad" : "live"),
        lo: fixed && mv > 0.5 ? 2 : 1, hi: 2, loX: lerp(R.X(1, N), R.X(2, N), mv), hiX: R.X(2, N), loOp: 1, hiOp: 1,
        mid: 1, midOp: fixed ? 1 - mv : ramp(t, tLands, 0.3) });
      top.set(fixed ? `<div>${mono("lo = mid + 1", P.foundInk, 60)} <span style="font-size:52px;color:${P.foundInk};font-weight:700">✓</span></div>`
        : `<div>${mono("lo = mid", P.error, 60)} <span style="font-size:44px;color:${P.ink2}">(should be mid + 1)</span></div>`, 960, 165, win(t, tWrite, tC - 0.4, 0.3), { edge: fixed ? P.found : P.error });
      bottom.set(fixed ? `<div style="font-size:54px;font-weight:700;color:${P.foundInk}">lo meets hi at ${mono("2", P.foundInk, 60)}</div>` : `<div style="font-size:54px;font-weight:700;color:${P.error}">round ${mono(String(rounds + 1), P.error, 60)} · lo still ${mono("1", P.error, 60)}</div>`,
        960, 885, win(t, tLands, tC - 0.4, 0.3) * (fixed ? ramp(t, tFix + 0.9, 0.3) : 1), { edge: fixed ? P.found : P.error });
    } else {
      R.set(t, { vals: D.bnums, fade: 0 });
      // trap 3: lo + hi passes the biggest int and wraps negative (Java)
      const grow = ramp(t, tPass - 0.6, 1.4, E.inOut), wrapped = t >= tWrap, safe = t >= tSafe;
      const val = safe ? O.safe_mid : wrapped ? O.wrapped : (O.lo + O.hi) * grow;
      const h = Math.abs(val) * U, op = ramp(t, tC, 0.4);
      meter.set({ x: 0, z: 0.8, y: val >= 0 ? BASE : BASE - h, h: Math.max(0.01, h), fade: op, color: safe ? P.found : wrapped || val > O.max ? P.error : (theme === "dark" ? "#7A6E62" : "#E2D6BC") });
      ceil.set({ x0: -1.6, x1: 4.6, y: BASE + O.max * U, z: 0.8, fade: op });
      base.set({ x0: -1.4, x1: 1.4, y: BASE, z: 0.8, fade: op });
      pin(W, ceilL, [1.6, BASE + O.max * U + 0.35, 0.8], op, { refDist: 11, ax: 0 });
      text(sumL, safe ? "mid = " + fmt(O.safe_mid) : wrapped ? fmt(O.wrapped) : fmt(Math.round(val / 1e8) * 1e8));
      sumL.style.color = safe ? P.foundInk : wrapped || val > O.max ? P.error : P.ink;
      pin(W, sumL, [val >= 0 ? -1.0 : 1.0, val >= 0 ? BASE + h : BASE - h / 2, 0.8], op * ramp(t, tPass - 0.6, 0.3), { refDist: 11, ax: val >= 0 ? -100 : 0 });
      top.set(safe ? `<div>${mono("lo + (hi − lo) / 2", P.foundInk, 56)} <span style="font-size:50px;color:${P.foundInk}">✓</span></div>`
        : `<div>${mono("(lo + hi) / 2", P.error, 56)}</div><div style="font-size:42px;color:${P.ink2};margin-top:4px">lo ${mono(fmt(O.lo), P.teal, 44)} · hi ${mono(fmt(O.hi), P.indigo, 44)}</div>`, 960, 175, win(t, tC, 1e9, 0.3), { edge: safe ? P.found : P.error });
      bottom.set(`<div style="font-size:52px;font-weight:700;color:${P.error}">Java: mid = ${mono(fmt(O.java_mid), P.error, 56)}</div>`, 960, 885, win(t, tWrap + 0.4, tSafe - 0.2, 0.3), { edge: P.error });
    }
  }
  return { W, frame: frame_ };
}
