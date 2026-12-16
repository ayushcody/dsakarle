// s05 "Watch it run": the Stage's push track, frame by frame (data/push/trace.json via code/examples.json frames):
// nums 7 3 5 8 9 2 into capacity 4. A grey "taken" block sits right after the 4 slots. Predict pause on frame 9
// ("Size 4, capacity 4. Push 9: what happens?"), then grow to 8, copy 7 3 5 8 (copies 1..4), free the old array,
// write 9 at index 4, then 2 at index 5. Done: 6 pushes, 4 copies, under 12.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, tile, pointer, bar } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { lift } from "./flats.js";
import { arrayRow, arc } from "./flats.js";
import { counters, docked, cardHtml } from "./hudbits.js";
import D from "./data.js";

const G = 1.3, X0 = -4.55, ZN = 1.0, ZO = -2.4; // slot gap, first slot x, front (new) row z, back (old) row z
const X = (i) => X0 + i * G;

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Dynamic arrays");
  const bd = backdrop(W, { seed: 35 });
  const front = arrayRow(W, 8, { gap: G, w: 1.15, h: 1.15, size: 88 });
  const back = arrayRow(W, 4, { gap: G, w: 1.15, h: 1.15, size: 88 });
  const chip = tile(W, "", { w: 1.0, h: 1.0, d: 0.5, size: 88, weight: 700 });
  const fly = tile(W, "", { w: 1.0, h: 1.0, d: 0.5, size: 80, weight: 700 });
  const taken = bar(W, { w: 1.4, d: 1.0 });
  const takenL = pill(W, "taken", { size: 46, color: P.ink3 });
  const ptr = pointer(W, "size", P.teal, { flat: true, size: 48 });
  const cnt = counters(W), card = docked(W);
  const F = D.frames;

  // frame times, keyed to the narration
  const f1 = c("p7", 3), f3 = c("p3", 8), f5 = c("p5", 11), f7 = c("p8", 14);
  const FT = [0.2, f1, c("in7", f1 + 1.6), f3, f3 + 1.0, f5, f5 + 1.0, f7, f7 + 1.0, c("p9", 30), c("alloc", 40), c("c7", 45), c("c3", 46), c("c5", 47), c("c8", 48), c("free", 50), c("w9", 52), c("last", 58), c("into5", 59), c("six", 61)];
  const fAt = (t) => { let f = 0; FT.forEach((ft, i) => { if (t >= ft) f = i; }); return f; };

  const cam = camRig([
    { t: 0, pos: [-2.2, 3.6, 7.6], look: [-2.2, 0.2, 1.2] }, // start close on the four slots, then ease back as the pushes come
    { t: 0.1, pos: [-2.0, 4.4, 10.0], look: [-2.2, 0.6, 0.8], d: f7 },
    { t: c("p9", 30) - 0.3, pos: [-1.3, 3.6, 8.6], look: [-1.1, 0.8, 0.8], d: 1.6 },
    { t: c("alloc", 40) - 0.2, pos: [0, 8.6, 12.0], look: [0, 0.2, -0.6], d: 2.2 },
    { t: c("w9", 52) - 0.3, pos: [0, 5.2, 11.6], look: [0, 0.4, 1.0], d: 2.2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.1, aperture: 0.0004, bloom: 0.4 }); lift(W); bd.set(t, { cloudFade: 0.7 });
    const f = fAt(t), fr = F[f], grow = f >= 10 && f <= 14, after = f >= 15;
    const intro = ramp(t, 0.05, 0.5, E.outBack);
    // --- the front row: capacity 4 (frames 0-9), then the new capacity-8 array (frames 10+)
    const flyK = grow ? clamp((t - FT[f]) / 0.45) : 1, landedN = grow ? fr.copies - (flyK < 1 ? 1 : 0) : 0;
    const newCells = grow ? [...F[9].cells.slice(0, landedN), ...Array(8 - landedN).fill(null)] : after ? fr.cells : null;
    const allocK = ramp(t, FT[10], 0.8, E.outBack);
    const show8 = [...Array(8)].map((_, i) => (f < 10 ? (i < 4 ? intro : 0) : i < 4 && !grow ? 1 : allocK));
    const cells = f < 10 ? [...(fr.cells ?? [null, null, null, null]), null, null, null, null] : newCells;
    // the old row slides back when the new one is allocated; during the copy the front row is the new array
    const slideBack = ramp(t, FT[10] - 0.1, 0.7, E.inOut);
    front.set({ x0: X0, z: ZN, cells: f < 10 ? cells : newCells, show: f < 10 ? show8 : show8.map((v, i) => (grow || after ? allocK : v)),
      lift: [...Array(8)].map((_, i) => (f >= 1 && f < 10 && i === (fr.size ?? 0) - 1 && fr.at === "write" ? 0.5 * (1 - ramp(t, FT[f], 0.5, E.outBack)) : 0)),
      tint: [...Array(8)].map((_, i) => ((f === 16 && i === 4) || (f === 18 && i === 5) || (f >= 2 && f <= 8 && fr.at === "write" && i === fr.size - 1) ? P.found : f === 19 && i < 6 ? null : null)), tintK: 0.35,
      idxOp: 1, refDist: 11, fade: f < 10 ? 1 - slideBack : 1 });
    back.set({ x0: X0, z: lerp(ZN, ZO, slideBack), cells: F[9].cells, show: [1, 1, 1, 1].map(() => (f >= 10 ? 1 : 0) * (1 - ramp(t, FT[15], 0.7))),
      ghost: [0, 1, 2, 3].map((i) => (grow && i < fr.copies ? 1 : after ? 1 : 0)), tint: [0, 1, 2, 3].map((i) => (grow && i === fr.i ? P.amber : null)), tintK: 0.5, idxOp: 0.8, refDist: 11 });
    // the neighbour's block right after slot 3: no room next door
    const tk = intro * (1 - ramp(t, FT[10] - 0.1, 0.5));
    taken.set({ x: X(4) + 0.05, z: ZN, h: 1.05, fade: tk, color: theme === "dark" ? "#38342F" : "#B7B0A6" });
    pin(W, takenL, [X(4) + 0.05, 1.45, ZN], tk * win(t, FT[9] - 0.2, c("pause", 1e9) - 0.2, 0.3), { refDist: 10 });
    // the value being pushed: hovers over slot size, then drops in on the write
    const pushing = (fr.at === "room" && f < 10) || f === 9 ? fr.value : null;
    const drop = (f >= 1 && f <= 9) || f === 17 ? 0 : 1;
    const target = f === 17 ? 5 : f === 9 ? 4 : fr.size;
    const hov = Math.sin(t * 3) * 0.06;
    const chipVal = f === 17 ? 2 : f === 9 || (f >= 10 && f <= 15) ? 9 : pushing;
    const chipX = f === 9 ? lerp(X(3.4), X(4) - 0.15 + 0.12 * Math.sin(t * 14) * win(t, FT[9] + 0.6, FT[9] + 1.2, 0.1), ramp(t, FT[9], 0.6)) : X(target);
    chip.set({ x: f >= 10 && f <= 15 ? X(4) : chipX, y: 1.6 + hov, z: f >= 10 ? ZN : ZN, fade: chipVal !== null && chipVal !== undefined && !(f >= 2 && f % 2 === 0 && f <= 8) && f !== 16 && f < 18 ? 1 : 0, tint: P.coral, tintK: 0.4, text: String(chipVal ?? ""), refDist: 10 });
    // a copy in flight: old index i -> new index i
    if (grow) {
      const k = flyK, i = fr.i;
      const p = arc([X(i), 0.07, lerp(ZN, ZO, slideBack)], [X(i), 0.07, ZN], E.inOut(k), 1.3);
      fly.set({ x: p[0], y: p[1], z: p[2], fade: k < 1 ? 1 : 0, tint: P.amber, tintK: 0.6, text: String(F[9].cells[i]), refDist: 10 });
    } else fly.set({ fade: 0 });
    // size pointer
    ptr.set({ x: X(Math.min(fr.size ?? 0, 7)), z: ZN + 1.6, fade: f === 19 ? 0.6 : 1, refDist: 11 });
    // counters
    const fin = f === 19;
    cnt([["size", fr.size, P.teal], ["capacity", fr.capacity, P.ink], ["copies", fr.copies, fin ? P.foundInk : P.amberInk]], intro, { edge: fin ? P.found : P.rule, vsize: 72 });
    // the predict pause, then the answer; the cost of that one push; the summary
    const pk = win(t, c("pause", 1e9) - 0.1, c("answer", 1e9) + 2.2, 0.3), ans = ramp(t, c("answer", 1e9), 0.4);
    const opt = (s, good) => `<div style="font-size:46px;font-weight:600;margin-top:8px;color:${ans > 0.5 ? (good ? P.foundInk : P.ink3) : P.ink}">${ans > 0.5 && good ? "answer: " : ""}${s}</div>`;
    const sum = `<div style="font-size:60px;font-weight:700;color:${P.foundInk}">6 pushes, 4 copies <span style="color:${P.ink2}">&lt; 12</span></div>`;
    const steps = `<div style="font-size:52px;font-weight:650;color:${P.ink}">this push: <span style="color:${P.amberInk}">4 copies</span> + 1 write = 5 steps</div>`;
    if (t < c("steps", 1e9) - 0.5) card(cardHtml(P, `<div style="font-size:58px;font-weight:700;color:${P.coralInk}">Pause. What happens next?</div>${opt("Write it straight in", false)}${opt("Grow to capacity 8, copy, then write", true)}`, { edge: P.coral, bw: 3 }), 760, 140, pk);
    else if (t < c("six", 1e9) - 0.3) card(cardHtml(P, steps), 960, 120, win(t, c("steps", 1e9), c("last", 1e9) + 1, 0.4));
    else card(cardHtml(P, sum, { edge: P.found }), 960, 120, ramp(t, c("six", 1e9), 0.4));
  }
  return { W, frame };
}
