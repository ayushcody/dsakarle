// s02 "What you need first": two tools, each a callback. (1) The library from the Hash Maps film: a shelf per key;
// here each village key (0, 1, 2) holds its list of neighbours as books (data.js world.lists). Card 'Hash map: one list
// per key' drops into Tara's satchel. (2) The ticket counter from the Queues film: four people in line, 'front' and
// 'back'; one leaves at the front, one joins at the back. Card 'Queue: first in, first out' drops into the satchel.
import { E, ramp, win, lerp, clamp, camRig, pin, pill, tile, bar, walker, tara as mkTara } from "./lib.js";
import { setup, tools, dark } from "./valley.js";
import D from "./data.js";

const KEYS = [0, 1, 2];
const COATS = ["#8A93A3", "#A08C78", "#7F978B", "#9C8AA0", "#B0A27E"];

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 21 });
  const wood = dark(W) ? "#6E5641" : "#9C7653", woodTop = dark(W) ? "#856A50" : "#B88D63";
  const back = bar(W, { w: 5.6, d: 0.3 }), shelves = KEYS.map(() => bar(W, { w: 5.6, d: 0.8 }));
  const keyT = KEYS.map((k) => tile(W, String(k), { w: 0.9, h: 0.9, d: 0.5, size: 68 }));
  const books = KEYS.map((k) => D.world.lists[k].map((v) => tile(W, String(v), { w: 0.8, h: 0.9, d: 0.55, size: 60 })));
  const desk = bar(W, { w: 2.6, d: 1.1 }), deskTop = bar(W, { w: 2.8, d: 1.2 });
  const people = [...Array(5)].map((_, i) => walker(W, COATS[i], { lantern: false, scarf: ["#C9B79C", "#9DB5A8", "#B9A6C4"][i % 3] }));
  const pFront = pill(W, "front", { size: 48, color: P.foundInk }), pBack = pill(W, "back", { size: 48, color: P.indigo });
  const pLib = pill(W, "a list per village", { size: 48, color: P.teal });
  const T = mkTara(W, { lantern: false });
  const tl = tools(W);

  const LX = -4.6, QX = 4.6;
  const cam = camRig([
    { t: 0, pos: [LX + 2.4, 5.6, 13.4], look: [LX + 2.4, 2.0, 0] },
    { t: 0.1, pos: [LX + 2.4, 5.4, 12.8], look: [LX + 2.4, 2.0, 0], d: 6 },
    { t: c("counter", 13) - 0.4, pos: [QX, 4.4, 10.6], look: [QX, 1.0, 0.2], d: 2.49 },
    { t: c("queue", 20) - 0.3, pos: [0, 6.0, 15.0], look: [0, 1.2, 0], d: 2.2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.5, aperture: 0.0004, bloom: 0.45 }); bd.set(t, { cloudFade: 0.7 });
    // the library shelf: one shelf per key, its books are that village's neighbours
    const lib = ramp(t, 0.05, 0.6, E.outBack);
    back.set({ x: LX, z: -0.6, h: 3.8, fade: clamp(lib), color: wood });
    KEYS.forEach((k, r) => {
      const y = 3.0 - r * 1.2;
      shelves[r].set({ x: LX, y: y - 0.08, z: 0, h: 0.08, fade: clamp(lib), color: woodTop });
      const kk = ramp(t, c("library", 2) + r * 0.2, 0.5, E.outBack);
      keyT[r].set({ x: LX - 2.2, y, z: 0.1, fade: clamp(kk), tint: P.teal, tintK: 0.55, refDist: 9 });
      books[r].forEach((b, j) => {
        const bk = ramp(t, c("list", 6) + r * 0.3 + j * 0.12, 0.5, E.outBack);
        b.set({ x: LX - 0.8 + j * 0.95, y: y + (1 - clamp(bk)) * 0.8, z: 0.1, fade: clamp(bk), tint: P.amber, tintK: 0.35, refDist: 9 });
      });
    });
    pin(W, pLib, [LX + 3.8, 3.3, 0.2], win(t, c("list", 6), c("counter", 13), 0.3), { refDist: 9 });
    // the ticket counter: four in line; at "leave" the front one leaves, at "join" a new one joins at the back
    desk.set({ x: QX + 2.6, z: 0.2, h: 1.0, color: wood }); deskTop.set({ x: QX + 2.6, y: 1.0, z: 0.2, h: 0.1, color: woodTop });
    const lv = ramp(t, c("leave", 16), 1.0, E.inOut), jn = ramp(t, c("join", 15), 1.0, E.out);
    people.forEach((pp, i) => {
      let x, fade = 1;
      if (i === 0) { x = lerp(QX + 1.4, QX + 4.4, lv); fade = 1 - ramp(t, c("leave", 16) + 0.6, 0.4); }
      else if (i < 4) x = QX + 1.4 - i * 1.0 + lv * 1.0;
      else { x = lerp(QX - 4.6, QX - 2.6 + lv * 1.0, jn); fade = jn > 0.01 ? 1 : 0; }
      pp.set({ x, z: 0.6, face: 1, scale: 1.35, fade: fade * ramp(t, c("counter", 13) - 0.6 + i * 0.1, 0.4), refDist: 9, hop: 0.05 * Math.abs(Math.sin(t * 6 + i)) * (i === 0 ? lv * (1 - lv) * 4 : 0) });
    });
    const lab = win(t, c("join", 15), c("queue", 20) + 0.4, 0.3);
    pin(W, pFront, [QX + 1.4, 2.1, 0.6], lab, { refDist: 9 });
    pin(W, pBack, [QX - 2.6 + lv, 2.1, 0.6], lab, { refDist: 9 });
    T.set({ x: lerp(-1.4, -0.2, ramp(t, c("counter", 13), 2)), z: 0.9, face: 1, scale: 1.5, fade: 1, refDist: 10 });
    tl(t, [c("hash", 9) + 0.2, c("queue", 20) + 0.2], { hold: 2.0, y: 470, x: 1420 });
  }
  return { W, frame };
}
