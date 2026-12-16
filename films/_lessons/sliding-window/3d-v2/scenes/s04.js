// s04 "Name it": the world morphs into the lesson page's picture (shape.scene in content/topics/sliding-window.json):
// nums = 2 1 5 1 3 2, window over indexes 1-3, pointers left (index 1, teal) and right (index 3, indigo);
// callouts "the window", "add on the right", "drop on the left". The carriage dissolves; the trees sink and paper
// tiles rise in their place; the coral window rails come down from the carriage wall to wrap the three tiles.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, tile, frame, pointer, note, pill, tara, arjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { carriage, track, scenery, numTrees, seat, CAR, panel, tint as tnt, glassK } from "./rail.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title);
  const WX = 1.8, ZW = -CAR.ZW / 2, CAMZ = 5.6, ZT = -5.6, S = (2 * WX * (CAMZ - ZT) / (CAMZ - ZW)) / 3;
  const N = D.nums, X = (i) => (i - 2) * S;
  const car = carriage(W, { len: 12, windows: [[-5.4, -3.6], [-WX, WX], [3.6, 5.4]], interior: true, benches: [-2.75, 2.75] });
  const rails = track(W, {});
  const scen = scenery(W, { n: 40, z0: -9, z1: -24, poles: 0, seed: 7 });
  const trees = numTrees(W, N, { S, z: ZT, x0: X(0), s: 1.25, labelY: 2.2 });
  const tiles = N.map((v) => tile(W, String(v), { w: 1.25, h: 1.25, d: 0.8, size: 80 }));
  const idx = N.map((_, i) => tag(W, String(i), { font: "mono", size: 44, weight: 600, color: P.ink3 }));
  const rim = frame(W, { r: 0.1 });
  const L = pointer(W, "left", P.teal, { size: 52 }), R = pointer(W, "right", P.indigo, { size: 52 });
  const T = tara(W, { lantern: false }), A = arjun(W, { lantern: false });
  const lab = tag(W, "", { size: 40 });
  const cWin = pill(W, "the window", { size: 52, color: P.coralInk });
  const cAdd = note(W, "add on the right →", { size: 64, color: P.indigo });
  const cDrop = note(W, "← drop on the left", { size: 64, color: P.teal });

  const morph = c("boxes", 6);
  const cam = camRig([
    { t: 0, pos: [0, 2.6, CAMZ + 0.9], look: [0, 2.2, -3] },
    { t: morph - 0.6, pos: [-0.5, 5.6, 7.4], look: [-0.5, 0.8, ZT], d: 3.2 },
    { t: c("left", 22) - 0.6, pos: [-0.3, 5.0, 6.6], look: [-0.2, 0.9, ZT], d: 3 },
    { t: c("addR", 30) - 0.6, pos: [-0.2, 5.4, 7.4], look: [-0.2, 0.8, ZT], d: 2.4 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, aperture: 0.0004, bloom: 0.4 });
    const gone = ramp(t, morph - 0.4, 1.8);                       // the carriage dissolves
    car.set({ x: 0, near: 0, fade: 1 - gone }); rails.set({ fade: 1 - gone });
    scen.set(0.3 * t, {});
    const sink = (i) => ramp(t, morph + 0.2 + i * 0.12, 1.0, E.in), rise = (i) => ramp(t, morph + 0.5 + i * 0.12, 0.9, E.outBack);
    trees.set(0, { fade: 1, op: (i) => (1 - sink(i)) * win(t, 0.2, morph, 0.3) * (i >= 1 && i <= 3 ? 1 : 0.0) });
    trees.trees.forEach((tr, i) => tr.set({ x: X(i), z: ZT, scale: 1 - 0.98 * sink(i), fade: 1 - sink(i) }));
    // characters fade with the carriage
    seat(T, { x: -WX - 0.45, y: CAR.FY + 0.33, z: ZW + 0.85, scale: 1.55, ry: 0.75, refDist: 7, fade: 1 - gone });
    seat(A, { x: WX + 0.45, y: CAR.FY + 0.33, z: ZW + 0.85, scale: 1.65, ry: -0.75, refDist: 7, fade: 1 - gone });
    // tiles rise where the trees stood
    const inWin = (i) => i >= 1 && i <= 3;
    const winK = ramp(t, c("window", 14), 0.6);
    N.forEach((_, i) => {
      tiles[i].set({ x: X(i), z: ZT, y: lerp(-1.4, 0, rise(i)), fade: clamp(rise(i) * 1.4), ...tnt(W, inWin(i) ? P.coral : null, 0.3 * winK), refDist: 9 });
      pin(W, idx[i], [X(i), 0.02, ZT + 0.95], ramp(t, c("index", 10), 0.5) * rise(i), { refDist: 9 });
    });
    // the coral rails come down from the carriage wall to wrap indexes 1-3
    const dk = ramp(t, c("window", 14) - 0.6, 1.6, E.inOut);
    const x0 = lerp(-WX, X(1) - 0.72, dk), x1 = lerp(WX, X(3) + 0.72, dk);
    rim.set({ x0, x1, y: lerp(CAR.SILL - 0.02, 0, dk), h: lerp(CAR.TOP - CAR.SILL + 0.06, 1.75, dk), z: lerp(ZW + 0.06, ZT, dk), d: lerp(0.02, 1.0, dk), glass: glassK(W, 0.06) * dk });
    pin(W, cWin, [X(2), -0.05, ZT + 2.1], win(t, c("window", 14) + 0.8, DUR, 0.4), { refDist: 9 });
    // nums label
    text(lab, `<span style="font-family:'JetBrains Mono',monospace;font-size:56px;font-weight:700;color:${P.ink}">nums</span>`);
    pin(W, lab, [X(0) - 1.45, 0.62, ZT + 0.4], ramp(t, c("nums", 9), 0.5), { refDist: 9 });
    // pointers at the edges
    const lk = ramp(t, c("left", 22), 0.6, E.outBack), rk = ramp(t, c("right", 26), 0.6, E.outBack);
    L.set({ x: X(1), z: ZT - 0.75, h: 2.2 * lk + 0.01, fade: clamp(lk), refDist: 9 });
    R.set({ x: X(3), z: ZT - 0.75, h: 2.2 * rk + 0.01, fade: clamp(rk), refDist: 9 });
    pin(W, cAdd, [X(4) + 0.2, -0.05, ZT + 2.1], win(t, c("addR", 30), DUR, 0.4));
    pin(W, cDrop, [X(0) - 0.2, -0.05, ZT + 2.1], win(t, c("dropL", 32), DUR, 0.4));
    void panel; void hud;
  }
  return { W, frame: frame_ };
}
