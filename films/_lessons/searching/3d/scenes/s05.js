// s05 "Watch it run": the Stage's search track, all 14 frames of data/search/trace.json on 6 7 8 1 2 3 4 5, target 2.
// Tara holds the target. Each round the sorted half lights amber (the signature carried on), ruled-out cells sink grey,
// the candidates-left card counts 8, 4, 1. Predict pause on frame 2 (which half is sorted), held through the gap.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, text, stepped, tara as mkTara } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { arrRow, frameState, statCard, chip, mono } from "./home.js";
import TR from "./traces.js";

const TRK = TR.search, F = TRK.frames, NUMS = TRK.preset.value.nums, TGT = TRK.preset.value.target;
const PRED = TRK.predicts.find((p) => p.frame === 2);
/** A short status line for each frame, built from the frame's own vars (never typed by hand). */
function status(f, P) {
  const v = f.vars, a = NUMS, ann = f.scene.annotations?.[0]?.text;
  const m = (s) => mono(s);
  switch (f.at) {
    case "init": return `${m(`lo = ${v.lo}`)}  ·  ${m(`hi = ${v.hi}`)}`;
    case "mid": return `${m(`mid = ${v.mid}`)} holds ${m(a[v.mid])}`;
    case "check": return ann.includes("=") && !ann.includes("≠") ? `<span style="color:${P.foundInk}">${m(ann)} found</span>` : `${m(ann)}  not the target`;
    case "which": { const left = a[v.lo] <= a[v.mid]; return `${m(`nums[lo] ${left ? "≤" : ">"} nums[mid]`)} → <span style="color:${P.amberInk}">${left ? "left" : "right"} half in order</span>`; }
    case "inside": return `<span style="color:${P.amberInk}">${m(ann)}</span> → keep it`;
    case "go-right": return `keep the right half: ${m(`lo = ${v.lo}`)}`;
    case "go-left": return `keep the left half: ${m(`hi = ${v.hi}`)}`;
    case "done": return `<span style="color:${P.foundInk}">found at index ${m(TRK.result)}</span>`;
  }
  return "";
}

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 28, fogFar: 130 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Searching");
  const bd = backdrop(W, { clouds: 5, z: -9 });
  const row = arrRow(W, NUMS);
  const tara = mkTara(W, { lantern: false });
  const st = tag(W, "", { size: 40 }), side = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });

  // frame i starts at FT[i] (keyed to the narration)
  const FT = [c("list", 0.5), c("mid", 6), c("not", 9), c("right", 22), c("fits", 27), c("lo4", 30),
    c("mid5", 34), c("not2", 36), c("lo2", 37.5), c("fits2", 40), c("hi4", 42), c("meet", 45), c("holds", 47), c("found", 48.5)];
  const pz = c("pause", 19), ans = FT[3];
  const right = (i) => row.cellX(i);
  const cam = camRig([
    { t: 0, pos: [0, 5.0, 15.0], look: [0, 0.7, 0.9] },
    { t: FT[1] - 0.3, pos: [0, 4.5, 14.0], look: [0, 0.7, 0.9], d: 1.8 },
    { t: FT[5] - 0.2, pos: [0, 5.0, 15.0], look: [0, 0.7, 0.9], d: 1.6 },
    { t: FT[6] - 0.3, pos: [right(5.5) - 0.5, 3.5, 10.4], look: [right(5.5) - 0.5, 0.7, 0.9], d: 1.8 },
    { t: FT[11] - 0.3, pos: [right(4), 2.8, 8.6], look: [right(4), 0.7, 0.8], d: 1.8 },
    { t: FT[13] + 0.6, pos: [0, 4.8, 14.6], look: [0, 0.7, 0.9], d: 2.4 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.08, aperture: 0.0005, bloom: 0.42 });
    bd.set(t, { cloudFade: 0.75 });
    const fi = stepped(t, FT.map((x, i) => [x, i]));
    const f = F[fi], S = frameState(f);
    const t0 = FT[fi];
    // the sorted half lights up as the narrator names it (during the predict pause it stays dark)
    row.set(t, { roles: S.roles, rise: D_rise(t), refDist: 11, lo: S.lo, hi: S.hi, mid: S.mid, ptrOp: ramp(t, FT[0], 0.5),
      sorted: S.sorted, sortedK: ramp(t, t0, 0.45), sinkK: ramp(t, t0, 0.5, E.outBack) });
    tara.set({ x: row.cellX(0) - 1.1, z: 2.6, face: 1, fade: 1, refDist: 8, nameOp: win(t, 0.3, FT[1], 0.3) });

    const clue = t >= c("clue") && fi === 2;
    text(st, chip(P, clue ? mono(PRED.prompt.split(". ")[0]) : status(f, P), { size: 50, edge: clue ? P.coral : P.rule }));
    hud(st, 960, 120, win(t, FT[0] + 0.2, 1e9, 0.3), { ax: -50, ay: 0 });
    const left = f.gauge?.value ?? 1;
    text(side, `${statCard(P, "target", TGT, { size: 64, minW: 220, capSize: 28 })}<div style="height:12px"></div>${statCard(P, "candidates", left, { size: 64, minW: 220, capSize: 28, color: fi === 13 ? P.foundInk : P.ink, edge: fi === 13 ? P.found : P.rule })}`);
    hud(side, 1760, 96, win(t, FT[0] + 0.3, 1e9, 0.4), { ax: -50, ay: 0 });

    // predict (frame 2's tag: which half is sorted), held through the gap, answered on "The right half"
    const answered = t >= ans;
    const opt = (s) => { const good = s === PRED.answer; return `<span style="display:inline-block;margin:0 14px;padding:8px 26px;border-radius:14px;border:3px solid ${answered ? (good ? P.found : P.error) : P.rule};color:${answered ? (good ? P.foundInk : P.error) : P.ink};${answered && !good ? "text-decoration:line-through;" : ""}background:${P.raised}">${answered ? (good ? "✓ " : "✗ ") : ""}${s}</span>`; };
    text(pred, `<div style="text-align:center"><div style="display:inline-block;background:${P.raised};border:2px solid ${P.coral};border-radius:16px;padding:8px 28px;font-size:46px;font-weight:700;color:${P.coralInk};margin-bottom:14px">Pause. Which half is sorted?</div><div style="font-size:46px;font-weight:600">${PRED.options.map(opt).join("")}</div></div>`);
    hud(pred, 960, 830, win(t, pz, ans + 2.2, 0.3), { ax: -50, ay: 0 });
  }
  const D_rise = (t) => ramp(t, 0, 0.7, E.outBack);
  return { W, frame: frame_ };
}
