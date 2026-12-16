// s04 "Name it": Tara's hand (2 4 7 9, key 5, then 3) floats over the desk, then flattens into the lesson page's
// picture (topic "shape", data.js shape): nums = 2 4 7 9 _ 3. A coral window marks "sorted hand" (indexes 0-3); the key
// 5 hovers over the gap in amber ("key held aside", "key = 5"); the indigo pointer j sits under index 3; the 3 greys out
// ("not placed yet"). Each label lands on the word that names it.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, pill, frame as winFrame, pointer, tara as mkTara } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { veranda, desk, row, pcard, arc, docked, cardHtml } from "./desk.js";
import D from "./data.js";

const S = D.shape, G = 1.25, X0 = -(5 * G) / 2, X = (i) => X0 + i * G, ZR = 1.2;
const HAND = [2, 4, 7, 9, 5, 3]; // the hand Tara holds: the key 5 is the card she's placing

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Sorting");
  const bd = backdrop(W, { seed: 17 });
  const ver = veranda(W);
  const dk = desk(W, { w: 8.6, d: 3.2 });
  const R = row(W, 6, { gap: G, w: 1.05, h: 1.05, size: 88 });
  const key = pcard(W, { w: 1.05, h: 1.05, d: 0.45, size: 88 });
  const fan = HAND.map(() => pcard(W, { w: 0.9, h: 1.26, d: 0.06, size: 80 }));
  const win_ = winFrame(W, { color: P.coral });
  const jp = pointer(W, "j", P.indigo, { flat: true, size: 56 });
  const nm = tag(W, `<span style="font-family:'JetBrains Mono',monospace;font-size:64px;font-weight:700;color:${P.ink}">nums</span>`, { size: 64 });
  const L = { hand: pill(W, "sorted hand", { size: 50, color: P.coralInk }), key: pill(W, "key held aside", { size: 50, color: P.amberInk }),
    keyv: pill(W, "key = 5", { size: 52, color: P.amberInk, font: "mono" }), rest: pill(W, "not placed yet", { size: 50, color: P.ink2 }) };
  const T = mkTara(W, { lantern: false });
  const card = docked(W);

  const morph = c("nums", 6);
  const cam = camRig([
    { t: 0, pos: [0.2, 2.6, 8.4], look: [0, 1.7, 0.6] },
    { t: 0.1, pos: [0, 2.8, 8.8], look: [0, 1.6, 0.6], d: morph },
    { t: morph - 0.2, pos: [0, 6.4, 10.6], look: [0, 0.8, 1.0], d: 2.2 },
    { t: c("key", 16) - 0.3, pos: [0.2, 5.8, 11.2], look: [0.1, 1.3, 1.2], d: 2.0 },
    { t: c("rest", 26) - 0.3, pos: [0, 6.6, 11.2], look: [0, 0.9, 1.0], d: 2.2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.05, aperture: 0.0005, bloom: 0.4 }); bd.set(t, { cloudFade: 0.7 });
    ver.set({ z: -3.6 });
    dk.set({ x: 0, z: 0.6, h: 0.62 });
    const deskY = 0.72;
    // the hand: six cards floating over the desk, a gentle sway; then each flattens into its slot (staggered)
    HAND.forEach((v, i) => {
      const m = ramp(t, morph + i * 0.12, 0.9, E.inOut);
      const isKey = i === 4;
      const from = [-2.6 + i * 1.04, 1.9 + Math.sin(t * 1.3 + i) * 0.04, 0.4], to = isKey ? [X(4), deskY + 1.5, ZR] : [X(i), deskY + 0.07, ZR];
      const p = arc(from, to, m, 0.3);
      const appear = ramp(t, 0.05 + i * 0.06, 0.4, E.outBack);
      fan[i].set({ x: p[0], y: p[1] + (1 - appear) * 0.8, z: p[2], fade: clamp(appear) * (1 - ramp(t, morph + i * 0.12 + 0.8, 0.15)), tint: isKey ? P.amber : null, tintK: 0.45, text: v, refDist: 10 });
    });
    const shown = HAND.map((_, i) => ramp(t, morph + i * 0.12 + 0.75, 0.2));
    const restGrey = ramp(t, c("rest", 1e9), 0.5);
    R.set({ x0: X0, y: deskY, z: ZR, cells: S.cells, show: shown, idxOp: ramp(t, morph + 1, 0.5), refDist: 11,
      ghost: [0, 0, 0, 0, 0, restGrey], tint: [null, null, null, null, null, null] });
    pin(W, nm, [X0 - 1.35, deskY + 0.5, ZR], ramp(t, c("nums", 1e9) + 0.2, 0.4), { refDist: 11 });
    // the key held aside: amber, hovering over the gap at index 4
    const kk = ramp(t, morph + 4 * 0.12 + 0.75, 0.2);
    key.set({ x: X(4), y: deskY + 1.5 + Math.sin(t * 2.2) * 0.06, z: ZR, fade: kk, tint: P.amber, tintK: 0.55, text: S.key, refDist: 11 });
    // the sorted hand: a coral window over indexes 0-3
    const hk = ramp(t, c("hand", 1e9), 0.6, E.outBack);
    win_.set({ x0: X(0) - G / 2 + 0.06, x1: lerp(X(0) - G / 2 + 0.1, X(3) + G / 2 - 0.06, clamp(hk)), y: deskY, z: ZR, h: 1.3, d: 1.2, fade: clamp(hk * 2) });
    pin(W, L.hand, [(X(0) + X(3)) / 2, deskY + 1.85, ZR], ramp(t, c("hand", 1e9) + 0.3, 0.4), { refDist: 11 });
    pin(W, L.key, [X(4) + 0.2, deskY + 2.55, ZR], ramp(t, c("key", 1e9), 0.4), { refDist: 11 });
    pin(W, L.keyv, [X(4) + 1.7, deskY + 1.55, ZR], ramp(t, c("keyv", 1e9), 0.4), { refDist: 11 });
    // j: the card we compare with (index 3)
    jp.set({ x: X(S.j), z: ZR + 1.25, fade: ramp(t, c("j", 1e9), 0.5, E.outBack), refDist: 11 });
    pin(W, L.rest, [X(5), deskY - 0.1, ZR + 2.1], ramp(t, c("rest", 1e9) + 0.2, 0.4), { refDist: 11 });
    T.set({ x: -5.6, z: 1.4, face: 1, scale: 1.5, fade: 1 - ramp(t, morph + 0.5, 0.8), refDist: 9 });
    card(cardHtml(P, `<div style="font-size:30px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3}">on the lesson page</div><div style="font-size:52px;font-weight:650;color:${P.ink}">the array <span style="font-family:'JetBrains Mono',monospace">nums</span></div>`), 960, 110, win(t, c("nums", 1e9), c("hand", 1e9) - 0.2, 0.4));
  }
  return { W, frame };
}
