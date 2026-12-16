// s09 "Three traps": three vignettes, each shown failing (error red) then fixed (found green).
//  1 "every push is slow?": the 16 story pushes as cost bars (code/examples.json dbl.log cost): 14 single writes
//    (green), 2 moves (amber, 5 and 9 steps).
//  2 size vs capacity: data = 7 3 5 8 9 _ _ _ (trace frame 16: size 5, capacity 8). Reading slot 6 -> red "?";
//    fix: a green bracket over slots 0-4, "read up to size".
//  3 an old address: a pointer into the old block (7 3 5 8); the block is freed -> "dangling" (red); fix: it jumps to
//    the new array, green "fetch it again".
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, tile, bar, beam, pointer } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { lift } from "./flats.js";
import { arrayRow, arc } from "./flats.js";
import { docked, cardHtml } from "./hudbits.js";
import D from "./data.js";

const V1 = -15, V2 = 0, V3 = 15; // vignette centres (x)
const G = 1.2;

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Dynamic arrays");
  const bd = backdrop(W, { seed: 39, cx: 0 });
  const head = docked(W);
  // 1: cost bars
  const LOG = D.dbl.log, BW = 0.62;
  const bars = LOG.map(() => bar(W, { w: BW * 0.85, d: 0.6 }));
  const bx = (i) => V1 + (i - 7.5) * BW;
  const oneL = pill(W, "1 write", { size: 46, color: P.foundInk }), mvL = pill(W, "moves", { size: 46, color: P.amberInk });
  // 2: size vs capacity
  const F16 = D.frames[16];
  const arr = arrayRow(W, 8, { gap: G, w: 1.05, h: 1.05, size: 84 });
  const ax = (i) => V2 - 3.5 * G + i * G;
  const q = tile(W, "?", { w: 1.05, h: 1.05, d: 0.5, size: 84, weight: 700, color: P.error });
  const reader = pointer(W, "read [6]", P.coral, { flat: true, size: 46 });
  const brk = beam(W, P.found, { r: 0.045 });
  const brkL = pill(W, "read up to size = 5", { size: 48, color: P.foundInk, font: "mono" });
  // 3: stale pointer
  const oldA = arrayRow(W, 4, { gap: G, w: 1.05, h: 1.05, size: 84 }), newA = arrayRow(W, 8, { gap: G, w: 1.05, h: 1.05, size: 84 });
  const cx3 = (i) => V3 - 3.5 * G + i * G;
  const ptr = pointer(W, "p", P.error, { size: 52 });
  const ptrL = pill(W, "", { size: 48, color: P.error });

  const t1 = c("t1", 0.4), t2 = c("t2", 12), t3 = c("t3", 24);
  const cam = camRig([
    { t: 0, pos: [V1, 4.2, 11.5], look: [V1, 1.3, 0] },
    { cut: true, t: t2 - 0.6, pos: [V2, 4.4, 11.5], look: [V2, 0.6, 0.6]},
    { cut: true, t: t3 - 0.6, pos: [V3, 5.4, 12.0], look: [V3, 0.5, 0.0]},
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.55, aperture: 0.0004, bloom: 0.4 }); lift(W); bd.set(t, { cloudFade: 0.7 });
    // the docked headline: the trap in red, then the fix in green
    const phase = t < t2 ? 1 : t < t3 ? 2 : 3;
    const fixT = [c("fourteen", 5), c("fix2", 20), c("fix3", 32)][phase - 1];
    const bad = ["Every push is slow?", "Size or capacity?", "Keep the old address?"][phase - 1];
    const good = ["Most pushes: one write", "Read up to the size", "Fetch it again after a push"][phase - 1];
    const fixed = t >= fixT;
    head(cardHtml(P, `<div style="font-size:30px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:${P.ink3}">trap ${phase} of 3</div><div style="font-size:60px;font-weight:700;color:${fixed ? P.foundInk : P.error}">${fixed ? "✔ " : "✘ "}${fixed ? good : bad}</div>`, { edge: fixed ? P.found : P.error, bw: 3 }), 960, 110, ramp(t, 0.1, 0.4));

    // 1: sixteen pushes, cost bars rise one by one; 14 are a single write
    const g1 = 1 - ramp(t, t2 - 0.4, 0.4);
    LOG.forEach((e, i) => {
      const k = ramp(t, t1 + 0.3 + i * 0.12, 0.4, E.outBack), cheap = e.copied === 0;
      bars[i].set({ x: bx(i), z: 0, h: Math.max(0.02, 0.32 * e.cost * k), fade: g1 * clamp(k), color: !fixed && phase === 1 ? P.error : cheap ? P.found : P.amber });
    });
    pin(W, oneL, [bx(1.5), 0.9, 0.4], g1 * ramp(t, c("fourteen", 1e9), 0.4), { refDist: 11 });
    pin(W, mvL, [bx(10.6), 1.6, 0.4], g1 * ramp(t, c("two", 1e9), 0.4), { refDist: 11 });

    // 2: size 5, capacity 8; reading slot 6 finds nothing real
    const g2 = win(t, t2 - 0.6, t3 - 0.4, 0.4);
    arr.set({ x0: ax(0), z: 0.4, cells: F16.cells, show: [...Array(8)].map(() => g2), refDist: 11, tint: F16.cells.map((_, i) => (t >= c("fix2", 1e9) && i < 5 ? P.found : null)), tintK: 0.3 });
    const rk = win(t, c("slot6", 1e9), c("fix2", 1e9), 0.3);
    q.set({ x: ax(6), z: 0.4, y: 0.07, lift: 0.25 * Math.abs(Math.sin(t * 6)) * rk, fade: g2 * rk, tint: P.error, tintK: 0.45, refDist: 10 });
    reader.set({ x: ax(6), z: 1.9, fade: g2 * rk, refDist: 11 });
    const fk = ramp(t, c("fix2", 1e9), 0.6);
    brk.set({ x0: ax(0) - 0.55, x1: lerp(ax(0) - 0.55, ax(4) + 0.55, fk), y: 1.55, z: 0.4, fade: g2 * fk });
    pin(W, brkL, [ax(2), 2.15, 0.4], g2 * fk, { refDist: 11 });

    // 3: p points into the old block; the block is freed; then p is fetched again from the new array
    const g3 = ramp(t, t3 - 0.6, 0.4);
    const freed = ramp(t, c("freed", 1e9), 0.8), fx = ramp(t, c("fix3", 1e9), 0.8, E.inOut);
    oldA.set({ x0: cx3(0), z: -1.6, cells: [7, 3, 5, 8], show: [0, 1, 2, 3].map(() => g3 * (1 - freed)), refDist: 11, idxOp: 0.6 });
    newA.set({ x0: cx3(0), z: 1.2, cells: F16.cells, show: [...Array(8)].map(() => g3), refDist: 11 });
    const pz = lerp(-1.6 + 1.0, 1.2 + 1.0, fx);
    ptr.set({ x: cx3(0), z: pz + 0.4, h: 1.7, fade: g3, refDist: 11, bob: 0.08 * Math.sin(t * 4) });
    const dangling = t >= c("nothing", 1e9) - 0.3 && !(t >= c("fix3", 1e9));
    text(ptrL, t >= c("fix3", 1e9) ? `<span style="color:${P.foundInk}">p → new data[0]</span>` : dangling ? "dangling: old block freed" : "p → old data[0]");
    pin(W, ptrL, [cx3(0) + 0.45, 2.05, pz + 0.4], g3 * ramp(t, t3 + 0.6, 0.4), { refDist: 11, ax: 0 });
  }
  return { W, frame };
}
