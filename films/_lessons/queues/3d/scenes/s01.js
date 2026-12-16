// s01 "Twenty jobs, one printer" (beat 1, cold open; lesson hook): the school printer at the fair with 20 jobs in a row
// of 20 boxes (0-19). Job 1 prints, and the obvious fix slides the other 19 jobs one box left: 19 moves (code/examples.py
// printer.firstSlide). Tara arrives and asks for a lazier way. Crane up; title "Queues". The question stays open.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, card, bar, tara } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { fair, printer, cardCss, cap, mono, col } from "./fair.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Queues");
  const bd = backdrop(W, { z: -12 });
  const fr = fair(W, { stalls: [[-13, -7], [13, -8]], strings: [[[-14, 3.9, -4], [0, 3.3, -5], [14, 3.9, -4]]] });
  const N = D.printer.n, G = 0.82, X = (i) => -6.9 + i * G;
  const pr = printer(W);
  const boxes = [...Array(N)].map(() => bar(W, { w: G * 0.88, d: 0.8 }));
  const sheets = [...Array(N)].map(() => card(W, {}));
  const nums = [...Array(N)].map((_, i) => tag(W, String(i + 1), { font: "mono", size: 44, weight: 700, color: P.ink }));
  const idx = [...Array(N)].map((_, i) => tag(W, String(i), { font: "mono", size: 40, weight: 500, color: P.ink3 }));
  const box0 = tag(W, "box 0", { size: 46, weight: 650, color: P.coralInk, style: `background:${P.raised};border:3px solid ${P.coral};border-radius:14px;padding:4px 18px` });
  const moves = tag(W, "", { size: 48 });
  const title = tag(W, "", { size: 48 });
  const T = tara(W);

  const cam = camRig([
    { t: 0, pos: [-7.4, 3.0, 7.2], look: [-6.6, 1.0, 0] },
    { t: 0.3, pos: [-5.6, 3.3, 8.2], look: [-5.2, 0.9, 0], d: Math.max(2, c("row", 8) - 0.3) },
    { t: c("row", 8) - 0.2, pos: [1.0, 6.0, 18.2], look: [1.0, 0.5, 0], d: 2.6 },
    { t: c("tara", 25) - 0.6, pos: [6.6, 2.6, 7.6], look: [6.9, 1.0, 0.8], d: 2.0 },
    { t: c("there", 31) - 0.2, pos: [0, 9.5, 19.5], look: [0, 1.0, -2], d: 5 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.1, aperture: 0.0012, bloom: 0.45 }); bd.set(t, { glow: 0 }); fr.set(t, {});
    pr.set(t, { x: -9.0, z: 0, busy: win(t, c("finish", 14), c("finish", 14) + 2.5) });
    const fin = c("finish", 14), sl = c("slide", 16);
    const printK = ramp(t, fin, 1.2, E.inOut);
    // the slide: every other job moves one box left, in a wave, one move each
    const slideAt = (i) => sl + 0.25 + (i - 1) * 0.13;
    let moved = 0;
    for (let i = 0; i < N; i++) {
      const x = X(i);
      boxes[i].set({ x, z: 0, h: 0.14, fade: 1, color: i === 0 && win(t, c("box0", 10), fin + 1, 0.3) > 0.5 ? P.coral : (theme === "dark" ? "#4A4D55" : "#6A6F78") });
      pin(W, idx[i], [x, 0.05, 0.75], ramp(t, c("row", 8), 0.6), { refDist: 13, minPx: 52 });
      const drop = ramp(t, 0.15 + i * 0.06, 0.5, E.outBack);
      let sx = x, sy = 0.55 + (1 - drop) * 2.2, sz = -0.05, op = drop;
      if (i === 0) { sx = lerp(x, -9.0, printK); sy = lerp(0.55, 1.75, printK); sz = lerp(-0.05, -0.25, printK); op = drop * (1 - ramp(t, fin + 1.0, 0.3)); }
      else {
        const k = ramp(t, slideAt(i), 0.45, E.inOut); if (k > 0.5) moved++;
        sx = lerp(x, X(i - 1), k);
      }
      const red = i > 0 ? win(t, slideAt(i), slideAt(i) + 0.9, 0.2) : 0;
      sheets[i].set({ x: sx, y: sy, z: sz, w: 0.62, h: 0.86, d: 0.04, rx: -0.22, fade: op, color: col(red > 0.3 ? P.error : P.raised), edge: red > 0.3 ? P.error : P.edge });
      pin(W, nums[i], [sx, sy + 0.05, sz + 0.12], op, { refDist: 12 });
      if (red > 0.3) nums[i].style.color = "#fff"; else nums[i].style.color = P.ink;
    }
    pin(W, box0, [X(0), 1.5, 0.3], win(t, c("box0", 10), fin, 0.3), { refDist: 9, ay: -100 });
    const nMoves = t >= c("nineteen", 1e9) ? D.printer.firstSlide : moved;
    text(moves, `<div style="${cardCss(P, nMoves >= D.printer.firstSlide ? P.error : P.rule, "text-align:center")}">${cap(P, "moves")}${mono(nMoves, 84, nMoves >= D.printer.firstSlide ? P.error : P.ink)}</div>`);
    hud(moves, 1830, 280, win(t, sl, c("there", 1e9), 0.4), { ax: -100, ay: 0, scale: 1 + 0.08 * Math.sin(Math.PI * clamp((t - c("nineteen", 1e9)) / 0.5)) });
    // Tara
    const tk = ramp(t, c("tara", 25) - 1.2, 1.1, E.out);
    T.set({ x: lerp(X(N - 1) + 3.6, X(N - 1) + 1.1, tk), z: 0.9, fade: tk, hop: tk < 1 ? Math.abs(Math.sin(t * 9)) * 0.08 : 0.04 * Math.abs(Math.sin(t * 3)), face: -1, scale: 1.35, glow: 0.4 });
    text(title, `<div style="text-align:center"><div style="font-size:34px;font-weight:650;letter-spacing:0.14em;text-transform:uppercase;color:${P.ink2}">first in, first out</div><div style="font-family:Fraunces,Georgia,serif;font-size:132px;font-weight:600;letter-spacing:-0.02em;color:${P.ink};text-shadow:0 2px 24px ${theme === "dark" ? "rgba(0,0,0,.6)" : "rgba(255,255,255,.8)"}">Queues</div></div>`);
    hud(title, 960, 150, win(t, c("queue", 1e9), 1e9, 0.6), { ax: -50, ay: 0, scale: lerp(0.95, 1, ramp(t, c("queue", 1e9), 2, E.out)) });
  }
  return { W, frame: frame_ };
}
