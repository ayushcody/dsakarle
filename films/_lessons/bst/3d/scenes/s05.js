// s05 "Watch it run: find 6": the Stage's Search track (data/search/trace.json), frame by frame, each on its words.
// Tree 8 3 10 1 6 14 4 7 13 as the site's node picture on the lawn. f0 curr = 8 (9 possible) -> f1 compare 6 with 8 ->
// PREDICT (trace predict on frame 1: "Go left") held -> f2 left: 10 14 13 ruled out, curr = 3 (5) -> f3 compare 6 with 3 ->
// f4 right: 1 ruled out, curr = 6 (3) -> f5 compare 6 with 6 -> f6 found in 3 compares.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pointer, tara as mkTara } from "./lib.js";
import { cinematic } from "./cine.js";
import { garden, doorTree, card2, mono, cap, ring, moodOf } from "./world.js";
import D from "./data.js";

const ROLE = { compare: "cmp", visited: "visited", discarded: "gone", found: "found" };
export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 34, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search trees");
  const gd = garden(W, { cz: -1 });
  const S = D.search, T = doorTree(W, S.nodes, { SX: 1.5, SZ: 1.8, z0: -2.7 });
  const idV = S.ids, F = S.frames, key = S.key;
  const curr = pointer(W, "curr", P.indigo, { flat: true, size: 50 });
  const tara = mkTara(W, { lantern: false });
  const top = card2(W), vars = card2(W), bottom = card2(W);
  const FT = [c("f0", 4), c("f1", 7), c("f2", 18), c("f3", 23), c("f4", 25), c("f5", 30), c("f6", 32)];
  const tMove1 = c("move1", 19.5), tPause = c("pause", 9), tPauseEnd = c("pauseEnd", 12), tAns = c("ans", 15), tTara = c("tara", 36);
  const fIdx = (t) => FT.reduce((k, ft, i) => (t >= ft ? i : k), 0);
  const cam = camRig([
    { t: 0, pos: [1.7, 18.0, 8.4], look: [1.7, 0, 0] },
    { t: FT[2] + 0.5, pos: [0.7, 17.0, 8.6], look: [0.7, 0, 0], d: 2.4 },
    { t: FT[4] + 0.3, pos: [0.9, 16.0, 8.8], look: [1.0, 0, 0], d: 2.2 },
    { t: tTara - 0.4, pos: [-2.6, 9.5, 12.5], look: [-1.8, 0.4, 0.4], d: 2.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.5);
    gd.set(t, { lantern: lan, pool: 0.8 });
    const f = fIdx(t), Fr = F[f], marks = Object.fromEntries(Object.entries(Fr.marks).map(([id, r]) => [idV[id], r]));
    T.set(t, {
      node: 1, refDist: 16,
      show: (v) => ramp(t, 0.15 + 0.08 * S.nodes.find((n) => n.v === v).d, 0.6, E.outBack),
      role: (v) => ROLE[marks[v]] ?? "live",
      lift: (v) => (marks[v] === "compare" ? 0.18 * ramp(t, FT[f], 0.4, E.outBack) : 0) + (f === 6 && v === key ? 0.3 * ramp(t, FT[6], 0.5, E.outBack) : 0),
      edge: (v) => (marks[v] === "discarded" ? "gone" : (marks[v] === "visited" || marks[v] === "found" || (f >= 2 && Fr.curr === v)) ? "path" : "live"),
    });
    // curr: the indigo pointer in front of its node (moves on the trace frame, or on its own words)
    const cv = f === 2 && t < tMove1 ? F[1].curr : Fr.curr, pv = f >= 2 ? (f === 2 || f === 3 ? F[1].curr : F[3].curr) : cv;
    const mv = f === 2 ? ramp(t, tMove1, 0.7) : f === 4 ? ramp(t, FT[4], 0.7) : 1;
    const a = T.pos(pv), b = T.pos(cv);
    curr.set({ x: lerp(a[0], b[0], mv), z: lerp(a[2], b[2], mv) + 0.95, fade: ramp(t, FT[0], 0.4) * (f === 6 ? 1 - ramp(t, FT[6] + 0.6, 0.4) : 1), refDist: 13 });
    tara.set({ x: -6.2, z: 3.4, scale: 1.4, fade: 1, glow: 0.4, refDist: 11, nameOp: win(t, tTara - 0.3, 1e9, 0.3), hop: 0.08 * Math.abs(Math.sin(t * 7)) * win(t, tTara, DUR, 0.2) });
    // right: key, curr and the trace's gauge
    vars.set(`<div style="display:flex;justify-content:space-between;gap:28px;align-items:baseline">${mono("key", P.coral, 44, 650)}${mono(String(key), P.ink, 64)}</div>` +
      `<div style="display:flex;justify-content:space-between;gap:28px;align-items:baseline">${mono("curr", P.indigo, 44, 650)}${mono(String(t < tMove1 && f <= 2 ? F[0].curr : Fr.curr), P.ink, 64)}</div>` +
      `<div style="margin-top:10px;border-top:2px solid ${P.rule};padding-top:8px">${cap("nodes still possible", P.ink3, 26)}${mono(String(S.gauges[f]), S.gauges[f] === 1 ? P.foundInk : P.ink, 80)}</div>`,
      1680, 430, ramp(t, FT[0], 0.4), { pad: "16px 30px", edge: f === 6 ? P.found : P.rule });
    // top: the key, the predict pause, then the result
    const answered = t >= tAns;
    if (t >= tPause && t < FT[2] + 0.6) {
      const opts = S.predict.options.map((o) => { const right = o === S.predict.answer; return `<span style="display:inline-block;margin:0 8px;padding:4px 22px;border-radius:14px;font-size:46px;font-weight:700;background:${answered && right ? P.found : P.sunken};color:${answered && right ? "#fff" : P.ink};opacity:${answered && !right ? 0.3 : 1}">${o}</span>`; }).join("");
      const hold = clamp((t - tPauseEnd) / Math.max(0.5, tAns - tPauseEnd));
      top.set(`<div style="font-size:50px;font-weight:700;white-space:nowrap">${answered ? "" : ring(P, hold) + "Pause. "}${mono("6", P.coralInk, 58)} &lt; ${mono("8", P.coralInk, 58)}: which way? ${opts}</div>`, 960, 160, 1, { edge: answered ? P.found : P.coral, pad: "18px 36px" });
    } else if (f === 6) top.set(`<div style="font-size:56px;font-weight:700;color:${P.foundInk}">Found ${mono("6", P.foundInk, 64)} in ${mono("3", P.foundInk, 64)} compares</div>`, 960, 165, ramp(t, FT[6], 0.3), { edge: P.found });
    else top.set(`<div style="font-size:54px;font-weight:650">find ${mono(String(key), P.coralInk, 64)}</div>`, 960, 165, win(t, c("look", 2), 1e9, 0.3), { edge: P.coral });
    // bottom: the line of the Stage's rule this frame runs
    const cmpV = Fr.curr, line = { compare: `compare ${key} with ${cmpV}`, left: `${key} &lt; ${F[1].curr} → go left`, right: `${key} &gt; ${F[3].curr} → go right`, done: `${key} = ${cmpV} → found` }[Fr.at];
    bottom.set(mono(line ?? "", P.ink, 56, 650), 960, 885, line ? ramp(t, FT[f], 0.3) * (1 - ramp(t, (FT[f + 1] ?? 1e9) - 0.25, 0.2)) * (t >= tPause && t < tAns ? 0 : 1) : 0,
      { edge: Fr.at === "done" ? P.found : Fr.at === "compare" ? P.coral : P.amber });
  }
  return { W, frame: frame_ };
}
