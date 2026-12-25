// s09 "Three traps": each fails in error red, then is fixed in found green.
// (1) The push result 2 3 4 6 5 8 (data.js push.result) read left to right: 6 before 5 is red, 'a heap is not sorted';
//     popping gives 2 3 4 5 6 8 (data.js order) in green. (2) Min or max: Python heapq / Java PriorityQueue keep the
//     smallest on top (min-heap 2 3 4 6 5 8); C++ priority_queue keeps the largest (data.js maxheap 8 6 5 3 2 4), red
//     until 'check which one'. (3) Re-sorting every arrival (red) vs fixing one short path (green).
import { E, ramp, win, lerp, clamp, camRig, pin, pill, tara as mkTara } from "./lib.js";
import { setup, room, corkboard, shelf, heapView, pcard, docked, cardHtml, cap } from "./clinic.js";
import D from "./data.js";

const HEAP = D.push.result, ORD = D.order, MX = D.maxheap;

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 37 });
  const rm = room(W), cork = corkboard(W, { w: 11, h: 4.6 }), sh = shelf(W, { w: 8.6 });
  const small = { top: 5.3, dy: 1.15, width: 4.4, w: 0.85, h: 0.85, size: 68 };
  const HL = heapView(W, 6, { ...small, cx: -3.0 }), HR = heapView(W, 6, { ...small, cx: 3.0 });
  const ord = ORD.map(() => pcard(W, { w: 0.95, h: 0.95, d: 0.2, size: 76 }));
  const pBad = pill(W, `6 before 5 <span style="color:${P.error}">✗</span>`, { size: 50, color: P.error });
  const pMin = pill(W, "Python, Java: min on top", { size: 44, color: P.foundInk });
  const pMax = pill(W, "C++: max on top", { size: 44, color: P.error });
  const head = docked(W);
  const T = mkTara(W, { lantern: false });

  const t2 = c("second", 14), t3 = c("third", 24);
  const cam = camRig([
    { t: 0, pos: [0, 3.3, 13.0], look: [0, 3.0, 0] },
    { t: 0.1, pos: [0, 3.2, 12.6], look: [0, 3.0, 0], d: 5 },
    { t: t2 - 0.3, pos: [0, 3.6, 12.4], look: [0, 3.7, 0], d: 1.6 },
    { t: t3 - 0.3, pos: [-2.0, 3.4, 11.6], look: [-2.2, 3.6, 0], d: 1.6 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.7, aperture: 0.0004, bloom: 0.45 }); bd.set(t, { cloudFade: 0.6 });
    rm.set({ z: -3, glow: 0.6 });
    cork.set({ y: 1.8 }); sh.set({ z: 0.7, y: 0.25, fade: 1 - ramp(t, t2 - 0.3, 0.4) });
    const p1 = t < t2, p2 = t >= t2 && t < t3, p3 = t >= t3;
    // trap 1: the array is not sorted; popping gives the order
    const bad = t >= c("six", 6) && t < c("popping", 11);
    HL.set({ cells: HEAP, tree: p2 || p3 ? 1 : 1 - ramp(t, c("popping", 11) - 0.2, 0.4), arr: p1 ? ramp(t, 0.1, 0.4) : 0, layout: p1 ? { ax: 0, gap: 1.3, ay: 1.0, w: 1.0, h: 1.0, cx: 0, top: 4.55, dy: 0.98, width: 5.6, w: 0.85, h: 0.85 } : p3 ? { cx: 0, width: 5.2 } : {},
      tint: p1 ? (bad ? { 3: P.error, 4: P.error } : {}) : p2 ? { 0: t >= c("check", 20) ? P.found : P.found } : t >= c("saves", 30) - 0.8 ? { 0: P.found, 2: P.found, 5: P.found } : { 5: P.amber },
      cordTint: p3 ? (t >= c("saves", 30) - 0.8 ? { 2: P.found, 5: P.found } : {}) : {}, refDist: 11 });
    pin(W, pBad, [(HL.AP(3, { ...HL.L, ax: 0, gap: 1.3 })[0] + HL.AP(4, { ...HL.L, ax: 0, gap: 1.3 })[0]) / 2, 1.9, 0.9], bad ? ramp(t, c("six", 6), 0.3) : 0, { refDist: 11 });
    ORD.forEach((v, i) => {
      const k = clamp(ramp(t, c("popping", 11) + 0.2 + i * 0.22, 0.4, E.outBack));
      ord[i].set({ x: (i - 2.5) * 1.3, y: 2.8, z: 0.2, fade: p1 ? k : 0, tint: P.found, tintK: 0.55, text: v, refDist: 11 });
    });
    // trap 2: min or max
    HR.set({ cells: MX, tree: p2 ? 1 : 0, arr: 0, tint: { 0: t >= c("check", 20) ? P.amber : P.error }, rings: p2 && t < c("check", 20) ? [{ i: 0, color: P.error }] : [], refDist: 11 });
    pin(W, pMin, [-3.0, 1.75, 0.4], p2 ? ramp(t, c("python", 15), 0.3) : 0, { refDist: 11 });
    pin(W, pMax, [3.0, 1.75, 0.4], p2 ? ramp(t, c("maxh", 17), 0.3) : 0, { refDist: 11 });
    // headers
    let html = "", edge = P.error;
    if (p1) { html = t < c("popping", 11) ? `${cap(P, "trap 1")}<div style="font-size:56px;font-weight:700;color:${P.error}">A heap is not sorted</div>` : `${cap(P, "trap 1, fixed")}<div style="font-size:56px;font-weight:700;color:${P.foundInk}">Pop to get the order</div>`; edge = t < c("popping", 11) ? P.error : P.found; }
    else if (p2) { html = t < c("check", 20) ? `${cap(P, "trap 2")}<div style="font-size:56px;font-weight:700;color:${P.error}">Min or max?</div>` : `${cap(P, "trap 2, fixed")}<div style="font-size:56px;font-weight:700;color:${P.foundInk}">Check which one you have</div>`; edge = t < c("check", 20) ? P.error : P.found; }
    else { const ok = t >= c("saves", 30) - 0.8; html = ok ? `${cap(P, "trap 3, fixed")}<div style="font-size:56px;font-weight:700;color:${P.foundInk}">Fix one short path</div>` : `${cap(P, "trap 3")}<div style="font-size:56px;font-weight:700;color:${P.error}">Re-sort every arrival <span>✗</span></div>`; edge = ok ? P.found : P.error; }
    head(cardHtml(P, html, { edge, bw: 3 }), 960, 96, ramp(t, c("notsorted", 1.5) - 0.3, 0.4) * (1 - ramp(t, t2 - 0.25, 0.2) + ramp(t, t2, 0.25)) * (1 - ramp(t, t3 - 0.25, 0.2) + ramp(t, t3, 0.25)));
    T.set({ x: -6.0, z: 1.9, face: 1, scale: 1.5, fade: 1 - ramp(t, t3 - 0.3, 0.3), refDist: 10 });
  }
  return { W, frame };
}
