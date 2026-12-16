// s04 "Spot a window": lesson.json recognise.useWhen (contiguous, subarray, substring; a given size; longest or
// shortest stretch where a rule holds) and the counterexample (two numbers anywhere in a sorted array → two pointers).
import { E, ramp, win, lerp, camRig, studio, eyebrow, tag, hud, pin, tile, card, pointer, note } from "./lib.js";

const WORDS = [
  { k: "contiguous", html: "contiguous" },
  { k: "subarray", html: "subarray" },
  { k: "substring", html: "substring" },
  { k: "size", html: "k consecutive days" },
  { k: "longest", html: "longest / shortest stretch<br><span style='font-size:0.7em;opacity:0.75'>where a rule holds</span>" },
];
const SORTED = [1, 3, 4, 6, 8, 9, 11], SX = (i) => 30 + (i - 3) * 1.28;

export default function create({ canvas, overlay, theme, info }) {
  const W = studio({ canvas, overlay, theme });
  const P = W.P, cue = info.cues, D = info.dur;
  const brow = eyebrow(W, info.index, info.title);
  const ask = tag(W, "When do you reach for a window?", { size: 64, weight: 600, color: P.ink });
  const cards = WORDS.map(() => card(W, { edge: P.coral }));
  const labels = WORDS.map((w) => tag(W, w.html, { size: 50, weight: 600, color: P.ink, style: "text-align:center" }));
  const listen = note(W, "listen for…", { size: 62, color: P.coralInk });

  const tiles = SORTED.map((n) => tile(W, String(n)));
  const lo = pointer(W, "lo", P.teal, { flat: true }), hi = pointer(W, "hi", P.indigo);
  const notThis = tag(W, `<span style="color:${P.error}">✕</span>&nbsp; not a window: the two numbers aren't next to each other`, { size: 44, weight: 500, color: P.ink2 });
  const tp = tag(W, "→ two pointers", { font: "hand", size: 84, color: P.coralInk });

  // cards sit in a gentle arc
  const POS = [[-4.3, 3.0, 0], [0, 3.0, 0], [4.3, 3.0, 0], [-2.6, 1.15, 0.6], [2.9, 1.15, 0.6]];
  const pos = (i) => POS[i];
  const cam = camRig([
    { t: 0, pos: [-1.2, 3.8, 15.5], look: [0, 2.0, 0] },
    { t: 0.5, pos: [0.6, 3.6, 13.8], look: [0, 2.0, 0], d: 6 },
    { t: cue.not - 0.6, pos: [30, 4.6, 12.5], look: [30, 1.3, 0], d: 2.6 },
  ]);

  function frame_(t) {
    const c = cam(t); W.look(c.pos, c.look);
    brow(t, D);
    hud(ask, 960, 210, win(t, 0.3, cue.listen ?? 1e9, 0.4), { ax: -50, ay: -50 });
    hud(listen, 960, 175, win(t, cue.listen ?? 1e9, cue.not ?? 1e9, 0.4), { ax: -50, ay: -50 });
    WORDS.forEach((w, i) => {
      const k = ramp(t, cue[w.k] ?? 1e9, 0.7, E.outBack), out = 1 - ramp(t, cue.not ?? 1e9, 0.6);
      const [x, y, z] = pos(i);
      const wpx = i === 4 ? 4.6 : i === 3 ? 4.4 : 3.3;
      cards[i].set({ x, y: lerp(y - 1.2, y, k), z, w: wpx, h: i === 4 ? 1.35 : 0.95, d: 0.12, ry: 0, rx: -0.06, fade: k * out });
      pin(W, labels[i], [x, lerp(y - 1.2, y, k), z + 0.1], k * out, { refDist: 13 });
    });

    const tk = (i) => ramp(t, (cue.not ?? 1e9) + 0.2 + i * 0.08, 0.6, E.outBack);
    SORTED.forEach((n, i) => tiles[i].set({ x: SX(i), y: lerp(-1.4, 0, tk(i)), fade: tk(i), tint: P.indigo, tintK: (i === 0 || i === 6) ? 0.1 * ramp(t, cue.pointers ?? 1e9, 0.5) : 0 }));
    const pk = ramp(t, cue.anywhere ?? 1e9, 0.5);
    lo.set({ x: SX(0), z: 1.5, fade: pk });
    hi.set({ x: SX(6), z: -1.25, h: 2.6, fade: pk });
    hud(notThis, 960, 930, win(t, cue.apart ?? 1e9, 1e9, 0.4), { ax: -50, ay: -50 });
    pin(W, tp, [30, 3.2, 0], win(t, cue.pointers ?? 1e9, 1e9, 0.4), { refDist: 12, scale: lerp(0.9, 1, ramp(t, cue.pointers ?? 1e9, 0.5, E.outBack)) });
  }
  return { W, frame: frame_ };
}
