// s11 "Your turn" (beat 11): end card over the lantern-lit belt at dusk. "Step through it yourself" and the Stage
// track the site's handoff button opens: Circular queue.
import { E, ramp, win, lerp, camRig, studio, eyebrow, tag, hud, text } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { belt, fair, cardCss } from "./fair.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, DUR = info.dur;
  const brow = eyebrow(W, info.index, info.title, "Queues");
  const bd = backdrop(W, { z: -12 });
  const fr = fair(W, { stalls: [[-11, -6], [-6.5, -8.5], [7, -8.5], [11.5, -6]], strings: [[[-13, 3.8, -4], [0, 3.2, -5], [13, 3.8, -4]], [[-12, 3.4, -1], [0, 2.9, -1.6], [12, 3.4, -1]]] });
  const B = belt(W, { cx: 0, cz: 0.6 });
  const ST = D.selftest.after_enqueue;
  const end = tag(W, `<div style="text-align:center;${cardCss(P, P.coral, "padding:30px 70px")}"><div style="font-size:104px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Step through it yourself</div>
    <div style="font-size:50px;color:${P.ink2};margin-top:12px">on the stage: <span style="font-weight:700;color:${P.ink}">Circular queue</span></div></div>`, { size: 48 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:48px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 48, style: `background:${theme === "dark" ? "rgba(18,17,16,.7)" : "rgba(250,250,249,.85)"};padding:6px 20px;border-radius:12px` });
  const cam = camRig([{ t: 0, pos: [0.4, 8.6, 16.0], look: [0, 0.2, 3.6] }, { t: 0.2, pos: [0, 10.5, 19.5], look: [0, 0.6, 2.4], d: 6 }]);
  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.5, storm: 0.15, aperture: 0.001, bloom: 0.9 }); bd.set(t, { glow: 1 }); fr.set(t, { glow: 1 });
    B.set(t, { curl: 1, cells: ST.cells, front: ST.front, back: ST.back, frontOp: 1 - ramp(t, 0.1, 0.5), backOp: 1 - ramp(t, 0.1, 0.5), refDist: 12, idxOp: 0.6 });
    hud(end, 960, 470, ramp(t, 0.2, 0.6), { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, 0.2, 0.7, E.outBack)) });
    hud(mark, 960, 930, ramp(t, 0.8, 0.6), { ax: -50, ay: 0 });
  }
  return { W, frame: frame_ };
}
