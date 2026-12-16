// s03 "Watch it slide": the k = 3 run on 2 1 5 1 3 2, then the two other windows of the lesson.
// Every value comes from the tracer (data/fixed, data/variable, data/no-repeats trace.json); see FR below.
import { THREE, E, ramp, bump, win, lerp, keyed, stepped, camRig, studio, eyebrow, tag, hud, pin, text, tile, frame, pointer, plate, note } from "./lib.js";

const NUMS = [2, 1, 5, 1, 3, 2];
// data/fixed/trace.json frames 0–14: [right, left, window, best]
const FR = [[-1, 0, 0, null], [0, 0, 2, null], [1, 0, 3, null], [2, 0, 8, null], [2, 0, 8, 8], [3, 0, 9, 8], [3, 1, 7, 8], [3, 1, 7, 8],
  [4, 1, 10, 8], [4, 2, 9, 8], [4, 2, 9, 9], [5, 2, 11, 9], [5, 3, 6, 9], [5, 3, 6, 9], [5, 3, 6, 9]];
const X = (i) => (i - 2.5) * 1.28;

export default function create({ canvas, overlay, theme, info }) {
  const W = studio({ canvas, overlay, theme });
  const P = W.P, cue = info.cues, D = info.dur;
  const brow = eyebrow(W, info.index, info.title);

  const tiles = NUMS.map((n) => tile(W, String(n)));
  const idx = NUMS.map((_, i) => tag(W, String(i), { font: "mono", size: 30, color: P.ink3 }));
  const win3 = frame(W);
  const left = pointer(W, "left", P.teal, { flat: true }), right = pointer(W, "right", P.indigo);
  const sumP = plate(W, "window sum"), bestP = plate(W, "best sum", { valueColor: P.amberInk });
  const kNote = note(W, "k = 3", { size: 64, color: P.coralInk });
  const plus = tag(W, "+", { font: "mono", size: 72, weight: 700, color: P.found }), minus = tag(W, "−", { font: "mono", size: 72, weight: 700, color: P.error });
  const rhythm = note(W, "one add, one drop", { size: 60, color: P.coralInk });

  // predict card (the site's "Pause and guess" card, as a HUD panel)
  const guess = tag(W, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:16px;padding:28px 40px;box-shadow:0 12px 40px rgba(0,0,0,${theme === "dark" ? 0.5 : 0.08})">
    <div style="font-size:26px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">Pause and guess</div>
    <div style="font-size:44px;font-weight:600;color:${P.ink};margin-top:10px">Right moves on. What does the window do?</div>
    <div style="display:flex;gap:20px;margin-top:22px;font-size:36px;color:${P.ink2}">
      <span style="border:2px solid ${P.rule};border-radius:12px;padding:10px 22px"><b style="color:${P.coral}">A</b>&nbsp; Expand only</span>
      <span style="border:2px solid ${P.rule};border-radius:12px;padding:10px 22px"><b style="color:${P.coral}">B</b>&nbsp; Expand, then shrink from the left</span></div></div>`, { size: 40 });

  // previews of the lesson's other two windows (data/variable: shortest sum ≥ 7 → [4, 3]; data/no-repeats: "abcabcbb" → "abc")
  const VN = [2, 3, 1, 2, 4, 3], VX = (i) => 14 + (i - 2.5) * 1.12;
  const vt = VN.map((n) => tile(W, String(n), { w: 0.9, h: 0.9, d: 0.55, size: 54 }));
  const vf = frame(W, { color: P.teal });
  const LS = "abcabcbb".split(""), LX = (i) => 24 + (i - 3.5) * 1.02;
  const lt = LS.map((c) => tile(W, c, { w: 0.84, h: 0.84, d: 0.5, size: 52 }));
  const lf = frame(W, { color: P.indigo });
  const vCap = tag(W, `<b>Variable size</b> &nbsp;shortest stretch with sum ≥ 7`, { size: 40, color: P.ink2 });
  const vRes = note(W, "4 + 3 = 7, just 2 numbers", { size: 56, color: P.foundInk });
  const lCap = tag(W, `<b>With a set</b> &nbsp;longest stretch, no repeated letter`, { size: 40, color: P.ink2 });
  const lRes = note(W, `"abc": 3 letters`, { size: 56, color: P.foundInk });

  // frame index over time (cue names f1..f13 are tracer frames)
  const fkeys = [[0, 0]];
  for (let f = 1; f <= 13; f++) if (cue["f" + f] !== undefined) fkeys.push([cue["f" + f], f]);
  const frameAt = (t) => stepped(t, fkeys);

  const cam = camRig([
    { t: 0, pos: [-5.5, 5.2, 13.5], look: [0, 1.3, 0] },
    { t: 0.4, pos: [-1.2, 4.6, 12.2], look: [0, 1.6, -0.4], d: 5 },
    { t: cue.f5 - 1.2, pos: [2.4, 5.4, 11.6], look: [0.4, 1.7, -0.4], d: 4 },
    { t: cue.f11 - 1, pos: [0, 4.2, 10.6], look: [0.6, 1.5, -0.3], d: 3.5 },
    { t: cue.best - 0.6, pos: [0.4, 4.6, 10.4], look: [0.4, 1.8, -0.6], d: 2.2 },
    { t: cue.more - 0.4, pos: [14, 4.8, 9.6], look: [14, 1.1, 0], d: 2.6 },
    { t: cue.set - 0.5, pos: [24, 4.8, 9.6], look: [24, 1.1, 0], d: 2.2 },
  ]);

  function frame_(t) {
    const c = cam(t); W.look(c.pos, c.look);
    brow(t, D);
    const f = frameAt(t), [R, L, S, B] = FR[f];
    const appear = (i) => ramp(t, 0.15 + i * 0.12, 0.7, E.outBack);
    const best = t >= (cue.best ?? 1e9);

    // tiles: in the window (coral tint), dropped (faded like the site's "discarded"), entering (lift bump)
    NUMS.forEach((n, i) => {
      const inW = R >= 0 && i >= L && i <= R;
      const dropped = i < L;
      let liftK = 0;
      for (let ff = 1; ff <= 13; ff++) if (FR[ff][0] === i && FR[ff - 1][0] !== i && cue["f" + ff] !== undefined) liftK = Math.max(liftK, bump(t, cue["f" + ff], 0.7));
      let sinkK = 0;
      for (let ff = 1; ff <= 13; ff++) if (FR[ff][1] === i + 1 && FR[ff - 1][1] === i && cue["f" + ff] !== undefined) sinkK = ramp(t, cue["f" + ff], 0.6);
      const k = appear(i);
      const bK = best ? ramp(t, cue.best, 0.6) : 0;           // the answer: the best window, 5 1 3 (indices 2–4)
      const bestK = i >= 2 && i <= 4 ? bK : 0;
      const off = best && (i < 2 || i > 4) ? bK : 0;
      tiles[i].set({
        x: X(i), y: lerp(-1.4, 0, k), lift: 0.45 * liftK - 0.12 * sinkK * (1 - bestK) + 0.25 * bestK,
        fade: k * lerp(dropped ? lerp(1, 0.42, sinkK) : 1, i >= 2 && i <= 4 ? 1 : 0.42, bK) * win(t, 0, cue.more ? cue.more + 1.5 : 1e9, 0.8),
        tint: bestK > 0 ? P.found : P.coral, tintK: bestK > 0 ? 0.2 * bestK : inW && !best ? 0.07 : 0, edge: bestK > 0.5 ? P.found : inW && !best ? P.coral : P.edge,
        labelOp: lerp(dropped ? lerp(1, 0.55, sinkK) : 1, 1 - 0.45 * off, bK) + 0 * off,
      });
      pin(W, idx[i], [X(i), -0.02, 0.95], k * 0.9 * win(t, 0, cue.more ? cue.more + 1 : 1e9), { refDist: 12 });
    });

    // the window frame: from the left edge of tile L to the right edge of tile R (empty before frame 1)
    const edgeL = (fi) => X(FR[fi][1]) - 0.62, edgeR = (fi) => (FR[fi][0] < 0 ? X(0) - 0.62 : X(FR[fi][0]) + 0.62);
    const bK = best ? ramp(t, cue.best, 0.7) : 0;
    const x0 = lerp(keyed(t, fkeys.map(([tt, fi]) => [tt, edgeL(fi)]), 0.55), X(2) - 0.62, bK);
    const x1 = lerp(keyed(t, fkeys.map(([tt, fi]) => [tt, edgeR(fi)]), 0.55), X(4) + 0.62, bK);
    const wFade = ramp(t, cue.f1 ?? 1, 0.5) * win(t, 0, cue.more ? cue.more + 1 : 1e9, 0.6);
    win3.set({ x0, x1, h: 1.42, d: 1.05, fade: wFade, color: best ? P.found : P.coral });

    // pointers: left in front (teal), right behind the row (indigo, taller)
    const pf = ramp(t, cue.f1 ? cue.f1 - 0.6 : 2, 0.6) * win(t, 0, cue.best ?? 1e9, 0.5);
    left.set({ x: keyed(t, fkeys.map(([tt, fi]) => [tt, X(FR[fi][1])]), 0.5), z: 1.5, fade: pf });
    right.set({ x: keyed(t, fkeys.map(([tt, fi]) => [tt, X(Math.max(0, FR[fi][0]))]), 0.5), z: -1.25, h: 2.6, fade: pf * (R >= 0 ? 1 : 0.4) });

    // plates: running sum and best (amber when it changes)
    const plF = ramp(t, cue.f1 ? cue.f1 - 0.4 : 2, 0.6) * win(t, 0, cue.more ? cue.more + 0.8 : 1e9, 0.5);
    let pop = 1;
    for (let ff = 1; ff <= 13; ff++) if (FR[ff][2] !== FR[ff - 1][2] && cue["f" + ff] !== undefined) pop = Math.max(pop, 1 + 0.18 * bump(t, cue["f" + ff], 0.45));
    sumP.set({ x: -3.0, y: 3.55, z: -2.4, value: S, fade: plF * (1 - (best ? ramp(t, cue.best, 0.5) : 0)), pop });
    let bpop = 1;
    for (const ff of [4, 10]) if (cue["f" + ff] !== undefined) bpop = Math.max(bpop, 1 + 0.3 * bump(t, cue["f" + ff], 0.55));
    bestP.set({ x: 3.0, y: 3.55, z: -2.4, value: B === null ? "—" : B, fade: plF, pop: bpop, accent: B === null ? P.edge : P.amber });

    // margin notes
    pin(W, kNote, [X(0) - 1.6, 1.9, 0.6], win(t, cue.k ?? 1, cue.f4 ?? 1e9), { refDist: 12 });
    // + on the tile entering, − on the tile leaving, during the slides
    let pk = 0, px = 0, mk = 0, mx = 0;
    for (const ff of [5, 8, 11]) if (cue["f" + ff] !== undefined) { const b = win(t, cue["f" + ff], cue["f" + ff] + 1.4, 0.25); if (b > pk) { pk = b; px = X(FR[ff][0]); } }
    for (const ff of [6, 9, 12]) if (cue["f" + ff] !== undefined) { const b = win(t, cue["f" + ff], cue["f" + ff] + 1.4, 0.25); if (b > mk) { mk = b; mx = X(FR[ff][1] - 1); } }
    pin(W, plus, [px, 2.05, 0.4], pk, { refDist: 12 });
    pin(W, minus, [mx, 1.75, 0.4], mk, { refDist: 12 });
    pin(W, rhythm, [0.4, -0.95, 1.4], win(t, cue.rhythm ?? 1e9, cue.best ?? 1e9), { refDist: 12 });

    // predict card
    hud(guess, 1400, 960, win(t, cue.guess ?? 1e9, cue.both ?? 1e9, 0.35), { ax: -50, ay: -50, scale: lerp(0.84, 0.88, ramp(t, cue.guess ?? 1e9, 0.4)) });

    // previews of the other windows
    const pv = ramp(t, cue.more ?? 1e9, 0.8, E.outBack);
    const vk = ramp(t, cue.variable ?? 1e9, 0.7), lk = ramp(t, cue.set ?? 1e9, 0.7);
    VN.forEach((n, i) => vt[i].set({ x: VX(i), z: 0, y: lerp(-1.2, 0, pv), fade: pv, tint: P.found, tintK: i >= 4 ? 0.2 * vk : 0, edge: i >= 4 && vk > 0.5 ? P.found : P.edge, refDist: 14 }));
    vf.set({ x0: lerp(VX(0) - 0.55, VX(4) - 0.55, vk), x1: VX(5) + 0.55, z: 0, h: 1.25, d: 0.95, fade: pv * ramp(t, (cue.variable ?? 1e9) - 0.6, 0.5) });
    LS.forEach((c, i) => lt[i].set({ x: LX(i), z: 0, y: lerp(-1.2, 0, pv), fade: pv, tint: P.found, tintK: i <= 2 ? 0.2 * lk : 0, edge: i <= 2 && lk > 0.5 ? P.found : P.edge, refDist: 14 }));
    lf.set({ x0: LX(0) - 0.52, x1: lerp(LX(7) + 0.52, LX(2) + 0.52, lk), z: 0, h: 1.18, d: 0.9, fade: pv * ramp(t, (cue.set ?? 1e9) - 0.6, 0.5) });
    pin(W, vCap, [14, 2.35, 0], pv * ramp(t, (cue.variable ?? 1e9) - 0.4, 0.5), { refDist: 14 });
    pin(W, vRes, [14, -0.6, 1.1], win(t, (cue.variable ?? 1e9) + 1.6, 1e9), { refDist: 14 });
    pin(W, lCap, [24, 2.25, 0], pv * ramp(t, (cue.set ?? 1e9) - 0.4, 0.5), { refDist: 14 });
    pin(W, lRes, [24, -0.6, 1.1], win(t, (cue.set ?? 1e9) + 1.6, 1e9), { refDist: 14 });
  }
  return { W, frame: frame_ };
}
