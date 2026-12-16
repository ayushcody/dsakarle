// s08 "The other track": the Stage's k-th largest track, all 16 frames (data.js kth.frames): the stream 3 2 3 1 2 4 5 5 6
// on a row at the top (the number being pushed in coral, used ones dimmed); a min-heap below (tree + array) that never
// keeps more than k = 4: when a fifth gets in, the smallest pops out (amber, flying off). It ends holding 4 5 5 6; the
// root 4 is the 4th largest (found green).
import { E, ramp, win, lerp, clamp, camRig, pin, pill, tara as mkTara } from "./lib.js";
import { setup, room, corkboard, shelf, heapView, pcard, counters, docked, cardHtml, cap, arc } from "./clinic.js";
import D from "./data.js";

const K = D.kth, F = K.frames, SG = 1.05, SX = (i) => (i - 4) * SG;

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 35 });
  const rm = room(W), cork = corkboard(W, { w: 10.4, h: 5.2 });
  const H = heapView(W, 5, { top: 3.75, dy: 1.25, width: 5.2, w: 0.95, h: 0.95, size: 76 });
  const stream = K.nums.map(() => pcard(W, { w: 0.82, h: 0.82, d: 0.15, size: 64 }));
  const pK = pill(W, `k = ${K.k}`, { size: 52, color: P.coralInk, font: "mono" });
  const pAns = pill(W, "the 4th largest", { size: 50, color: P.foundInk });
  const cnt = counters(W), title = docked(W);
  const T = mkTara(W, { lantern: false });

  const t1 = c("fourth", 2) + 0.4, t2 = c("end", 16) - 0.4;
  const FT = [0.2, 0.8, ...[...Array(13)].map((_, k) => lerp(t1, t2, k / 12)), c("end", 16)]; // first card up within 1 s
  const fAt = (t) => { let f = 0; FT.forEach((ft, i) => { if (t >= ft) f = i; }); return f; };
  const cam = camRig([
    { t: 0, pos: [0, 3.5, 13.6], look: [0, 3.1, 0] },
    { t: 0.1, pos: [0, 3.4, 13.0], look: [0, 3.1, 0], d: 6 },
    { t: c("end", 16) - 0.3, pos: [0, 3.2, 12.4], look: [0, 3.05, 0], d: 2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.65, aperture: 0.0004, bloom: 0.45 }); bd.set(t, { cloudFade: 0.6 });
    rm.set({ z: -3, glow: 0.55 });
    cork.set({ y: 0.7, h: 5.4 });
    const f = fAt(t), fr = F[f], pf = f > 0 ? F[f - 1] : fr, since = t - FT[f];
    const ROLE = { focus: P.coral, visited: null, discarded: null };
    K.nums.forEach((v, i) => {
      const r = fr.stream[String(i)], used = r === "visited" || r === "discarded";
      stream[i].set({ x: SX(i), y: 4.85, z: 0, fade: clamp(ramp(t, 0.05 + i * 0.05, 0.4, E.outBack)) * (used ? 0.45 : 1), tint: r === "focus" ? P.coral : null, tintK: 0.55, text: v, refDist: 12 });
    });
    const lift = {}; if (fr.at === "push") lift[fr.cells.length - 1] = 1.0 * (1 - E.out(clamp(since / 0.4)));
    const tint = {}; if (fr.at === "done" || t >= c("holds", 18)) { tint[0] = P.found; } else if (fr.cells.length) tint[0] = fr.at === "pop" ? P.amber : null;
    const popped = fr.at === "pop" ? Math.min(...pf.cells) : null;
    const pk = clamp(since / 0.6), q = arc(H.TP(0), [6.5, 1.0, 0], pk, 0.6);
    H.set({ cells: fr.cells, arr: 0, lift, tint, refDist: 12, extra: popped !== null && pk < 1 ? { v: popped, x: q[0], y: q[1], z: 0.4, tint: P.amber, fade: 1 - pk } : null });
    pin(W, pK, [-4.2, 2.6, 0.3], ramp(t, c("four", 6), 0.4), { refDist: 12 });
    pin(W, pAns, [H.TP(0)[0] + 0.7, H.TP(0)[1], 0.3], ramp(t, c("answer", 19), 0.4), { refDist: 12, ax: 0 });
    cnt([["heap size", fr.cells.length, fr.cells.length > K.k ? P.error : P.ink]], ramp(t, c("keep", 4), 0.4), { y: 330, vsize: 72 });
    title(cardHtml(P, `${cap(P, "another stage track")}<div style="font-size:56px;font-weight:700;color:${P.ink}">K-th largest</div>`), 960, 880, win(t, 0.3, c("fifth", 9), 0.4));
    T.set({ x: -5.8, z: 1.9, face: 1, scale: 1.5, fade: 1, refDist: 10 });
  }
  return { W, frame };
}
