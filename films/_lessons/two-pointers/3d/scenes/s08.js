// s08 "Three traps" (code/examples.json traps, each shown failing in error red, then fixed in found green):
// 1. moving both pointers: 1+15=16, 2+10=12, 4+8=12, they meet on 6; 8 + 10 is never checked. Fix: move only one.
// 2. an unsorted shelf [10,1,4,8,2,6,15]: 10+15=25 -> right; 10+6=16 -> left drops the 10; the pair is missed.
// 3. one gift twice: target 30 with left <= right pairs 15 with itself. Fix: keep left < right.
import { E, ramp, win, lerp, clamp, bump, camRig, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, stall, numRow, marker, X, CH, hudCard, mono, giftCard, SIDE } from "./market.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, dark } = setup(ctx);
  const st = stall(W), row = numRow(W, D.nums);
  const L = marker(W, "left", P.teal), R = marker(W, "right", P.indigo);
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const head = hudCard(W), sumC = hudCard(W), gc = giftCard(W);
  const grey = dark ? "#3A3633" : "#8F8984";
  const sh = D.unsorted.nums, posIn = (v) => sh.indexOf(v);   // where each sorted value sits on the shuffled shelf
  // the walks, as keyframes {t, l, r, sum}
  const B = D.both.steps, U = D.unsorted.steps;
  const tb = [c("b1", 3), c("b2", 5), c("b3", 7)], tMeet = c("meet", 9), tNever = c("never", 10), tFix1 = c("fix1", 12);
  const tUn = c("unsorted", 15), tu = [c("u0", 19), c("u1", 21)], tMiss = c("missed", 22), tFix2 = c("fix2", 24);
  const tSame = c("same", 27), tStrict = c("strict", 29), tThirty = c("thirty", 31);
  const cam = camRig([
    { t: 0, pos: [1.0, 3.0, 11.8], look: [1.0, 1.3, 0] },
    { t: tb[0] - 0.3, pos: [0, 3.2, 12.2], look: [0, 1.4, 0], d: 1.8 },
    { t: tUn - 0.3, pos: [0, 3.4, 12.6], look: [0, 1.4, 0], d: 1.6 },
    { t: tSame - 0.3, pos: [2.2, 3.0, 10.6], look: [2.0, 1.4, 0], d: 1.8 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.1, aperture: 0.0005, bloom: 0.3 });
    back.set(t, {}); st.set(t);
    const phase = t < tUn - 0.4 ? 1 : t < tSame - 0.4 ? 2 : 3;
    // ---- pointer positions per phase
    let lI = 0, rI = 6, lk = 0, rk = 6;
    if (phase === 1) {
      lk = lerp(lerp(lerp(0, 1, ramp(t, tb[1] - 0.6, 0.6)), 2, ramp(t, tb[2] - 0.6, 0.6)), 3, ramp(t, tMeet - 0.5, 0.6));
      rk = lerp(lerp(lerp(6, 5, ramp(t, tb[1] - 0.6, 0.6)), 4, ramp(t, tb[2] - 0.6, 0.6)), 3, ramp(t, tMeet - 0.5, 0.6));
    } else if (phase === 2) {
      rk = lerp(6, 5, ramp(t, tu[1] - 0.6, 0.6));
      lk = lerp(0, 1, ramp(t, tMiss - 0.5, 0.6));
    } else {
      lk = lerp(0, 6, ramp(t, tThirty, 1.6, E.inOut));
    }
    // ---- shuffle: tiles slide into the unsorted order and back
    const mix = ramp(t, tUn, 0.9, E.inOut) * (1 - ramp(t, tSame - 0.4, 0.7, E.inOut));
    const xOf = (i) => lerp(X(i), X(posIn(D.nums[i])), mix);
    const lx = (phase === 2 ? X(lk) : X(lk)), rx = X(rk);
    row.set({
      idxOp: 1 - 0.6 * mix,
      each: (i) => {
        const e = { x: xOf(i) };
        const v = D.nums[i];
        if (phase === 1) {
          const visited = B.some((s) => s.l === i || s.r === i);
          if (t >= tNever && (v === 8 || v === 10)) Object.assign(e, { tint: P.error, tintK: 0.55, color: "#fff", lift: 0.2 * ramp(t, tNever, 0.4, E.outBack) });
          if (t >= tFix1 && (v === 8 || v === 10)) Object.assign(e, { tint: P.found, tintK: 0.7 });
          else if (t >= tMeet && visited && v !== 8 && v !== 10) Object.assign(e, { tint: grey, tintK: 0.4, color: P.ink3 });
        } else if (phase === 2) {
          if (t >= tu[1] + 0.3 && v === 15) Object.assign(e, { tint: grey, tintK: 0.5, color: P.ink3, z: -0.4 });
          if (t >= tMiss && v === 10) Object.assign(e, { tint: P.error, tintK: 0.6, color: "#fff", z: -0.4 * ramp(t, tMiss, 0.5) });
        } else if (t >= tThirty + 1.7 && v === 15) Object.assign(e, { tint: P.error, tintK: 0.6, color: "#fff" });
        return e;
      },
    });
    const meetErr = phase === 1 && t >= tMeet;
    const same = phase === 3 && lk > 5.5 ? 0.32 : 0;
    L.set({ x: lx - same, y: CH + 1.12 + (same ? 0.5 : 0), fade: 1, t });
    R.set({ x: rx + same, y: CH + 1.12, fade: 1, t });
    const hop = (x0) => 0.2 * bump(t, x0, 0.5);
    tara.set({ x: lx - SIDE, z: 1.35, scale: 1.45, fade: 1, refDist: 9, nameOp: 1 });
    arjun.set({ x: rx + SIDE, z: 1.35, scale: 1.45, face: -1, fade: 1, refDist: 9, nameOp: 1, hop: hop(c("arjun", 0.6)) + (meetErr ? 0 : 0) });
    gc(phase === 3 && t >= tThirty ? "$30" : "$18", 1, { caption: "target", vsize: 76, y: 120, scale: 1 + 0.08 * bump(t, tThirty, 0.5) });
    // ---- the trap header and the sum / fix line
    const heads = [["1 of 3", "moving both pointers"], ["2 of 3", "an unsorted shelf"], ["3 of 3", "one gift, used twice"]];
    const fixed = (phase === 1 && t >= tFix1) || (phase === 2 && t >= tFix2) || (phase === 3 && t >= tStrict && t < tThirty + 1.7);
    const [n, h] = heads[phase - 1];
    head.set(`<div style="font-size:30px;font-weight:650;letter-spacing:0.12em;text-transform:uppercase;color:${P.ink3}">trap ${n}</div><div style="font-size:56px;font-weight:700;color:${fixed ? P.foundInk : P.error}">${fixed ? "✓" : "✗"} ${h}</div>`,
      960, 180, win(t, phase === 1 ? c("arjun", 0.5) : phase === 2 ? tUn : tSame, phase === 1 ? tUn - 0.4 : phase === 2 ? tSame - 0.4 : 1e9, 0.3), { edge: fixed ? P.found : P.error, scale: 1 + 0.05 * bump(t, phase === 1 ? tFix1 : phase === 2 ? tFix2 : tStrict, 0.5) });
    let line = "", edge = P.rule, show = 0;
    if (phase === 1) {
      const k = tb.filter((x) => t >= x).length;
      if (k > 0 && t < tFix1) { const s = B[k - 1]; line = `${mono(D.nums[s.l], P.teal, 70)} + ${mono(D.nums[s.r], P.indigo, 70)} = ${mono(s.sum, P.coralInk, 70)}${t >= tMeet ? `<span style="color:${P.error};font-size:50px;margin-left:20px">they met. 8 + 10 never checked</span>` : `<span style="font-size:50px;color:${P.ink2};margin-left:20px">both move</span>`}`; edge = t >= tMeet ? P.error : P.rule; show = 1; }
      if (t >= tFix1) { line = `<span style="color:${P.foundInk}">move only the pointer that can't help</span>`; edge = P.found; show = 1; }
    } else if (phase === 2) {
      const k = tu.filter((x) => t >= x).length;
      if (k > 0 && t < tFix2) { const s = U[k - 1]; line = `${mono(sh[s.l], P.teal, 70)} + ${mono(sh[s.r], P.indigo, 70)} = ${mono(s.sum, P.coralInk, 70)}${t >= tMiss ? `<span style="color:${P.error};font-size:50px;margin-left:20px">the 10 is dropped. missed!</span>` : ""}`; edge = t >= tMiss ? P.error : P.rule; show = 1; }
      if (t >= tFix2) { line = `<span style="color:${P.foundInk}">sort first, or use a hash map</span>`; edge = P.found; show = 1; }
    } else {
      if (t >= tStrict) { line = `<span style="color:${P.foundInk}">keep ${mono("left &lt; right", P.foundInk, 60)}</span>`; edge = P.found; show = 1; }
      if (t >= tThirty + 1.7) { line = `<span style="font-size:44px;color:${P.ink2};margin-right:16px">if left ≤ right:</span>${mono("15", P.teal, 70)} + ${mono("15", P.indigo, 70)} = ${mono("30", P.error, 70)}<span style="color:${P.error};font-size:50px;margin-left:20px">✗</span>`; edge = P.error; show = 1; }
    }
    sumC.set(`<div style="font-size:64px;font-weight:700;color:${P.ink3}">${line}</div>`, 960, 900, show, { edge });
  }
  return { W, frame };
}
