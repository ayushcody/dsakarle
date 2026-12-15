// s01 "Six cousins, four rooms" (frame 0): moving day in the hill village. The family's flat of four empty rooms (dark
// windows) between the grey neighbours' flats; six cousins with suitcases walk up the lane within the first second.
// Pills: "4 rooms" over the flat on "four empty rooms", "6 cousins" over the queue on "six cousins". Tara asks (s01b).
import { camRig } from "./lib.js";
import { flat, person, RW, RH } from "./flats.js";
import { setup, member, X, X0, G, E, ramp, win, pin, pill, lerp } from "./vec.js";
import D from "./data.js";

const COUS = ["#A0567A", "#8C6A56", "#6F7F5A", "#7A6FA0", "#B07A4A", "#5F8A8A"];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const home = flat(W, 4);
  const cousins = COUS.map((col) => person(W, col, { caseColor: P.coral }));
  const tara = member(W, "Tara", "size");
  const rooms = pill(W, `<span style="font-family:'JetBrains Mono',monospace">${D.frames[0].vars.capacity}</span> rooms`, { size: 50, weight: 700, color: P.ink });
  const queue = pill(W, `<span style="font-family:'JetBrains Mono',monospace">${D.nums.length}</span> cousins`, { size: 50, weight: 700, color: P.coralInk });
  const cam = camRig([
    { t: 0, pos: [1.6, 3.4, 14.2], look: [0.4, 1.2, 0.8] },
    { t: 0.1, pos: [0.6, 3.6, 13.0], look: [-0.2, 1.2, 0.8], d: c("six", 5) },
    { t: c("tara", 9) - 0.6, pos: [-0.2, 3.6, 12.6], look: [-0.4, 1.2, 1.0], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.3 });
    home.set({ x0: X0 - G / 2, z: 0, occ: [0, 0, 0, 0], glow: 0.2 });
    // the six cousins walk up the lane in a line, one behind the other, and wait
    cousins.forEach((p, i) => {
      const k = ramp(t, 0.05 + i * 0.25, 3.2, E.out), x = lerp(16 + i * 1.3, 1.2 + i * 1.05, k);
      p.set({ x, z: 2.5, face: -1, case: true, hop: k < 1 ? Math.abs(Math.sin(t * 7 + i)) * 0.07 : 0, scale: 1.25 });
    });
    const th = c("tara"), hop = t > th && t < th + 0.6 ? Math.sin(Math.PI * (t - th) / 0.6) * 0.3 : 0;
    tara.set({ x: X(0) - 0.2, z: 1.7, y: hop, face: 1, nameOp: 0 });
    pin(W, rooms, [X(1.5), RH + 0.9, 0], win(t, c("rooms", 1e9), 1e9, 0.35), { refDist: 13 });
    pin(W, queue, [3.8, 2.6, 2.5], win(t, c("six", 1e9), 1e9, 0.35), { refDist: 13 });
    void RW;
  }
  return { W, frame };
}
