// s10 "Spot it": the lesson's examples drop into the "reach for it" tray (found green): Concatenation of Array,
// Min Stack, Insert Delete GetRandom O(1); the recognise.notWhen cases drop into "not this" (error red):
// inserts in the middle, look up by name, exact size known.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, card } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { lift } from "./flats.js";
import { docked, cardHtml } from "./hudbits.js";
import { arc } from "./flats.js";

const YES = [["e1", "Concatenation of Array"], ["e2", "Min Stack"], ["e3", "Insert Delete GetRandom O(1)"]];
const NO = [["n1", "Inserts in the middle"], ["n2", "Look up by name"], ["n3", "Exact size known"]];
const TX = 2.85, ROWS = [-1.3, 0.1, 1.5];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Dynamic arrays");
  const bd = backdrop(W, { seed: 40 });
  const trays = [card(W, { edge: P.found }), card(W, { edge: P.error })];
  const trayL = [pill(W, "✔ reach for it", { size: 52, color: P.foundInk }), pill(W, "✘ not this", { size: 52, color: P.error })];
  const items = [...YES.map((y) => [...y, 0]), ...NO.map((n) => [...n, 1])];
  const cards = items.map(() => card(W, {}));
  const labels = items.map(([, s]) => tag(W, s, { size: 44, weight: 650, color: P.ink }));
  const when = docked(W);

  const cam = camRig([
    { t: 0, pos: [0, 6.6, 11.4], look: [0, 0, 1.6] },
    { t: 0.1, pos: [0, 7.6, 11.0], look: [0, 0, 0.8], d: 4 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.55, aperture: 0.0004, bloom: 0.4 }); lift(W, 1.4); bd.set(t, { cloudFade: 0.7 }); // no sun disc or window glow: with them the dark render goes blank (NaN in post)
    [-TX, TX].forEach((x, k) => {
      const tk = ramp(t, 0.1 + k * 0.2, 0.6, E.outBack);
      trays[k].set({ x, y: 0.03, z: 0.1, w: 5.0, h: 4.6, d: 0.06, rx: -Math.PI / 2, fade: clamp(tk), color: theme === "dark" ? "#6E655A" : "#D9CDB8", edge: k ? P.error : P.found });
      pin(W, trayL[k], [x, 0.05, -2.75], clamp(tk), { refDist: 11 });
    });
    items.forEach(([key, , side], i) => {
      // every card starts face down in the deck at the front (it shuffles gently), then is dealt into its tray
      const row = i % 3, k = ramp(t, c(key, 1e9) - 0.3, 0.9, E.inOut), x = side ? TX : -TX;
      const dk = ramp(t, 0.1 + i * 0.08, 0.5, E.outBack), sh = Math.sin(t * 2.2 + i * 1.3) * 0.12 * (1 - k);
      const deck = [sh, 0.12 + (5 - i) * 0.1, 3.3], dest = [x, 0.12, ROWS[row]];
      const p = arc(deck, dest, k, 2.2);
      const flip = Math.PI * clamp(k / 0.6);
      cards[i].set({ x: p[0], y: p[1], z: p[2], w: 4.5, h: 1.05, d: 0.08, rx: -Math.PI / 2 + Math.PI - flip, rz: (1 - k) * 0.08 * (i - 2.5), fade: clamp(dk), color: k < 0.5 ? (theme === "dark" ? "#A27A4E" : "#C9A170") : (theme === "dark" ? "#3E3934" : P.raised), edge: side ? P.error : P.found });
      pin(W, labels[i], [p[0], p[1] + 0.06, p[2]], clamp((k - 0.8) * 5), { refDist: 10.5 });
    });
    when(cardHtml(P, `<div style="font-size:52px;font-weight:650;color:${P.ink}">Length unknown, <span style="color:${P.foundInk}">adding at the end</span></div>`, { edge: P.found }), 960, 1010, win(t, c("dont", 1e9) - 0.2, c("not", 1e9) - 0.3, 0.4), { ay: -100 });
  }
  return { W, frame };
}
