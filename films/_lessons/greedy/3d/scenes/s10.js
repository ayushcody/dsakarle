// s10 "Three traps" (code: traps). 1) The wrong sort key: shortest first books 3–5, which blocks 1–4 and 4–8 (1 meeting);
// earliest end keeps 1–4 and 4–8 (2). 2) Greedy without a proof: coins 1, 3, 4 for 6: biggest first 4 + 1 + 1 = 3 coins,
// but 3 + 3 = 2: use dynamic programming. 3) The edge: "start > last end" drops the touching 2–3 and removes 2; the
// right test "start ≥ last end" removes 1 (the Stage preset).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tile, card } from "./lib.js";
import { cinematic } from "./cine.js";
import { fort, lane, stone, dust, dropY, coin, card2, mono, cap, moodOf, COL } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 170 });
  const P = W.P, C = COL(W), cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Greedy");
  const ft = fort(W, { z: -12, torches: [-26, -18, -6.2, 6.2, 18, 26] });
  const TA = D.traps.shortest, TB = D.traps.coins, TC = D.traps.touch;
  const AX = -15, BX = 0, CX = 15;
  // trap 1
  const L = lane(W, { h0: 1, h1: 8, HW: 1.2, cx: AX, z: 0 });
  const A = TA.reqs, isG = (iv) => TA.greedy.some((g) => g[0] === iv[0]), isR = (iv) => TA.right.some((g) => g[0] === iv[0] && g[1] === iv[1]);
  const sa = A.map(() => stone(W)), da = A.map(() => dust(W));
  // trap 2
  const gCoins = TB.greedy.map((v) => coin(W, v)), bCoins = TB.best.map((v) => coin(W, v)), setCoins = TB.coins.map((v) => coin(W, v));
  const trays = [card(W, { color: theme === "dark" ? "#5E4A3A" : "#8C6C50" }), card(W, { color: theme === "dark" ? "#5E4A3A" : "#8C6C50" })];
  // trap 3
  const cells = D.run.cells, strictKept = new Set(TC.strict_kept);
  const tl = cells.map((s) => tile(W, s, { w: 2.0, h: 1.1, d: 0.5, size: 72 }));
  const top = card2(W), res = card2(W);
  const tA = c("a", 1), tShort = c("short", 4), tBlock = c("block", 9), tEarly = c("early", 11.5);
  const tB = c("b", 14), tMake = c("make", 17), tG = [c("g0", 20), c("g1", 20.6), c("g2", 21.2)], tThreeC = c("threec", 22), tBest = c("best", 23.5), tOnly = c("only", 25), tDP = c("dp", 28);
  const tC = c("c", 30), tStrict = c("strict", 32), tTouch = c("touch", 35), tTwo = c("two", 37), tOne = c("one", 38.5);
  const rowY = (r) => L.top + 1.0 + r * 0.75;
  const cam = camRig([
    { t: 0, pos: [AX, 3.4, 12.6], look: [AX, 1.8, 0] },
    { cut: true, t: tB - 0.5, pos: [BX, 3.8, 10.8], look: [BX, 0.8, -0.4]},
    { cut: true, t: tC - 0.5, pos: [CX, 4.4, 11.0], look: [CX, 0.6, 0.6]},
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lamp = moodOf(W, 0.68);
    ft.set(t, { lamp });
    // 1) shortest first, then earliest end
    const fix = t >= tEarly;
    let le = null;
    A.forEach((iv, i) => {
      const g = isG(iv), r = isR(iv);
      let y = rowY(i) + (1 - ramp(t, 0.1 + 0.12 * i, 0.5, E.outBack)) * 1.2, z = -0.15, role = "wait";
      if (!fix) {
        if (g && t >= tShort) { role = "amber"; y = dropY(t, tShort + 0.4, rowY(i), L.top); z = 0; }
        if (r && t >= tBlock) role = "drop";
      } else {
        if (g) { const q = ramp(t, tEarly, 0.7, E.inOut); role = q > 0.9 ? "gone" : "amber"; y = lerp(L.top, rowY(i) + 0.4, q); z = lerp(0, -1.0, q); }
        if (r) { const k = TA.right.findIndex((q) => q[0] === iv[0]); role = "keep"; y = dropY(t, tEarly + 0.6 + 0.35 * k, rowY(i), L.top); z = 0; }
      }
      sa[i].set({ L, s: iv[0], e: iv[1], y, z, role, refDist: 12 });
      da[i].set({ x: (L.X(iv[0]) + L.X(iv[1])) / 2, y: L.top, k: r ? (t - tEarly - 0.6 - 0.35 * TA.right.findIndex((q) => q[0] === iv[0]) - 0.45) / 0.8 : 0, r: 1.6, sx: 1.3 });
    });
    L.set(t, { open: null, refDist: 12, fade: 1 });
    // 2) coins
    trays[0].set({ x: BX - 2.4, y: 0.06, z: 0.2, w: 3.6, h: 0.12, d: 2.0, fade: ramp(t, tB - 0.6, 0.4) });
    trays[1].set({ x: BX + 2.4, y: 0.06, z: 0.2, w: 3.6, h: 0.12, d: 2.0, fade: ramp(t, tB - 0.6, 0.4) });
    gCoins.forEach((k, i) => { const on = t >= tG[i]; k.set({ x: BX - 3.4 + i * 1.0, y: on ? dropY(t, tG[i], 3.0, 0.8, 0.35) : -5, z: 0.2, rx: 1.3, fade: on ? 1 : 0, refDist: 10 }); });
    bCoins.forEach((k, i) => { const t0 = tBest + 0.25 * i, on = t >= t0; k.set({ x: BX + 1.9 + i * 1.0, y: on ? dropY(t, t0, 3.0, 0.8, 0.35) : -5, z: 0.2, rx: 1.3, fade: on ? 1 : 0, refDist: 10 }); });
    setCoins.forEach((k, i) => { const t0 = tMake + 0.5 + 0.3 * i, on = t >= t0; const off = ramp(t, tG[0] - 0.3, 0.4); k.set({ x: BX - 1.4 + i * 1.4, y: on ? dropY(t, t0, 3.0, 0.75, 0.35) + 2.5 * off : -5, z: -1.8, rx: 1.3, fade: on ? 1 - off : 0, refDist: 10 }); });
    // 3) the edge test on the Stage preset
    const strict = t >= tStrict && t < tOne;
    cells.forEach((s, i) => {
      const kept = t >= tOne ? i !== 2 : strict ? strictKept.has(s) : null;
      const mk = kept === null ? null : kept ? "found" : "drop";
      const bad = mk === "drop" && strict && i === 1; // the touching one the strict test loses
      tl[i].set({ x: CX + (i - 1.5) * 2.3, y: 0, z: 0.6, fade: ramp(t, tC - 0.7 + 0.08 * i, 0.4), tint: mk === "found" ? P.found : mk === "drop" ? (bad ? P.error : (theme === "dark" ? "#5A544E" : "#9C958E")) : (theme === "dark" ? "#E9DFC9" : "#F1E8D4"), tintK: 1, color: mk === "found" || bad ? "#FFFFFF" : "#1C1917", refDist: 11, lift: bad ? 0.2 : 0 });
    });
    // HUD
    if (t < tB - 0.4) {
      top.set(`<div style="font-size:52px;font-weight:650">trap 1 · sort by ${mono(fix ? "earliest end ✓" : "shortest ✕", fix ? P.foundInk : P.error, 56)}</div>`, 960, 985, win(t, 0.2, tB - 0.5, 0.3), { edge: fix ? P.found : P.error });
      res.set(`<div style="font-size:54px;font-weight:700;color:${fix ? P.foundInk : P.error}">${mono(fix ? String(TA.right.length) : String(TA.greedy.length), fix ? P.foundInk : P.error, 64)} ${(fix ? TA.right.length : TA.greedy.length) === 1 ? "meeting" : "meetings"}</div>`, 960, 905, win(t, tBlock, tB - 0.5, 0.3), { edge: fix ? P.found : P.error });
    } else if (t < tC - 0.4) {
      top.set(`<div style="font-size:52px;font-weight:650">trap 2 · make ${mono(String(TB.amount), P.ink, 58)} from ${mono(TB.coins.join(", "), P.amberInk, 58)}</div>`, 960, 160, win(t, tMake, tC - 0.5, 0.3), { edge: P.amber });
      const g = TB.greedy.join(" + "), b = TB.best.join(" + ");
      const dp = t >= tDP;
      res.set(dp ? `<div style="font-size:54px;font-weight:700">one counterexample → ${mono("dynamic programming", P.coralInk, 54)}</div>`
        : `<div style="font-size:52px;font-weight:700"><span style="color:${P.error};opacity:${ramp(t, tThreeC, 0.3)}">${mono(g, P.error, 56)} = ${TB.greedy.length} coins</span><span style="display:inline-block;width:40px"></span><span style="color:${P.foundInk};opacity:${ramp(t, tOnly, 0.3)}">${mono(b, P.foundInk, 56)} = ${TB.best.length}</span></div>`,
        960, 905, win(t, tThreeC, tC - 0.5, 0.3), { edge: dp ? P.coral : P.rule });
    } else {
      const right = t >= tOne;
      top.set(`<div style="font-size:52px;font-weight:650">trap 3 · ${mono(right ? "start ≥ last end ✓" : "start > last end ✕", right ? P.foundInk : P.error, 54)}</div>`, 960, 160, win(t, tStrict - 0.2, 1e9, 0.3), { edge: right ? P.found : P.error });
      res.set(`<div style="font-size:54px;font-weight:700;color:${right ? P.foundInk : P.error}">remove ${mono(String(right ? TC.right_removed : TC.strict_removed), right ? P.foundInk : P.error, 64)}</div>`, 960, 905, win(t, tTwo, 1e9, 0.3), { edge: right ? P.found : P.error });
    }
  }
  return { W, frame: frame_ };
}
