// s05 "Cheap on average" (frame 19, done), the SIGNATURE: the camera glides up and round to the right of the new block.
// The six values light found-green in a wave; beside them four amber copy-bricks drop onto a tower (copies 4, the trace's
// result) under a glowing coral line at 2 x 6 = 12 (two per push, the bound the trace's last frame states): the tower
// stays far below it. Time from the lesson template. On "The vector itself" the array rises back into a flat of eight
// rooms, six windows lit and two spare.
import { camRig } from "./lib.js";
import { flat, bricks, limitLine, brickColor } from "./flats.js";
import { setup, rig, line1, mono, X, X0, G, ZN, E, ramp, win, tag, hud, text, pin, pill, clamp } from "./vec.js";
import D from "./data.js";

const BH = 0.2;
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const home = flat(W, 8);
  const tower = bricks(W, 16, { w: 1.1, d: 0.8 });
  const lim = limitLine(W, { size: 50 });
  const tl = pill(W, "", { size: 50, weight: 700, color: P.amberInk });
  const cost = tag(W, "", { size: 40 });
  const TX = X(7) + 1.7, TZ = ZN - 0.6;
  const [t1, t2] = D.time.split(" (");
  const cam = camRig([
    { t: 0, pos: [0.6, 6.0, 14.2], look: [0.4, 0.6, ZN] },
    { t: 0.3, pos: [9.6, 4.6, 14.6], look: [3.4, 1.5, ZN], d: 4.2, e: E.inOut },
    { t: c("space", 12) - 0.4, pos: [4.6, 4.6, 17.2], look: [0.8, 1.5, ZN], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const warm = ramp(t, 0, 6);
    world(t, { sun: 0.3 + 0.3 * warm, sunK: 0.6 + 0.2 * warm, nFade: 1 });
    const wave = t < c("six") ? -1 : clamp((t - c("six")) / 0.25, 0, 6);
    const rise = ramp(t, c("space"), 1.4, E.inOut);
    r.set(t, 18 + ramp(t, 0.05, 0.6), { wave, newFade: 1 - ramp(t, c("space"), 0.5), cast: 1 - ramp(t, c("space"), 0.6) });
    home.set({ x0: X0 - G / 2, z: ZN, rise, fade: rise > 0.01 ? 1 : 0, occ: [1, 1, 1, 1, 1, 1, 0, 0], glow: 0.6 });
    // the copy-bricks: one per copy, dropped on "only four copies"
    const n = D.result.copies, cnt = clamp((t - c("four")) / 0.35, 0, n);
    tower.set({ x: TX, z: TZ, count: cnt, bh: BH, color: brickColor(W), rate: 3 });
    const lk = ramp(t, c("twelve") - 0.2, 0.6);
    lim.set({ x0: TX - 0.9, x1: TX + 0.9, y: D.limit * BH, z: TZ, fade: lk, label: `2 × ${D.ops} = ${D.limit}`, left: true, ldx: 0.2 });
    text(tl, `copies ${mono(String(Math.round(cnt)))}`);
    pin(W, tl, [TX, n * BH + 0.55, TZ + 0.6], win(t, c("four"), 1e9, 0.35), { refDist: 13 });
    text(cost, line1(P, `<div style="font-size:60px;font-weight:700">${mono(t1.split(" ")[0], P.foundInk)} ${t1.split(" ").slice(1).join(" ")}</div><div style="font-size:44px;color:${P.ink2};margin-top:4px">(${t2} <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space</div>`, { edge: P.found, bw: 3 }));
    hud(cost, 960, 110, win(t, c("moves") - 0.1, 1e9, 0.4), { ax: -50 });
  }
  return { W, frame };
}
