// s03 "The ticket counter" (beat 3, the idea in the world; lesson mentalModel.metaphor):
// Arjun's ticket counter: newcomers take the next seat of a bench (1-6), the board says "Now serving seat 1"; the
// first person leaves and nobody else gets up; Arjun flips the board to seat 2. A bench has an end (the 7th villager
// finds no seat). Then the sushi stall's 6-spot belt that loops (after spot 5 comes spot 0), showing the lesson's
// picture (8 3 _ 2 7 5, front 3, back 1): the emptied spot 2 is the next one used; the two markers rise; the click.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, arjun, tara, tile } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { belt, fair, booth, bench, folk, cardCss, K } from "./fair.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Queues");
  const bd = backdrop(W, { z: -13 });
  const fr = fair(W, { stalls: [[-13, -8], [15, -9]], strings: [[[-12, 3.9, -4], [2, 3.3, -5], [16, 3.9, -4]]] });
  const BX = 10; // the sushi stall's belt, to the right of the counter
  const B = belt(W, { cx: BX, cz: -1.9 });
  const bo = booth(W), BN = 6, bn = bench(W, BN, { x0: -2.0, z: 1.2, gap: 1.05 });
  const ppl = folk(W, 7, 1);
  const A = arjun(W), Tt = tara(W);
  const nope = tag(W, "no seat 7", { size: 46, weight: 650, color: P.error, style: `background:${P.raised};border:3px solid ${P.error};border-radius:14px;padding:4px 18px` });
  const spotNote = tag(W, "after 5 comes 0", { size: 48, weight: 650, color: P.coralInk, style: `background:${P.raised};border:3px solid ${P.coral};border-radius:14px;padding:4px 18px` });
  const nextP = tile(W, "", { w: 1.06, h: 0.42, d: 1.06, size: 84 });
  const click = tag(W, "", { size: 48 });

  const cam = camRig([
    { t: 0, pos: [-1.0, 3.4, 10.5], look: [-0.6, 1.2, 0] },
    { t: 0.3, pos: [0.2, 3.2, 9.6], look: [0.0, 1.1, 0.4], d: Math.max(2, c("leave", 9) - 0.3) },
    { t: c("arjun", 15) - 0.4, pos: [-2.2, 2.5, 7.4], look: [-3.4, 1.4, 0.2], d: 1.8 },
    { t: c("end", 22) - 0.3, pos: [2.4, 2.8, 8.6], look: [3.6, 0.9, 1.0], d: 8.91 },
    { t: c("sushi", 25) - 0.3, pos: [BX, 6.4, 13.6], look: [BX, 0.9, 0.2], d: 5.56 },
    { t: c("markers", 40) - 0.5, pos: [BX + 0.4, 6.0, 13.0], look: [BX, 1.0, 0.1], d: 2.2 },
  ]);
  // arrival times: six villagers take seats 1-6 in order in the first seconds, the seventh finds no seat
  const arr = [...Array(7)].map((_, i) => 0.15 + i * 0.55);
  const S = D.shape;

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.15, aperture: 0.0012, bloom: 0.45 }); bd.set(t, { glow: 0.1 }); fr.set(t, { glow: 0.05 });
    const serve2 = t >= c("two", 1e9);
    bo.set(t, { x: -4.2, z: 0.2, ry: 0.35, n: serve2 ? 2 : 1, flip: ramp(t, c("two", 1e9), 0.4, E.outBack), boardOp: 1 - ramp(t, c("sushi", 1e9) + 1, 0.5) });
    A.set({ x: -2.95, z: 0.75, fade: 1, scale: 1.35, hop: 0.1 * Math.abs(Math.sin(t * 6)) * win(t, c("arjun", 1e9), c("arjun", 1e9) + 2.2), glow: 0.4 });
    // villagers walk in and sit; person 1 leaves after their ticket; nobody else moves
    const leaveT = c("leave", 10), away = 1 - ramp(t, c("sushi", 25) - 0.4, 0.6);
    bn.set(t, { fade: away });
    ppl.forEach((p, i) => {
      const k = ramp(t, arr[i], 0.9, E.out);
      if (i < BN) {
        const x = bn.X(i), out = ramp(t, leaveT + 0.2, 2.2, E.inOut) * (i === 0 ? 1 : 0);
        p.set({ x: lerp(x + 5, x, k) - out * 4.5, y: 0.5 * k * (1 - Math.min(1, out * 4)), z: 1.2 + out * 1.6, fade: away * k * (1 - ramp(t, leaveT + 1.6, 0.8) * (i === 0 ? 1 : 0)), hop: (k < 1 || (out > 0 && out < 1)) ? Math.abs(Math.sin(t * 9)) * 0.07 : 0, face: out > 0 ? -1 : 1, scale: 1.15 });
      } else {
        // the seventh arrives as the bench runs out
        const k7 = ramp(t, c("end", 22) - 0.6, 1.0, E.out);
        p.set({ x: lerp(bn.X(5) + 5, bn.X(5) + 1.4, k7), z: 1.8, fade: k7 * away, hop: k7 < 1 ? Math.abs(Math.sin(t * 9)) * 0.07 : 0.05 * Math.abs(Math.sin(t * 3)), face: -1, scale: 1.15 });
      }
    });
    pin(W, nope, [bn.X(5) + 1.4, 1.9, 1.8], win(t, c("end", 22) + 0.3, c("sushi", 25) - 0.2, 0.3), { refDist: 9 });
    Tt.set({ x: 1.0, z: 3.2, fade: 0 });

    // the sushi belt: a loop of 6 spots (the lesson's picture), already in its ring form
    const bk = ramp(t, c("sushi", 25) - 0.4, 0.8);
    const spotK = (j) => ramp(t, c("six", 27) + j * 0.15, 0.5, E.outBack);
    const glow = (j) => (j === 5 ? win(t, c("after5", 30), c("after5", 30) + 2.2, 0.3) : j === 0 ? win(t, c("after5", 30) + 0.7, c("after5", 30) + 2.6, 0.3) : 0);
    const slot = [...Array(K)].map((_, j) => ({ padOp: 1, padEdge: glow(j) > 0.5 ? P.coral : undefined, idxOp: spotK(j), idxColor: glow(j) > 0.5 ? P.coralInk : undefined }));
    const plate = S.cells.map((_, j) => ({ op: spotK(j), lift: (1 - spotK(j)) * 1.2 }));
    B.set(t, { curl: 1, fade: bk, cells: S.cells, plate, slot, idxOp: 1, refDist: 12,
      front: S.front, back: S.back, frontOp: ramp(t, c("front", 40) - 0.2, 0.5, E.outBack), backOp: ramp(t, c("back", 42) - 0.2, 0.5, E.outBack) });
    const a5 = B.pos(5.5, 1, 2.2);
    pin(W, spotNote, [a5.x, 0.6, a5.z], win(t, c("after5", 30), c("emptied", 34) - 0.2, 0.3), { refDist: 12 });
    // the spot just emptied (2) is the next one a new plate can use
    const p2 = B.pos(2, 1), nk = win(t, c("emptied", 34), c("markers", 40) - 0.2, 0.4);
    nextP.set({ x: p2.x, y: 0.16 + 0.9 + 0.12 * Math.sin(t * 4), z: p2.z, ry: -p2.a, fade: nk * 0.6, tint: P.found, tintK: 0.5, edge: P.found, refDist: 12, text: "" });
    // the click
    text(click, `<div style="${cardCss(P, P.coral, "text-align:center")}"><div style="font-size:60px;font-weight:700;color:${P.ink}">Nobody moves. Only the markers do.</div></div>`);
    hud(click, 960, 112, win(t, c("markers", 40) - 0.2, 1e9, 0.4), { ax: -50, ay: 0, scale: lerp(0.92, 1, ramp(t, c("markers", 40), 0.5, E.outBack)) });
  }
  return { W, frame: frame_ };
}
