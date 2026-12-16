// s05 "Watch it run: find 23": the Stage's Find track (data/find/trace.json), frame by frame, each frame on its words.
// f0 init lo 0 hi 8 → f1 mid 4 → f2 16 < 23 → PREDICT (trace predict on frame 2, held 2.5 s) → f3 lo = 5 (9 → 4)
// → f4 mid 6 → f5 38 > 23 → f6 hi = 5 (4 → 1) → f7 mid 5 → f8 23 = 23 → f9 found at 5 in 3 looks (left to right: 6).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill, pin, text, tara as mkTara } from "./lib.js";
import { cinematic } from "./cine.js";
import { station, row, card2, mono, cap, varsHtml, ring, moodOf, PY } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }, { floorY: PY }), { fogNear: 30, fogFar: 120 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search");
  const st = station(W);
  const RZ = 2.6, R = row(W, { z: RZ, S: 1.05 }), N = D.nums.length;
  const tara = mkTara(W, { lantern: false });
  const vars = card2(W, { size: 40 }), top = card2(W), bottom = card2(W);
    // the trace frames, each on its cue
  const FT = ["f0", "f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9"].map((k, i) => c(k, 2 + i * 4));
  const tPause = c("pause", 20), tPauseEnd = c("pauseEnd", 24), tAns = c("ans", 27), tTara = c("tara", 60);
  const fIdx = (t) => FT.reduce((k, ft, i) => (t >= ft ? i : k), 0);
  const cam = camRig([
    { t: 0, pos: [1.2, 6.4, 16.2], look: [1.2, 0.2, RZ] },
    { t: FT[3] - 0.3, pos: [2.0, 6.0, 14.6], look: [2.0, 0.2, RZ], d: 2.0 },
    { t: FT[7] - 0.3, pos: [1.6, 5.6, 13.6], look: [1.4, 0.2, RZ], d: 2.0 },
    { t: tTara - 0.5, pos: [-0.4, 6.0, 15.6], look: [-0.4, 0.4, RZ], d: 2.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.45, { aperture: 0.0012 });
    st.set(t, { board: { top: "FIND 23", big: "" }, lantern: lan });
    const f = fIdx(t), F = D.frames[f], prev = D.frames[Math.max(0, f - 1)], mv = ramp(t, FT[f], 0.6, E.inOut);
    const marks = Object.fromEntries(F.marks.map((m) => [m.index, m.role]));
    const state = (i) => ({ discarded: "gone", compare: "cmp", found: "found" }[marks[i]] ?? "live");
    const lo = lerp(R.X(prev.lo, N), R.X(F.lo, N), mv), hi = lerp(R.X(prev.hi, N), R.X(F.hi, N), mv);
    const showMid = F.mid != null && f >= 1 && F.at !== "go-right" && F.at !== "go-left" && f < 9;
    const w = F.window, pw = prev.window ?? w;
    R.set(t, {
      vals: D.nums, refDist: 15, nameOp: 1, idxOp: 1, state,
      lift: (i) => (i === F.mid && showMid ? 0.25 * ramp(t, FT[f], 0.4, E.outBack) : 0) + (f === 9 && i === D.found ? 0.35 * ramp(t, FT[9], 0.5, E.outBack) : 0),
      lo: F.lo, hi: F.hi, loX: lo, hiX: hi, loOp: f < 9 ? 1 : 1 - ramp(t, FT[9], 0.4), hiOp: f < 9 ? 1 : 1 - ramp(t, FT[9], 0.4),
      mid: F.mid, midOp: showMid ? ramp(t, FT[f], 0.4, E.outBack) : 0,
      win: [w.start, w.end], winX0: lerp(R.X(pw.start, N), R.X(w.start, N), mv), winX1: lerp(R.X(pw.end, N), R.X(w.end, N), mv), winOp: f < 9 ? 1 : 0,
    });
    tara.set({ x: R.X(0, N) - 1.0, z: RZ + 1.9, scale: 1.4, fade: 1, glow: 0.3, refDist: 10, nameOp: win(t, tTara - 0.3, 1e9, 0.3), hop: 0.08 * Math.abs(Math.sin(t * 7)) * win(t, tTara, DUR, 0.2) });
    // variables (right column), from the trace
    vars.set(varsHtml(P, { lo: F.lo, hi: F.hi, mid: f >= 1 && F.at !== "init" ? F.mid : null }, F.gauge), 1745, 420, ramp(t, FT[0], 0.4), { pad: "16px 30px", edge: f === 9 ? P.found : P.rule });
    // top: the target, then the predict pause, then the result
    const answered = t >= tAns;
    if (t >= tPause && t < c("f3", 32) - 0.2) {
      const opts = D.predict.options.map((o) => { const right = o === D.predict.answer; return `<span style="display:inline-block;margin:0 12px;padding:8px 26px;border-radius:14px;font-size:50px;font-weight:700;background:${answered && right ? P.found : P.sunken};color:${answered && right ? "#fff" : P.ink};opacity:${answered && !right ? 0.3 : 1}">${o}</span>`; }).join("");
      const hold = clamp((t - tPauseEnd) / Math.max(0.5, tAns - tPauseEnd));
      top.set(`<div style="font-size:52px;font-weight:700">${answered ? "" : ring(P, hold) + "Pause. "}Where can ${mono("23", P.coralInk, 60)} be?</div><div style="margin-top:14px">${opts}</div>`, 960, 200, 1, { edge: answered ? P.found : P.coral, pad: "18px 36px" });
    } else if (f === 9) top.set(`<div style="font-size:56px;font-weight:700;color:${P.foundInk}">Found at index ${mono("5", P.foundInk, 64)} · ${mono("3", P.foundInk, 64)} looks</div>`, 960, 165, ramp(t, FT[9], 0.3), { edge: P.found });
    else top.set(`<div style="font-size:54px;font-weight:650">target ${mono("23", P.coralInk, 64)}</div>`, 960, 165, win(t, 0.3, 1e9, 0.3), { edge: P.coral });
    // bottom: the one line of code this frame runs (the trace's anchors)
    const code = { mid: `mid = lo + (hi − lo) / 2 = ${F.mid}`, check: `nums[${F.mid}] = ${F.note?.replace("<", "&lt;").replace(">", "&gt;")}`, "go-right": "lo = mid + 1 = 5", "go-left": "hi = mid − 1 = 5" }[F.at];
    const linear = f === 9 && t >= tTara;
    bottom.set(linear ? `<div style="font-size:52px;font-weight:650">halving ${mono("3", P.foundInk, 64)} looks &nbsp;·&nbsp; left to right ${mono(String(D.linear_looks), P.ink, 64)}</div>`
      : `<div>${mono(code ?? "", P.ink, 56, 650)}</div>`, 960, 885, linear ? ramp(t, tTara, 0.4) : code ? ramp(t, FT[f], 0.3) * (1 - ramp(t, (FT[f + 1] ?? 1e9) - 0.25, 0.2)) : 0, { edge: linear ? P.found : F.at === "check" ? (f === 8 ? P.found : P.coral) : P.amber });
  }
  return { W, frame: frame_ };
}
