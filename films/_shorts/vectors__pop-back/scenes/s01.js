// s01 "Cousins go home" (frame 0): the end of the holidays in the hill village. The family's long flat of sixteen rooms,
// nine windows lit; from the first second the cousin in the last room taken walks out with a suitcase (last in, first out).
// Pills: "16 rooms" on "sixteen rooms", "9 in use" on "nine are in use". Tara at the first door asks (s01b).
import { camRig } from "./lib.js";
import { flat, person, RW, RH } from "./flats.js";
import { setup, member, E, ramp, win, pin, pill, lerp } from "./vec.js";
import D from "./data.js";

export const FX0 = -12; // the flat's left end (16 rooms of RW = 1.5)
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const f0 = D.frames[0].vars, used = D.frames[0].cur.cells.filter((v) => v !== null).length;
  const home = flat(W, f0.capacity);
  const hx = (i) => FX0 + (i + 0.5) * RW;
  const leaver = person(W, "#A0567A", { caseColor: P.coral });
  const stay = [0, 1, 2].map((i) => person(W, ["#8C6A56", "#6F7F5A", "#7A6FA0"][i]));
  const tara = member(W, "Tara", "size");
  const rooms = pill(W, `<span style="font-family:'JetBrains Mono',monospace">${f0.capacity}</span> rooms`, { size: 50, weight: 700, color: P.ink });
  const inuse = pill(W, `<span style="font-family:'JetBrains Mono',monospace">${used}</span> in use`, { size: 50, weight: 700, color: P.amberInk });
  const cam = camRig([
    { t: 0, pos: [-1.0, 4.4, 19.5], look: [-0.6, 1.3, 0.6] },
    { t: 0.1, pos: [-1.6, 4.2, 18.4], look: [-1.2, 1.3, 0.6], d: c("tara", 8) },
    { t: c("tara", 8) - 0.4, pos: [-1.4, 3.4, 13.4], look: [-1.6, 1.2, 1.0], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    home.set({ x0: FX0, z: 0, occ: [...Array(f0.capacity)].map((_, i) => (i < used ? 1 : 0)), glow: 0.5 });
    // the cousin from the last room taken (index used - 1) walks out of the door and off up the lane
    const k = ramp(t, 0.1, 7, E.inOut);
    leaver.set({ x: lerp(hx(used - 1), hx(used - 1) + 9, k), z: lerp(1.2, 2.4, Math.min(1, k * 4)), face: 1, case: true, scale: 1.25, hop: k > 0 && k < 1 ? Math.abs(Math.sin(t * 7)) * 0.06 : 0 });
    stay.forEach((p, i) => p.set({ x: hx(2 + i * 2), z: 1.2, face: i % 2 ? -1 : 1, scale: 1.2 }));
    const th = c("tara"), hop = t > th && t < th + 0.6 ? Math.sin(Math.PI * (t - th) / 0.6) * 0.3 : 0;
    tara.set({ x: hx(7), z: 1.4, y: hop, face: 1, nameOp: 0 });
    pin(W, rooms, [FX0 + f0.capacity * RW * 0.75, RH + 0.9, 0], win(t, c("sixteen", 1e9), 1e9, 0.35), { refDist: 15 });
    pin(W, inuse, [hx((used - 1) / 2), RH + 0.9, 0], win(t, c("nine", 1e9), 1e9, 0.35), { refDist: 15 });
  }
  return { W, frame };
}
