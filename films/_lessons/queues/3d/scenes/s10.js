// s10 "Dusk at the fair" (beat 10, recap + self-test). Lanterns glow. Three recap lines with the array, stack and
// queue cards. Then the full belt (trace's last frame: 3 7 2 9 5 8, front 1, back 0); Tara asks: dequeue once, then
// enqueue 6. A held pause; then 7 is served (front → 2) and 6 takes slot 1 (back → 1) (code/examples.py selftest).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, card, tile, tara } from "./lib.js";
import { cinematic, backdrop, sunDisc } from "./cine.js";
import { belt, fair, cardCss, cap, mono, K, col } from "./fair.js";
import D from "./data.js";

const LINES = [["fifo", "A queue: first in, first out."], ["front", "front leaves next; back takes the newcomer."], ["wrap", "Both wrap 5 → 0: every step is O(1)."]];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Queues");
  const bd = backdrop(W, { z: -12 });
  const fr = fair(W, { stalls: [[-11, -6], [-6.5, -8.5], [7, -8.5], [11.5, -6]], strings: [[[-13, 3.8, -4], [0, 3.2, -5], [13, 3.8, -4]], [[-12, 3.4, -1], [0, 2.9, -1.6], [12, 3.4, -1]]] });
  const sun = sunDisc(W);
  const ST = D.selftest, S0 = ST.start;
  const B = belt(W, { cx: 0, cz: 0.6 });
  const lines = LINES.map(([, s], i) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:20px">${i + 1}</span>${s}`, { size: 48, weight: 600, color: P.ink, style: `background:${theme === "dark" ? "rgba(18,17,16,.78)" : "rgba(250,250,249,.88)"};padding:8px 22px;border-radius:14px` }));
  const TOOLS = ["array", "stack", "queue"];
  const CX = (i) => (i - 1) * 2.7, CZ = 8.6;
  const cards = TOOLS.map(() => card(W, { edge: P.coral }));
  const cardL = TOOLS.map((s) => tag(W, s, { font: "mono", size: 46, weight: 700, color: P.ink, style: `background:${P.raised};border:3px solid ${P.coral};border-radius:12px;padding:2px 16px` }));
  const T = tara(W);
  const six = tile(W, "6", { w: 1.06, h: 0.42, d: 1.06, size: 84, weight: 700 });
  const seven = tile(W, String(ST.served), { w: 1.06, h: 0.42, d: 1.06, size: 84, weight: 700 });
  const q = tag(W, "", { size: 48 }), ans = tag(W, "", { size: 48 });

  const tq = c("tara", 22), pz = c("pause", 28), a0 = c("seven", 32);
  const cam = camRig([
    { t: 0, pos: [0, 6.6, 19.5], look: [0, 1.5, 4.6] },
    { t: 0.4, pos: [0.5, 6.4, 18.8], look: [0.2, 1.5, 4.8], d: Math.max(2, tq - 1.2) },
    { t: tq - 0.8, pos: [-1.6, 8.0, 15.8], look: [-0.4, 0.3, 3.6], d: 2.0 },
    { t: a0 - 0.3, pos: [0.4, 8.6, 16.0], look: [0, 0.2, 3.6], d: 2.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 8, E.inOutSine);
    W.mood({ sun: 0.85 - 0.25 * dusk, storm: 0.1 * dusk, aperture: 0.001, bloom: 0.6 + 0.3 * dusk }); bd.set(t, { glow: 0.6 + 0.4 * dusk }); fr.set(t, { glow: 0.7 + 0.3 * dusk });
    sun.set({ k: 0.8 * (1 - 0.6 * dusk), x: -16, y: 3.2, z: -70 });
    // recap lines and the three tool cards
    const recapOut = 1 - ramp(t, tq - 0.6, 0.5);
    LINES.forEach(([k], i) => hud(lines[i], 90, 150 + i * 92, win(t, c(k, 1e9), 1e9, 0.4) * recapOut));
    TOOLS.forEach((_, i) => {
      const k = ramp(t, 0.3 + i * 0.2, 0.6, E.outBack), f = ramp(t, [c("fifo", 2), c("front", 6), c("wrap", 10)][i] - (i === 2 ? 0 : 0), 0.6);
      const x = CX(i), z = CZ;
      cards[i].set({ x, y: 0.06, z, w: 1.9, h: 1.0, d: 0.06, rx: -Math.PI / 2, fade: k * recapOut, color: col(f > 0.5 ? P.raised : P.stone) });
      pin(W, cardL[i], [x, 0.12, z], f * recapOut, { refDist: 12 });
    });
    // the self-test on the full belt
    const bOn = ramp(t, 0.2, 0.8);
    const deq = ramp(t, a0, 1.0, E.inOut), enq = ramp(t, c("six", a0 + 3), 0.6, E.outBack);
    const cells = S0.cells.slice(); if (deq > 0.02) cells[S0.front] = null;
    const plate = cells.map((_, j) => (j === ST.after_enqueue.back && enq > 0.98 ? { tint: P.found, tintK: 0.45 } : {}));
    B.set(t, { curl: 1, fade: bOn, cells, plate, front: lerp(S0.front, ST.after_dequeue.front, ramp(t, c("front2", a0 + 1.5) - 0.3, 0.6)), back: lerp(S0.back, ST.after_enqueue.back, ramp(t, c("back1", a0 + 5) - 0.3, 0.6)), frontOp: 1, backOp: 1, refDist: 12, idxOp: 1 });
    const p1 = B.pos(S0.front, 1);
    seven.set({ x: p1.x - 2.4 * deq, y: 0.16 + 2.0 * Math.sin(Math.PI * 0.5 * deq), z: p1.z + 0.8 * deq, ry: -p1.a, fade: bOn * (deq > 0.001 ? 1 - ramp(t, a0 + 0.7, 0.4) : 1) * (t >= a0 - 0.05 ? 1 : 0), refDist: 12 });
    // Tara holds plate 6, then it drops into slot 1
    const tp = B.pos(1.4, 1, 3.4);
    T.set({ x: tp.x - 0.3, z: tp.z + 0.4, fade: win(t, tq - 0.8, 1e9, 0.5), scale: 1.3, glow: 1, hop: 0.06 * Math.abs(Math.sin(t * 5)) * win(t, tq, tq + 1.5) });
    const sx = lerp(tp.x + 0.4, p1.x, enq), sz = lerp(tp.z + 0.5, p1.z, enq), sy = lerp(1.2, 0.16, enq) + Math.sin(Math.PI * enq) * 0.8;
    six.set({ x: sx, y: sy, z: sz, ry: -p1.a * enq, fade: win(t, tq - 0.2, 1e9, 0.4), scale: lerp(0.8, 1, enq), refDist: 12, tint: enq > 0.98 ? (theme === "dark" ? "#24402F" : "#CDE5D3") : (theme === "dark" ? "#2A2825" : "#E3DED4"), tintK: 1 });
    // the question, the pause, the answer
    const paused = t >= pz && t < a0;
    text(q, `<div style="${cardCss(P, paused ? P.coral : P.rule, "text-align:center")}">${cap(P, paused ? "pause and work it out" : "self-test", paused ? P.coralInk : undefined)}${mono("dequeue, then enqueue 6", 58, P.ink)}<div style="font-size:46px;font-weight:600;color:${P.ink2}">where are front and back?</div></div>`);
    hud(q, 1840, 60, win(t, tq + 0.4, a0 + 0.2, 0.4), { ax: -100, ay: 0, scale: paused ? 1 + 0.02 * Math.sin((t - pz) * 4) : 1 });
    text(ans, `<div style="${cardCss(P, P.found, "text-align:center")}">${mono(`${ST.served} served · `, 60, P.ink)}${mono(`front ${ST.after_dequeue.front}`, 60, P.teal)}${mono(" · ", 60, P.ink3)}${mono(`back ${ST.after_enqueue.back}`, 60, P.indigo)}</div>`);
    hud(ans, 1840, 60, win(t, c("back1", a0 + 5), 1e9, 0.4), { ax: -100, ay: 0, scale: lerp(0.92, 1, ramp(t, c("back1", 1e9), 0.5, E.outBack)) });
  }
  return { W, frame: frame_ };
}
