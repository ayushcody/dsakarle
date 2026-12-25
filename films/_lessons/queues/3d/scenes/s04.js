// s04 "Front and back" (beat 4, name it): match-cut from the sushi belt (s03's last shot) to the lesson page's picture.
// The ring straightens into six boxes labelled "line", slots 0-5, values 8 3 _ 2 7 5 (lesson.json shape), teal front on
// slot 3, indigo back on slot 1. enqueue / dequeue dock at the top; the order arc 3→4→5→0→1 draws over the row to show
// that back has "wrapped past the end" (the shape's callout).
import { E, ramp, win, lerp, camRig, studio, eyebrow, tag, hud, pin, text, line } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { belt, fair, cardCss, mono, K } from "./fair.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Queues");
  const bd = backdrop(W, { z: -12 });
  const fr = fair(W, { stalls: [[-12, -7], [-7, -9], [7.5, -9], [12, -7]], strings: [[[-13, 3.8, -5], [0, 3.2, -6], [13, 3.8, -5]]] });
  const B = belt(W, { cx: 0, cz: 0 });
  const S = D.shape;
  const word = tag(W, "", { size: 48 });
  const callF = tag(W, "leaves first", { size: 46, weight: 650, color: P.teal, style: `background:${P.raised};border:3px solid ${P.teal};border-radius:14px;padding:4px 18px` });
  const callW = tag(W, "wrapped past the end", { size: 46, weight: 650, color: P.coralInk, style: `background:${P.raised};border:3px solid ${P.coral};border-radius:14px;padding:4px 18px` });
  // the line's order, oldest first: slots 3, 4, 5, then over the top back to 0 and 1
  // a floor path in front of the row: along 3→4→5, out round the end, and back in at 0→1
  const X = (i) => (i - 2.5) * B.gap, Y = 0.08, Z = 1.6;
  const arc = line(W, [[X(3), Y, Z], [X(4), Y, Z], [X(5), Y, Z], [X(5) + 0.9, Y, Z + 0.9], [X(2.5), Y, Z + 1.9], [X(0) - 0.9, Y, Z + 0.9], [X(0), Y, Z], [X(1), Y, Z]], { color: P.coral, r: 0.07, seg: 220 });

  const cam = camRig([
    { t: 0, pos: [0, 9.2, 15.6], look: [0, 0.2, 3.0] },
    { t: c("straighten", 3) - 0.2, pos: [0, 4.4, 12.2], look: [0, 0.9, 0.3], d: 2.6 },
    { t: c("front", 9) - 0.3, pos: [1.6, 4.2, 11.8], look: [1.0, 1.0, 0.4], d: 2.2 },
    { t: c("back", 13) - 0.3, pos: [-1.6, 4.2, 11.8], look: [-1.0, 1.0, 0.4], d: 2.2 },
    { t: c("enqueue", 16) - 0.4, pos: [0, 4.6, 12.8], look: [0, 1.0, 0.3], d: 2.2 },
    { t: c("wrapped", 22) - 1.4, pos: [0, 5.4, 13.6], look: [0, 0.9, 1.2], d: 2.2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, aperture: 0.0008, bloom: 0.45 }); bd.set(t, { glow: 0.15 }); fr.set(t, { glow: 0.1 });
    const curl = 1 - ramp(t, c("straighten", 3), 2.4, E.inOutSine);
    const rowK = ramp(t, c("row", 6) - 0.2, 0.6);
    const slot = [...Array(K)].map((_, j) => ({ idxOp: ramp(t, c("row", 6) + j * 0.12 - 0.3, 0.4) }));
    const plate = S.cells.map((_, j) => ({
      tint: j === S.front ? P.teal : j === S.back ? P.indigo : undefined,
      tintK: j === S.front ? 0.35 * ramp(t, c("oldest", 11), 0.5) : j === S.back ? 0.35 * ramp(t, c("newest", 14), 0.5) : 0,
    }));
    B.set(t, { curl, cells: S.cells, plate, slot, idxOp: 1, labelOp: rowK, refDist: 13,
      front: S.front, back: S.back, frontOp: ramp(t, c("front", 9) - 0.2, 0.5, E.outBack) + (t < c("straighten", 3) ? 1 : 0), backOp: ramp(t, c("back", 13) - 0.2, 0.5, E.outBack) + (t < c("straighten", 3) ? 1 : 0) });
    // callouts on the objects they name
    const fp = B.pos(S.front, curl, 1.9);
    pin(W, callF, [fp.x, 0.05, fp.z], win(t, c("oldest", 11), c("enqueue", 18) - 0.3, 0.4), { refDist: 13 });
    const p0 = B.pos(0, curl);
    pin(W, callW, [X(2.5), 0.1, Z + 1.9], win(t, c("wrapped", 22), 1e9, 0.4), { refDist: 13, ay: 0, dy: 14 });
    arc.draw(ramp(t, c("look", 20) - 0.2, Math.max(1.2, c("wrapped", 22) - c("look", 20) + 0.6), E.inOut), win(t, c("look", 20) - 0.3, 1e9, 0.3));
    // enqueue / dequeue, docked top centre
    const deq = t >= c("dequeue", 1e9);
    text(word, `<div style="${cardCss(P, deq ? P.teal : P.indigo, "text-align:center")}">${mono(deq ? "dequeue" : "enqueue", 64, deq ? P.teal : P.indigo)}<div style="font-size:44px;font-weight:600;color:${P.ink2};margin-top:2px">${deq ? "leave from the front" : "join at the back"}</div></div>`);
    hud(word, 960, 1000, win(t, c("enqueue", 1e9) - 0.1, c("look", 1e9) - 0.4, 0.4), { ax: -50, ay: -100, scale: lerp(0.94, 1, ramp(t, deq ? c("dequeue") : c("enqueue"), 0.4, E.outBack)) });
  }
  return { W, frame: frame_ };
}
