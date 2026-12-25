// s07 "Plus one, or double?" (slow vs smart, code/examples.json add1 / dbl / big): 16 people from a 4-room flat.
// Left tower: Arjun's +1 rule, every arrival is a move -> 114 bricks, bursting through the 2n line (error red).
// Right tower: doubling -> 12 bricks, under the line (found green). Then 1,000 pushes: 499,500 vs 1,023; n²/2 vs 2n.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, keyed, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic, backdrop, sunDisc } from "./cine.js";
import { lift } from "./flats.js";
import { bricks, limitLine, brickColor } from "./flats.js";
import { counters, docked, cardHtml } from "./hudbits.js";
import D from "./data.js";

const BH = 0.1, LX = -2.2, RX = 2.2, TZ = 0.5;

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Dynamic arrays");
  const bd = backdrop(W, { seed: 37 });
  const sun = sunDisc(W);
  const tl = bricks(W, 120, { w: 1.3, d: 0.9 }), tr = bricks(W, 20, { w: 1.3, d: 0.9 });
  const line = limitLine(W, { size: 52 });
  const A = mkArjun(W), T = mkTara(W);
  const nameL = pill(W, "+1 room", { size: 52, color: P.indigo, font: "mono" }), nameR = pill(W, "×2", { size: 56, color: P.teal, font: "mono" });
  const cL = counters(W), cR = counters(W), big = docked(W);

  const r0 = c("right", 8) + 1.0, r1 = Math.max(r0 + 3, c("n114", 16) - 0.2);
  const prog = (t) => ramp(t, r0, r1 - r0, E.inOutSine) * 16;
  const at = (log, n) => (n < 1 ? 0 : log[Math.min(16, Math.floor(n)) - 1].copies);
  const atS = (log, n) => { const a = at(log, Math.floor(n)), b = at(log, Math.min(16, Math.floor(n) + 1)); return lerp(a, b, n - Math.floor(n)); };

  const cam = camRig([
    { t: 0, pos: [0, 2.6, 10.5], look: [0, 1.3, 0] },
    { t: 0.1, pos: [0, 2.8, 11.2], look: [0, 1.4, 0], d: r0 },
    { t: r0, pos: [0, 4.4, 15.5], look: [0, 3.0, 0], d: r1 - r0 + 1.2 },
    { t: c("twelve", 22) - 0.4, pos: [1.0, 3.6, 12.5], look: [1.2, 2.0, 0], d: 2 },
    { t: c("thousand", 26) - 0.4, pos: [0, 5.2, 17.5], look: [0, 3.4, 0], d: 2.4 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.7, aperture: 0.0005, bloom: 0.5 }); lift(W); sun.set({ k: 0.85, x: -24, y: 9, z: -70 }); bd.set(t, { cloudFade: 0.8, glow: 0.2 });
    const n = prog(t), ni = Math.floor(n + 1e-6);
    const l = atS(D.add1.log, n), r = atS(D.dbl.log, n);
    const rate = (log, v) => Math.abs(atS(log, prog(t + 1 / 30)) - v) * 30; // bricks a second: the top brick's drop shortens
    const over = l > 2 * n + 0.01;
    tl.set({ x: LX, z: TZ, count: l, rate: rate(D.add1.log, l), bh: BH, color: over ? P.error : brickColor(W) });
    tr.set({ x: RX, z: TZ, count: r, rate: rate(D.dbl.log, r), bh: BH, color: t > c("twelve", 1e9) ? P.found : brickColor(W) });
    line.set({ x0: LX - 1.2, x1: RX + 1.2, y: 2 * Math.max(n, 0.4) * BH, z: TZ, fade: ramp(t, c("race", 2), 0.5), label: `2n = ${2 * ni}`, refDist: 12 });
    pin(W, nameL, [LX, -0.05, TZ + 1.15], ramp(t, c("left", 4), 0.4), { refDist: 12 });
    pin(W, nameR, [RX, -0.05, TZ + 1.15], ramp(t, c("right", 6), 0.4), { refDist: 12 });
    A.set({ x: LX - 1.6, z: TZ + 0.9, face: 1, fade: 1, glow: 0.5, refDist: 10, nameOp: 1, hop: 0.08 * Math.max(0, Math.sin(t * 6)) * win(t, 0, c("race", 3), 0.2) });
    T.set({ x: RX + 1.6, z: TZ + 0.9, face: -1, fade: 1, glow: 0.5, refDist: 10, nameOp: 1 });
    const cop = win(t, r0 - 0.3, c("thousand", 1e9) - 0.2, 0.4);
    cL([["+1: boxes", Math.round(l), over ? P.error : P.amberInk]], cop, { x: 520, y: 170, minW: 300 });
    cR([["×2: boxes", Math.round(r), t > c("twelve", 1e9) ? P.foundInk : P.amberInk]], cop, { x: 1830, y: 170, minW: 300 });
    // a thousand people
    const bk = win(t, c("thousand", 1e9) - 0.1, 1e9, 0.5);
    const B = D.big, fmt = (v) => v.toLocaleString("en-US");
    big(cardHtml(P, `<div style="font-size:34px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3}">${fmt(B.n)} pushes from 1 slot</div>
      <div style="font-size:52px;font-weight:650;color:${P.ink};margin-top:6px"><span style="font-family:'JetBrains Mono',monospace;color:${P.indigo}">+1</span> &nbsp;<span style="font-family:'JetBrains Mono',monospace;font-size:76px;color:${P.error};opacity:${ramp(t, c("half", 1e9), 0.4).toFixed(2)}">${fmt(B.plus1)}</span> copies</div>
      <div style="font-size:52px;font-weight:650;color:${P.ink}"><span style="font-family:'JetBrains Mono',monospace;color:${P.teal}">×2</span> &nbsp;<span style="font-family:'JetBrains Mono',monospace;font-size:76px;color:${P.foundInk};opacity:${ramp(t, c("dblk", 1e9), 0.4).toFixed(2)}">${fmt(B.dbl)}</span> copies</div>
      <div style="font-size:46px;color:${P.ink2};margin-top:6px;opacity:${ramp(t, c("nsq", 1e9), 0.4).toFixed(2)}"><span style="color:${P.error}">about n²/2</span> &nbsp;vs&nbsp; <span style="color:${P.foundInk}">under 2n</span></div>`, { pad: "16px 44px" }), 960, 120, bk);
  }
  return { W, frame };
}
