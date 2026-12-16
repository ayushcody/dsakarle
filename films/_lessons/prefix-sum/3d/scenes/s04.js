// s04 "Name it: the prefix array" (shape, glossary): the day slabs rise as the site's nums row (3, -1, 4, 1, 5, 9,
// data/range-sum preset). Below it the prefix row: 7 cells, one longer, shifted half a cell so each cell stands on a
// boundary (a reading between days). prefix[0] = 0, "leading zero". Posts join each prefix cell to its boundary
// ("an odometer reading"). Docked: "prefix[i] = sum of the first i numbers" with i = 3 shown as nums 0..2 under an amber
// frame. Then l and r at 2 and 4, the coral window, "range query: both ends count", 4, 1 and 5 pulse in turn.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, frame as winFrame } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { road, cardHTML, mono } from "./world.js";
import { rows } from "./rows.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Prefix sum");
  const bd = backdrop(W, { z: -10 });
  const rd = road(W, { z0: -1.2, z1: 4.4 });
  const X = -1.2, rw = rows(W, { x: X, z: 0, pitch: 1.12, tw: 0.96 });
  const zeroP = pill(W, "leading zero", { size: 46, color: P.amberInk, style: `border:2px solid ${P.amber}` });
  const longer = pill(W, "+1 cell", { font: "hand", size: 58, weight: 500, color: P.coralInk });
  const defC = tag(W, "", { size: 40 }), rangeC = tag(W, "", { size: 40 });
  const ex = winFrame(W, { color: P.amber });
  const T = { names: c("names", 1.2), nums: c("nums", 3), second: c("second", 9), longer: c("longer", 11), zero: c("zero", 12.5), none: c("none", 14),
    reading: c("reading", 17), def: c("def", 20), first: c("first", 22), range: c("range", 28), query: c("query", 30), both: c("both", 32), four: c("four", 34.5) };
  const cam = camRig([
    { t: 0, pos: [X, 5.2, 9.0], look: [X, 0.3, 0.2] },
    { t: 0.1, pos: [X, 6.4, 10.6], look: [X, 0, 0.6], d: Math.max(2, T.second - 0.4) },
    { t: T.second - 0.3, pos: [X, 10.4, 12.2], look: [X, 0, 1.1], d: 2.2 },
    { t: T.range - 0.4, pos: [X + 0.4, 10.0, 11.8], look: [X + 0.4, 0, 0.9], d: 2 },
  ]);
  const pulse = (t, t0) => Math.sin(Math.PI * clamp((t - t0) / 0.45));
  const fourT = (j) => T.four + 0.35 + j * 0.42; // "four", "one", "five"

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.2, aperture: 0.0012, bloom: 0.4 });
    bd.set(t, { dark: 0, glow: 0 });
    rd.set({});
    const inRange = (i) => i >= 2 && i <= 4;
    rw.set({
      refDist: 15, t,
      numFade: (i) => ramp(t, T.nums - 0.3 + i * 0.12, 0.5, E.outBack),
      numText: (i) => String(D.nums[i]),
      numScale: (i) => 1 + 0.15 * pulse(t, T.nums + 0.2 + i * 0.32) + (i >= 2 && i <= 4 ? 0.18 * pulse(t, fourT(i - 2)) : 0),
      numRole: (i) => (t >= T.both && inRange(i) ? "focus" : null),
      preFade: (i) => ramp(t, T.second + i * 0.08, 0.45, E.outBack),
      preText: (i) => (i === 0 && t >= T.zero ? "0" : ""),
      preRole: (i) => (i === 0 && win(t, T.zero, T.reading, 0.2) > 0.5 ? "changed" : i === 3 && win(t, T.first, T.range - 0.3, 0.2) > 0.5 ? "compare" : null),
      preScale: (i) => (i === 6 ? 1 + 0.2 * pulse(t, T.longer + 0.1) : 1),
      idxOp: ramp(t, T.second + 0.6, 0.5), tickOp: ramp(t, T.reading, 0.8), labelOp: 1, labPOp: ramp(t, T.second, 0.4),
      l: { x: rw.numX(2), fade: ramp(t, T.range, 0.4) }, r: { x: rw.numX(4), fade: ramp(t, T.range + 0.5, 0.4) },
      win: { a: 2, b: 4, fade: ramp(t, T.query, 0.4) },
    });
    pin(W, zeroP, [rw.preX(0), 1.05, rw.ZP], win(t, T.zero + 0.2, T.def, 0.3), { refDist: 15, ay: -100 });
    pin(W, longer, [rw.preX(6) + 0.2, 1.0, rw.ZP], win(t, T.longer, T.zero + 0.3, 0.3), { refDist: 15, ay: -100 });
    // i = 3: the first three numbers, under an amber frame
    ex.set({ x0: rw.numX(0) - 0.55, x1: rw.numX(2) + 0.55, z: 0, h: 0.8, d: 1.0, fade: win(t, T.first, T.range - 0.3, 0.3) });
    text(defC, cardHTML(W, `<span style="font-family:'JetBrains Mono',monospace">prefix[i]</span> = sum of the first <span style="font-family:'JetBrains Mono',monospace">i</span> numbers`, { size: 50, edge: P.amber }));
    hud(defC, 960, 930, win(t, T.def, T.range - 0.3, 0.3), { ax: -50, ay: -50 });
    text(rangeC, cardHTML(W, `range query <span style="font-family:'JetBrains Mono',monospace;color:${P.teal}">l</span><span style="font-family:'JetBrains Mono',monospace">..</span><span style="font-family:'JetBrains Mono',monospace;color:${P.indigo}">r</span>${t >= T.both ? `: both ends count` : ""}`, { size: 52, edge: P.coral }));
    hud(rangeC, 960, 930, win(t, T.query, 1e9, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame: frame_ };
}
