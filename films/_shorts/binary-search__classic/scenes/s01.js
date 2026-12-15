// s01 "Train twenty-three" (frame 0): evening light at the valley station. The departure board flips to the nine train
// numbers (the preset's nums, smallest first). Tara on the platform, Arjun by the bench. On "twenty-three" the target
// docks top right; on Tara's line a one-by-one counter starts climbing toward n.
import { camRig } from "./lib.js";
import { setup, rig, counter, talk, win, ramp, clamp, tag, hud, text } from "./bs.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const cnt = tag(W, "", { size: 40 });
  const tT = c("target", 5), tTara = c("tara", 7);
  const cam = camRig([
    { t: 0, pos: [5.2, 4.2, 15.0], look: [0.2, 2.5, -1.2] },
    { t: 0.2, pos: [2.4, 3.7, 13.0], look: [0, 2.6, -1.4], d: tT + 0.6 },
    { t: tTara - 0.4, pos: [-0.4, 3.0, 11.2], look: [-0.4, 1.9, 0.2], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, 0.3, t < 0.45 ? { top: "VALLEY STATION", big: "– – –" } : { top: "TRAINS · SMALLEST FIRST", big: D.nums.join(" "), bigSize: 64 });
    const hop = talk(t, tTara);
    r.set(t, 0, { fade: 0, cast: 1, nameOp: win(t, 0.6, 1e9, 0.4),
      taraAt: { x: -1.3 + 0.6 * ramp(t, 0.2, 2.4), z: 1.9, y: hop, face: 1, scale: 1.5 },
      arjunAt: { x: 2.3, z: 1.3, face: -1, scale: 1.5 } });
    // the target, then Tara's slow way: one look per number, up to all n
    const n = t < tTara ? 0 : Math.min(D.nums.length, 1 + Math.floor((t - tTara) / 0.32));
    const rows = [["target", String(D.target), P.coralInk]];
    if (n) rows.push(["one by one", String(n), n >= D.nums.length ? P.error : P.ink]);
    text(cnt, counter(P, rows, { edge: n >= D.nums.length ? P.error : P.rule }));
    hud(cnt, 1860, 150, win(t, tT, 1e9, 0.35), { ax: -100, scale: 1 + 0.06 * Math.sin(Math.PI * clamp((t - tT) / 0.4)) });
  }
  return { W, frame };
}
