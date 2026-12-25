// s09 "Spot a queue" (beat 9; lesson recognise.useWhen / notWhen and the three examples' titles):
// cards fly into "reach for a queue" (found green) and "not this" (ink, with what to use instead).
import { E, ramp, win, lerp, camRig, studio, eyebrow, tag, hud, text } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { belt, fair, cardCss } from "./fair.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Queues");
  const bd = backdrop(W, { z: -12 });
  const fr = fair(W, { stalls: [[-12, -7], [12, -8]] });
  const B = belt(W, { cx: 2.9, cz: -8.2 });
  const [e1, e2, e3] = D.examples;
  const YES = [["print jobs, tickets, messages", "jobs"], ["a grid, level by level", "level"], [e1, "e1"], [e2.replace("Implement ", ""), "e2"], [e3, "e3"]];
  const NO = [["undo: newest first", "stack", "undo"], ["most urgent first", "heap", "urgent"]];
  const hY = tag(W, "", { size: 48 }), hN = tag(W, "", { size: 48 });
  const cy = YES.map(([s]) => tag(W, `<div style="${cardCss(P, P.found, "padding:10px 26px")}"><span style="color:${P.foundInk};font-weight:800;margin-right:12px">✓</span><span style="font-size:46px;font-weight:600;color:${P.ink}">${s}</span></div>`, { size: 46 }));
  const cn = NO.map(([s, use]) => tag(W, `<div style="${cardCss(P, P.ink3, "padding:10px 26px")}"><span style="font-size:46px;font-weight:600;color:${P.ink}">${s}</span><span style="font-size:46px;color:${P.ink3}"> → </span><span style="font-family:'JetBrains Mono',monospace;font-size:48px;font-weight:700;color:${P.coralInk}">${use}</span></div>`, { size: 46 }));

  const cam = camRig([{ t: 0, pos: [0, 5.0, 12.5], look: [0, 3.0, -3.5] }, { t: 0.4, pos: [0.5, 4.8, 11.8], look: [0.2, 3.0, -3.5], d: 30 }]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.8, aperture: 0.0016, bloom: 0.55 }); bd.set(t, { glow: 0.5 }); fr.set(t, { glow: 0.6 });
    B.set(t, { curl: 1, cells: D.final.cells, front: D.final.front, back: D.final.back, frontOp: 1, backOp: 1, refDist: 12, idxOp: 0.6 });
    text(hY, `<div style="font-size:40px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${P.foundInk};background:${P.raised};border-radius:12px;padding:6px 18px">reach for a queue</div>`);
    text(hN, `<div style="font-size:40px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink2};background:${P.raised};border-radius:12px;padding:6px 18px">not this</div>`);
    hud(hY, 90, 160, ramp(t, 0.3, 0.4));
    hud(hN, 1830, 160, ramp(t, c("undo", 1e9) - 0.3, 0.4), { ax: -100 });
    const fly = (el, t0, x1, y1, ax) => {
      const k = ramp(t, t0, 0.6, E.outBack);
      hud(el, lerp(960, x1, k), lerp(600, y1, k), ramp(t, t0 - 0.05, 0.25), { ax: lerp(-50, ax, k), ay: 0, scale: lerp(1.15, 1, k) });
    };
    YES.forEach(([, k], i) => fly(cy[i], c(k, 1e9), 90, 250 + i * 118, 0));
    NO.forEach(([, , k], i) => fly(cn[i], c(k, 1e9), 1830, 250 + i * 118, -100));
  }
  return { W, frame: frame_ };
}
