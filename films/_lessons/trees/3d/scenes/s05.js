// s05 "Watch it run: depth first": the Stage's Depth-first track, pre-order preset 7, 2, 9, 5, 1, null, 4
// (data/dfs/trace.json), every frame on its words. f0 call 7 → f1 write 7 → f2 left to 2 → f3 write → f4 left to 5 → f5 write
// → f6/f7 null children → f8 back to 2 → PREDICT (trace predict on frame 8: output 7, 2, 5; answer 1) → f9 right to 1
// → f10 write → f11/f12 nulls → f13 back → f14 back to 7 → f15–f23 the right side (9, then 4) → f24 stack empty → f25 done.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill, tara as mkTara } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, btree, notes, card2, mono, cap, ring, cells, moodOf, pin } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary trees");
  const fo = forest(W);
  const TR = btree(W, D.dfs_layout, { cx: -1.5, top: 4.25, dy: 1.55, span: 8.0, z: 0, R: 0.62, size: 72 });
  const ST = notes(W, 4);
  const tara = mkTara(W, { lantern: false });
  const top = card2(W), out = card2(W);
  // the swap from the crew tree (3, 9, 20…) to this one is named on screen: a new example
  const fresh = pill(W, "a new tree · root 7", { size: 50, color: P.coralInk });
  const F = D.dfs_frames, NF = F.length;
  const idOf = Object.fromEntries(D.dfs_layout.map((n, i) => [String(n.v), i]));
  // frame times: cued where the words name them; the rest are spread between neighbours
  const key = { 0: "f0", 1: "f1", 2: "f2", 3: "f3", 4: "f4", 5: "f5", 6: "f6", 7: "f7", 8: "f8", 9: "f9", 10: "f10", 11: "f11", 13: "f13", 14: "f14", 15: "f15", 16: "f16", 18: "f18", 22: "f22", 24: "f24" };
  const FT = [];
  for (let i = 0; i < NF; i++) FT[i] = key[i] ? c(key[i], 2 + i * 3) : null;
  FT[12] = FT[11] + 0.9; FT[17] = FT[16] + 0.35; FT[19] = FT[18] + 0.5; FT[20] = FT[19] + 0.35; FT[21] = FT[20] + 0.35;
  FT[23] = FT[22] + 0.5; FT[25] = FT[24] + 0.9;
  const tPause = c("pause", 30), tPauseEnd = c("pauseEnd", 33), tAns = c("ans", 36), tTara = c("tara", 70);
  const fIdx = (t) => FT.reduce((k, ft, i) => (t >= ft ? i : k), 0);
  const cam = camRig([
    { t: 0, pos: [0.6, 3.4, 14.2], look: [0.4, 2.9, 0] },
    { t: 0.2, pos: [0.4, 3.3, 12.6], look: [0.4, 2.8, 0], d: 4.0 },
    { t: tTara - 0.5, pos: [-0.2, 3.3, 13.4], look: [-0.2, 2.7, 0.5], d: 2.0 },
  ]);
  const baseSide = { 6: [5, "left"], 7: [5, "right"], 11: [1, "left"], 12: [1, "right"], 17: [9, "left"], 20: [4, "left"], 21: [4, "right"] };

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.3);
    fo.set(t, {});
    const f = fIdx(t), Fr = F[f], pop = ramp(t, FT[f], 0.45, E.outBack);
    const roleOf = (i) => { const r = Fr.marks[String(D.dfs_layout[i].v)]; return r === "changed" ? "changed" : r ?? null; };
    const bs = baseSide[f];
    TR.set(t, {
      mode: "diagram", refDist: 13, nullOp: ramp(t, 0.3, 0.6), role: roleOf, stubK: 0.4,
      nullLabel: (i, side) => (bs && idOf[String(bs[0])] === i && bs[1] === side ? 1 : 0),
      scale: (i) => 1 + (Fr.marks[String(D.dfs_layout[i].v)] === "changed" ? 0.12 * Math.sin(Math.PI * clamp((t - FT[f]) / 0.5)) : 0),
      nodeOp: (i) => ramp(t, 0.1 + D.dfs_layout[i].d * 0.25, 0.5), linkK: (i) => ramp(t, 0.4 + D.dfs_layout[i].d * 0.25, 0.5),
      nullRole: (i, side) => (bs && idOf[String(bs[0])] === i && bs[1] === side ? "hot" : null),
      linkColor: (i) => { const v = D.dfs_layout[i].v, path = Fr.stack.split(" > ").map(Number); return f < 24 && path.includes(v) && Fr.marks[String(v)] !== undefined ? P.coral : null; },
    });
    { const [rx, ry] = TR.pos(0); pin(W, fresh, [rx + 2.6, ry + 0.2, 0], win(t, 0.3, FT[1] + 0.6, 0.35), { refDist: 13 }); }
    // the call stack, bottom-first, from the trace's "stack" ("7 > 2 > 5")
    const items = Fr.stack === "empty" ? [] : Fr.stack.split(" > ").map((v) => `dfs(${v})`);
    const pushed = f > 0 && Fr.depth > F[f - 1].depth;
    ST.set(t, { items, x: 4.7, y: 0.35, z: 0.6, refDist: 13, k: (i) => (pushed && i === items.length - 1 ? pop : 1), fade: ramp(t, FT[0], 0.4), hot: f < 24, capText: items.length ? `call stack · ${items.length} deep` : "call stack · empty" });
    // the output row (bottom), from the trace's "out"
    const done = f === 25;
    out.set(`<div style="display:flex;align-items:center;gap:18px">${mono("out", P.ink3, 44, 650)}${cells(P, Fr.out, 6, { px: 64, w: 88, bg: (i) => (done ? P.found : i === Fr.out.length - 1 && Fr.at === "visit" ? P.amber : P.sunken), color: (i) => (done ? "#fff" : P.ink) })}</div>`,
      1040, 185, ramp(t, FT[1] - 0.3, 0.4), { pad: "10px 24px", edge: done ? P.found : P.rule });
    // top: the rule, the predict pause, the result
    const answered = t >= tAns;
    if (t >= tPause && t < FT[9] - 0.2) {
      const hold = clamp((t - tPauseEnd) / Math.max(0.5, tAns - tPauseEnd));
      top.set(`<div style="font-size:52px;font-weight:700">${answered ? "Next: " + mono("1", P.foundInk, 60) : ring(P, hold) + "Pause. Which node is next?"}</div>`, 960, 975, 1, { edge: answered ? P.found : P.coral, pad: "14px 34px" });
    } else if (done) top.set(`<div style="font-size:52px;font-weight:700;color:${P.foundInk}">Pre-order: down the left first</div>`, 960, 975, ramp(t, FT[25], 0.3), { edge: P.found, pad: "14px 34px" });
    else top.set(`<div style="font-size:50px;font-weight:650">pre-order: ${mono("write", P.coralInk, 54)}, then left, then right</div>`, 960, 975, win(t, c("rule", 4), 1e9, 0.3), { edge: P.coral, pad: "14px 34px" });
    tara.set({ x: 4.9, z: 2.4, face: -1, scale: 1.5, fade: ramp(t, tTara - 1.0, 0.6), glow: 0.3, refDist: 11, nameOp: win(t, tTara - 0.4, 1e9, 0.3), hop: 0.08 * Math.abs(Math.sin(t * 7)) * win(t, tTara, DUR, 0.2) });
  }
  return { W, frame: frame_ };
}
