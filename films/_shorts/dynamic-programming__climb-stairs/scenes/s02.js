// s02 "The last move" (frames 0-1): close on the top of the stairs. Tara on stair 10, two faint Taras on stairs 9 and 8
// with teal arcs into 10 (1 stair, 2 stairs). On "make a table" the stairs flatten into the Stage's dp row (frame 0,
// empty) with indexes 0-10; the Stage's rules land as named (init, base); on "dp of zero is one" the base cases fill
// found-green (frame 1).
import { camRig, tag, hud, pin, pill, text, line, tara } from "./lib.js";
import { setup, cast, lantern, mono, onStair, stairX, stairTop } from "./fort.js";
import { row, E, ramp, win, clamp, lerp } from "./run.js";
import { chip } from "./hudkit.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx);
  const R = row(W);
  const { ta, ar } = cast(W); ar.set({ fade: 0 }); lantern(ta, false);
  const g9 = tara(W, { name: "" }), g8 = tara(W, { name: "" }); lantern(g9, false); lantern(g8, false);
  const arc = (a, b, h) => { const pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push([lerp(stairX(a), stairX(b), u), lerp(stairTop(a), stairTop(b), u) + 1.0 + Math.sin(Math.PI * u) * h, 0.3]); } return pts; };
  const a9 = line(W, arc(9, 10, 0.5), { color: P.teal, r: 0.05 }), a8 = line(W, arc(8, 10, 0.9), { color: P.teal, r: 0.05 });
  const p9 = pill(W, `${mono("1", P.teal, 48)} stair`, { size: 46, weight: 650, color: P.ink, style: `border:3px solid ${P.teal}` });
  const p8 = pill(W, `${mono("2", P.teal, 48)} stairs`, { size: 46, weight: 650, color: P.ink, style: `border:3px solid ${P.teal}` });
  const chips = [tag(W, "", { size: 40 }), tag(W, "", { size: 40 })];
  const T = { last: c("last", 2), nine: c("nine", 4), eight: c("eight", 5.5), table: c("table", 7.5), dpi: c("dpi", 9), base: c("f1", 12) };
  const cam = camRig([
    { t: 0, pos: [0.4, 3.9, 15.8], look: [0.6, 2.4, 0] },
    { t: 0.1, pos: [3.0, 5.4, 10.6], look: [3.4, 4.0, 0], d: T.nine - 0.2 },
    { t: T.table - 0.1, pos: [-0.5, 2.5, 12.8], look: [-0.5, 1.0, 0], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.5, dusk: 0.12, aperture: 0.0007, bloom: 0.4 });
    back.set(t, { glow: 0, cloudFade: 0.7 });
    const flat = ramp(t, T.table, 1.8, E.inOut), f = t >= T.base ? 1 : 0;
    R.set(t, f, t - T.base, { flat, idxOp: ramp(t, T.dpi, 0.6), dpOp: ramp(t, T.dpi, 0.6), ptrOp: 0 });
    const castOp = 1 - ramp(t, T.table - 0.2, 0.5);
    const s10 = onStair(10);
    ta.set({ x: s10.x, y: s10.y, z: 0.1, scale: 1.4, face: -1, refDist: 10, nameOp: 1, fade: castOp });
    g9.set({ ...onStair(9), z: 0.1, scale: 1.4, face: 1, refDist: 10, nameOp: 0, fade: 0.38 * win(t, T.nine - 0.2, T.table - 0.2, 0.4) });
    g8.set({ ...onStair(8), z: 0.1, scale: 1.4, face: 1, refDist: 10, nameOp: 0, fade: 0.38 * win(t, T.eight - 0.2, T.table - 0.2, 0.4) });
    a9.draw(ramp(t, T.nine, 0.6), castOp); a8.draw(ramp(t, T.eight, 0.7), castOp);
    pin(W, p9, [stairX(9.5), stairTop(10) + 2.0, 0.3], win(t, T.nine + 0.3, T.table - 0.3, 0.3), { refDist: 10 });
    pin(W, p8, [stairX(8.4), stairTop(9) + 2.75, 0.3], win(t, T.eight + 0.3, T.table - 0.3, 0.3), { refDist: 10 });
    [["init", T.table + 0.6], ["base", T.base]].forEach(([k, t0], i) => {
      text(chips[i], chip(P, i + 1, D.anchors[k], 640));
      const kk = ramp(t, t0, 0.45, E.out);
      hud(chips[i], 960 + (i - 0.5) * 680, 1010, kk, { ax: -50, ay: -100, scale: 0.96 + 0.04 * kk });
    });
  }
  return { W, frame };
}
