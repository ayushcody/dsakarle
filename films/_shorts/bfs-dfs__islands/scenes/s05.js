// s05 "Four flags" (frame 28, done) — SIGNATURE: back over the flooded field, the camera glides low across the water
// from left to right; island by island in the order the scan counted them (A, B, C, D), a green turf grows on the land
// with its letter flag and Tara hops across onto it; the islands counter ticks 1-4. Then the cost card and Arjun's line.
import { setup, member, costHtml, lineHtml, counterHtml, dock, mono, camRig, ramp, win, clamp, lerp, bump, talk, E } from "./tk.js";
import { field, ISLANDS, TX, TZ } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx, { seed: 44, laneZ: 6.6 });
  const fl = field(W);
  const tara = member(W, "Tara"), arjun = member(W, "Arjun");
  const res = dock(W), cost = dock(W), cnt = dock(W);
  const t0 = 0.9, step = 1.35, at = (j) => t0 + j * step;     // island j grows at at(j)
  const isl = (t) => (L) => ramp(t, at(ISLANDS.indexOf(L)), 0.7);
  const cam = camRig([
    { t: 0, pos: [-8.6, 6.4, 8.6], look: [-3.6, 0.6, -2.4] },
    { t: 0.1, pos: [2.8, 7.4, 9.8], look: [-0.4, 0.6, -2.6], d: at(3) + 0.9 },
    { t: c("arjun", 12) - 1.6, pos: [1.0, 9.0, 11.4], look: [0.0, 0.4, -2.2], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, lerp(0.5, 0.7, ramp(t, 0, 6, E.inOutSine)));
    fl.set(t, { isl: isl(t) });
    // Tara hops from island to island as each is flagged
    let p = [TX, 0, TZ];
    for (let j = 0; j < ISLANDS.length; j++) {
      const a = j === 0 ? [TX, 0, TZ] : fl.centre(ISLANDS[j - 1]), b = fl.centre(ISLANDS[j]), k = E.inOut(ramp(t, at(j) - 0.55, 0.55));
      if (t >= at(j) - 0.55) p = [lerp(a[0], b[0], k), (j === 0 ? 0.68 * k : 0.68) + 1.2 * Math.sin(Math.PI * k), lerp(a[2], b[2], k)];
    }
    tara.set({ x: p[0] - 0.15, y: p[1], z: p[2] + 0.35, face: 1, nameOp: 0 });
    const n = ISLANDS.filter((_, j) => t >= at(j)).length;
    cnt.set(counterHtml(P, "islands", String(n), { color: n ? P.foundInk : P.ink }), 1880, 280, win(t, 0.4, 1e9, 0.3), { ax: -100, ay: 0, scale: 1 + 0.1 * bump(t, at(Math.max(0, n - 1)), 0.5) });
    res.set(lineHtml(P, `${mono(String(D.result), P.foundInk, 64)} islands <span style="color:${P.ink2}">· A B C D</span>`, P.found), 960, 130, win(t, at(3) + 0.6, 1e9, 0.35), { ay: 0 });
    cost.set(costHtml(P), 1880, 500, win(t, c("once"), 1e9, 0.35), { ay: 0, ax: -100 });
    arjun.set({ x: 4.3, z: 0.2, face: -1, fade: ramp(t, c("arjun") - 1.2, 0.5), nameOp: win(t, c("arjun") - 0.6, 1e9, 0.3), hop: talk(t, c("arjun"), DUR) });
    void clamp;
  }
  return { W, frame };
}
