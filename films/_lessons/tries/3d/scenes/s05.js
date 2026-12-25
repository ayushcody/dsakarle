// s05 "Watch it run: insert four words": the Stage's Insert words track (data/insert/trace.json, 43 frames), each frame on
// its words. cat (f0-f10) builds 4 nodes; car (f11-f19) with the predict pause on frame 11 (reuse the c edge?); card
// (f20-f30) fast; dog (f31-f41); f42 done: 13 letters, 8 nodes made, 5 letters on shared edges. New nodes amber, the
// walked path teal, the node pointer indigo; the right column shows the trace's vars (word, prefix so far, nodes).
import { E, ramp, win, lerp, clamp, camRig, studio, pointer, tile, tara as mkTara } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, trail, board, moodOf, card2, mono, cap, chipL, ringSvg, eyebrow40 } from "./world.js";
import D from "./data.js";

const ROLE = { focus: "focus", visited: "visited", changed: "changed", found: "found" };
export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 36, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow40(W, info.index, info.title);
  const fo = forest(W, { seed: 9, clear: [-9, 9, -8.5, 12], noTufts: [-8, 7.5, -8.2, 5.8] });
  const I = D.insert, F = I.frames;
  const CX = -0.4, Z0 = -4.0, T = trail(W, I.layout, { SX: 2.9, SZ: 1.95, z0: Z0, cx: CX });
  const bd = board(W);
  const wt = I.words.map((w) => tile(W, w, { w: 1.8, h: 0.75, d: 0.34, font: "mono", size: 56, weight: 700 }));
  const ptr = pointer(W, "node", P.indigo, { flat: true, size: 46 });
  const tara = mkTara(W, { lantern: false });
  const top = card2(W), vars = card2(W);
  // frame times, each on its words
  const st = (t0, n, dt) => [...Array(n)].map((_, i) => t0 + i * dt);
  const tPause = c("pause", 34), tPauseEnd = c("pauseEnd", 37), tAns = c("ans", 40);
  const FT = [
    c("f0", 6), c("f1", 9), c("f2", 11), c("f3", 12.5), ...st(c("fA", 14), 3, 0.6), ...st(c("fT", 16), 3, 0.5), c("f10", 19),     // cat 0-10
    c("f11", 30), tAns, c("f13", 41.5), ...st(c("f14", 43), 2, 0.45), c("f16", 45), c("f17", 45.8), c("f18", 46.6), c("f19", 48),   // car 11-19
    ...st(c("f20", 52), 7, 0.32), ...st(c("f27", 55), 3, 0.4), c("f30", 56.5),                                                       // card 20-30
    ...st(c("f31", 58), 3, 0.35), ...st(c("f34", 60), 8, 0.32), c("f42", 64),                                                         // dog 31-42
  ];
  if (FT.length !== F.length) throw new Error("s05 frame times " + FT.length + " vs " + F.length);
  for (let i = 1; i < FT.length; i++) FT[i] = Math.max(FT[i], FT[i - 1] + 0.12);
  const fIdx = (t) => FT.reduce((k, ft, i) => (t >= ft ? i : k), 0);
  const born = {}; F.forEach((f, i) => f.nodes.forEach((id) => { if (!(id in born)) born[id] = i; }));
  const tTara = c("tara", 70), tFour = c("four", 20), tFive = c("five", 50);
  const cam = camRig([
    { t: 0, pos: [-0.8, 9.0, 8.0], look: [-1.6, 0, -2.6] },
    { t: 0.3, pos: [-1.0, 9.4, 8.2], look: [-1.8, 0, -2.2], d: 5 },
    { t: FT[1] - 0.3, pos: [-1.2, 10.0, 7.6], look: [-1.9, 0, -1.6], d: 3.5 },
    { t: FT[11] - 0.6, pos: [-1.0, 11.2, 7.6], look: [-1.6, 0, -2.0], d: 2.4 },
    { t: FT[20] - 0.6, pos: [-0.8, 12.0, 8.6], look: [-1.3, 0, -1.4], d: 2.4 },
    { t: FT[31] - 0.4, pos: [-0.4, 12.8, 9.0], look: [-0.9, 0, -1.3], d: 2.4 },
    { t: tTara - 0.4, pos: [-3.4, 10.0, 11.8], look: [-3.2, 0.2, 0.6], d: 2.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.38);
    fo.set(t);
    bd.set({ x0: CX - 6.4, x1: CX + 4.4, z0: Z0 - 1.3, z1: Z0 + 4 * 1.95 + 1.3, fade: ramp(t, 0.15, 0.8, E.out) });
    const f = fIdx(t), Fr = F[f];
    const pop = (id) => ramp(t, FT[born[id]], 0.5, E.outBack);
    T.set(t, {
      mode: 1, refDist: 15,
      show: (id) => (Fr.nodes.includes(id) ? pop(id) : 0),
      role: (id) => ROLE[Fr.marks[id]] ?? null,
      edge: (id) => ({ visited: "visited", changed: "changed", focus: "focus" }[Fr.edges[id]] ?? "live"),
      edgeDraw: (id) => ramp(t, FT[born[id]], 0.5),
      ring: (id) => (Fr.term.includes(id) ? ramp(t, FT[F.findIndex((q) => q.term.includes(id))], 0.6, E.outBack) : 0),
      text: (id) => (id === "t-" ? "•" : null),
    });
    // the node pointer
    const pv = f > 0 ? F[f - 1].ptr : Fr.ptr, a = T.pos(pv ?? "t-"), b = T.pos(Fr.ptr ?? "t-"), mv = ramp(t, FT[f], 0.45);
    ptr.set({ x: lerp(a[0], b[0], mv), z: lerp(a[2], b[2], mv) + 0.95, fade: ramp(t, FT[0], 0.4) * (Fr.ptr ? 1 : 1 - ramp(t, FT[42], 0.4)), refDist: 15 });
    tara.set({ x: -6.9, z: 4.6, scale: 1.7, fade: ramp(t, tTara - 0.8, 0.6), glow: 0.4, refDist: 10, nameOp: win(t, tTara - 0.3, 1e9, 0.3), hop: 0.08 * Math.abs(Math.sin(t * 7)) * win(t, tTara, DUR, 0.2) });
    // the four words, waiting at the back of the stage: the current one lifts (coral), the stored ones turn green
    const wi = I.words.indexOf(Fr.vars.word);
    wt.forEach((tl, i) => {
      const cur = i === wi, done = f === 42 || (wi >= 0 && i < wi) || (f >= 41 && i === 3 && t >= FT[41]);
      tl.set({ x: CX - 5.0, z: Z0 + 0.2 + i * 1.6, y: 0, lift: cur ? 0.25 * ramp(t, FT[I.starts[i]], 0.4, E.outBack) : 0, fade: ramp(t, Math.min(c("words", 2), 0.7) + i * 0.3, 0.5, E.outBack),
        tint: cur ? P.coral : done ? P.found : (theme === "dark" ? "#E8DCC2" : P.raised), tintK: 1, color: cur || done ? "#FFFFFF" : "#1C1917", refDist: 12 });
    });
    // right: the trace's vars, and the rule this frame runs
    const V = Fr.vars, row = (k, v, col) => `<div style="display:flex;justify-content:space-between;gap:26px;align-items:baseline">${mono(k, col, 44, 650)}${mono(v, P.ink, 60)}</div>`;
    const reuse = Fr.at === "check" && Object.values(Fr.edges).includes("focus");
    const rule = Fr.at === "check" ? (reuse ? "edge exists:<br>reuse it" : "no edge yet:<br>create one") : { start: "start at<br>the root", create: "new node", step: "step down", mark: "mark the<br>end of a word", done: "all four<br>stored" }[Fr.at];
    const rcol = { start: P.indigo, check: reuse ? P.teal : P.coral, create: P.amberInk, step: P.teal, mark: P.amberInk, done: P.foundInk }[Fr.at];
    const hideRule = t >= tPause && t < tAns + 0.3;
    vars.set((f < 42 ? row("word", V.word, P.coral) + (V.typed ? row("prefix", V.typed, P.teal) : "") : "") +
      `<div style="${f < 42 ? `margin-top:10px;border-top:2px solid ${P.rule};padding-top:8px` : ""}">${cap("nodes", P.ink3, 40)}${mono(String(V.nodes), f === 42 ? P.foundInk : P.amberInk, 84)}</div>` +
      `<div style="margin-top:10px;border-top:2px solid ${P.rule};padding-top:10px;font-size:46px;font-weight:700;line-height:1.15;color:${rcol};opacity:${hideRule ? 0 : ramp(t, FT[f], 0.25).toFixed(2)}">${rule}</div>`,
      1680, 520, ramp(t, FT[0] - 0.4, 0.4) * (1 - ramp(t, tTara - 0.6, 0.3)), { pad: "16px 30px", edge: f === 42 ? P.found : P.rule, style: "min-width:340px" });
    // top: the predict pause, then the totals
    const answered = t >= tAns;
    if (t >= tPause && t < tAns + 3) {
      const opts = I.predict.options.map((o) => { const right = o === I.predict.answer; return `<span style="display:inline-block;margin:0 8px;padding:4px 20px;border-radius:14px;font-size:46px;font-weight:700;background:${answered && right ? P.found : P.sunken};color:${answered && right ? "#fff" : P.ink};opacity:${answered && !right ? 0.3 : 1}">${o}</span>`; }).join("");
      const hold = clamp((t - tPauseEnd) / Math.max(0.5, tAns - tPauseEnd));
      top.set(`<div style="font-size:52px;font-weight:700;white-space:nowrap">${answered ? "" : ringSvg(P, hold) + "Pause. "}an edge ${chipL(P, "c", P.coral)} from the root?</div><div style="margin-top:10px">${opts}</div>`, 960, 185, 1, { edge: answered ? P.found : P.coral, pad: "16px 34px" });
    } else top.set(`<div style="font-size:52px;font-weight:700;white-space:nowrap">${mono(String(I.letters), P.ink, 60)} letters → ${mono(String(I.made), P.amberInk, 60)} new nodes</div><div style="font-size:48px;font-weight:650;color:${P.teal}">${mono(String(I.shared), P.teal, 56)} rode on shared roads</div>`, 960, 175, win(t, FT[42], tTara - 0.4, 0.4), { edge: P.found });
  }
  return { W, frame: frame_ };
}
