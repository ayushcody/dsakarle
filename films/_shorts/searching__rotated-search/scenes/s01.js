// s01 "Book two" (frame 0): morning in Grandma's courtyard. Her shelf of N books, each spine numbered in the preset's
// order (the numbers pop up as the shelf comes into view). Arjun by the shelf, Tara walks in. On "book two" the target
// docks top right; on Tara's line a coral seam flashes between the two books where the order wraps (D.drop).
import { camRig, pill, pin, bar } from "./lib.js";
import { bookShelf } from "./home.js";
import { setup, rig, N, talk, win, ramp, clamp, tag, hud, text, E } from "./ss.js";
import { counter } from "./hud.js";
import D from "./data.js";

const SC = 2.0, SZ = -1.6;
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const sh = bookShelf(W, { n: N, seed: 3 }); sh.group.scale.setScalar(SC);
  const bx = (i) => sh.bookX(i) * SC;
  const nums = D.nums.map((v) => pill(W, `<span style="font-family:'JetBrains Mono',monospace">${v}</span>`, { size: 56, weight: 700, color: P.ink }));
  const seam = bar(W, { w: 0.07, d: 0.08, color: P.coral });
  const cnt = tag(W, "", { size: 40 });
  const tT = c("target", 6), tTara = c("tara", 8);
  const cam = camRig([
    { t: 0, pos: [4.0, 3.4, 11.5], look: [0.2, 1.8, SZ] },
    { t: 0.2, pos: [1.0, 2.8, 8.6], look: [0, 1.9, SZ], d: tT + 0.4 },
    { t: tTara - 0.4, pos: [-0.6, 2.9, 9.2], look: [-0.4, 1.7, SZ], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.1 });
    sh.set({ x: 0, z: SZ, fade: 1 });
    r.set(t, 0, { fade: 0, cast: 1, nameOp: win(t, 0.6, 1e9, 0.4),
      taraAt: { x: -4.6 + 1.6 * ramp(t, 0.3, 2.8), z: 0.2, y: talk(t, tTara), face: 1, scale: 1.5 },
      arjunAt: { x: bx(N - 1) + 1.0, z: SZ + 1.2, face: -1, scale: 1.5 } });
    nums.forEach((el, i) => pin(W, el, [bx(i), 2.15, SZ + 0.72], ramp(t, 0.5 + 0.14 * i, 0.35, E.outBack), { refDist: 8.5, minPx: 44 }));
    const sk = win(t, tTara + 0.2, 1e9, 0.3) * (0.75 + 0.25 * Math.sin(t * 5));
    seam.set({ x: (bx(D.drop - 1) + bx(D.drop)) / 2, y: 1.3, z: SZ + 0.7, h: 1.9, fade: sk, color: P.coral });
    text(cnt, counter(P, [["target", String(D.target), P.coralInk]]));
    hud(cnt, 1860, 150, win(t, tT, 1e9, 0.35), { ax: -100, scale: 1 + 0.06 * Math.sin(Math.PI * clamp((t - tT) / 0.4)) });
  }
  return { W, frame };
}
