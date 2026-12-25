// s03 "Moving house": the family rents a flat twice as big (8 rooms) down the lane. The truck takes one box per person
// (4 boxes = 4 copies, counter in amber), drives across in one trip and unloads into rooms 0-3; Meera takes the fifth
// room; the old flat goes dark (keys handed back). Arjun's line. Then three cousins walk straight into the 3 free rooms.
// Click line: "A move costs n, and buys n rooms".
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic, backdrop, sunDisc } from "./cine.js";
import { lift } from "./flats.js";
import { flat, person, cbox, truck, arc, RW, RD, FAMILY } from "./flats.js";
import { counters, docked, cardHtml } from "./hudbits.js";

const OX = -9.2, NX = 0.2, DOOR = RD / 2 + 0.45; // old flat x0 (4 rooms), new flat x0 (8 rooms)
const ox = (i) => OX + (i + 0.5) * RW, nx = (i) => NX + (i + 0.5) * RW;
const COUSINS = ["#B07A5A", "#7A8FA6", "#9C8A5E"];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Dynamic arrays");
  const bd = backdrop(W, { seed: 34, cx: 0 });
  const sun = sunDisc(W);
  const old = flat(W, 4), neu = flat(W, 8);
  const T = mkTara(W), A = mkArjun(W);
  const par = FAMILY.map((col) => person(W, col));
  const meera = person(W, "#A0567A", { name: "Meera" });
  const cousins = COUSINS.map((col) => person(W, col));
  const boxes = [...Array(4)].map(() => cbox(W));
  const tr = truck(W);
  const cnt = counters(W), click = docked(W);
  const handed = pill(W, "old flat handed back", { size: 44, color: P.ink3 });
  const spare = pill(W, "3 spare rooms", { size: 48, color: P.coralInk });
  const twice = pill(W, "8 rooms: twice as big", { size: 48, color: P.ink });

  const tTruck = c("truck", 6), tTrip = c("trip", 8);
  const LOAD = (j) => tTruck + 0.2 + j * 0.35, DRIVE = Math.max(tTrip, LOAD(3) + 0.8), ARRIVE = DRIVE + 2.2, UNLOAD = (j) => ARRIVE + 0.2 + j * 0.4;
  const truckX = (t) => lerp(ox(2), nx(1.5), ramp(t, DRIVE, ARRIVE - DRIVE, E.inOut));
  const bedOff = [[-0.85, -0.28], [-0.85, 0.28], [-0.25, -0.28], [-0.25, 0.28]];
  const TZ = DOOR + 1.5;

  const cam = camRig([
    { t: 0, pos: [ox(2) + 2.5, 3.0, 10.5], look: [ox(2) + 0.5, 1.1, 0.5] },
    { t: 0.1, pos: [ox(2) + 3.2, 3.2, 11.0], look: [ox(2) + 1.0, 1.1, 0.5], d: c("twice", 3) },
    { t: c("twice", 3) - 0.3, pos: [-1.0, 5.8, 17.5], look: [-0.5, 1.2, 0], d: 2.6 },
    { t: DRIVE - 0.2, pos: [nx(1), 4.2, 12.5], look: [nx(1), 1.0, 1], d: ARRIVE - DRIVE + 0.4 },
    { t: c("meera", 16) - 0.4, pos: [nx(4), 3.4, 10.2], look: [nx(3.5), 1.1, 0.5], d: 2 },
    { t: c("arjun", 22) - 0.5, pos: [nx(1) + 1.4, 1.6, 6.4], look: [nx(1), 0.9, 1], d: 2.15 },
    { t: c("bought", 26) - 0.3, pos: [nx(4.5), 3.8, 13.0], look: [nx(4.5), 1.1, 0], d: 2.66 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.2, aperture: 0.0006, bloom: 0.45 }); lift(W);
    sun.set({ k: 0.6, x: -14, y: 16, z: -70 }); bd.set(t, { cloudFade: 0.8 });
    // the new flat rises on "twice as big"
    const rise = ramp(t, c("twice", 3) - 0.2, 1.0, E.outBack);
    const moved = (j) => t >= UNLOAD(j) + 0.6;
    const occN = [0, 1, 2, 3].map((j) => (moved(j) ? 1 : 0)).concat([t >= c("meera", 1e9) + 1.0 ? 1 : 0], [0, 1, 2].map((k) => (t >= c("three", 1e9) + 0.6 + k * 0.9 + 1.0 ? 1 : 0)));
    neu.set({ x0: NX, z: 0, rise: Math.max(0.001, rise), fade: rise > 0.001 ? 1 : 0, occ: occN, glow: 0.4,
      tint: [0, 0, 0, 0, 0, 1, 1, 1].map((v, i) => (v && win(t, c("bought", 1e9), c("three", 1e9) + 0.6 + (i - 5) * 0.9 + 1, 0.3) > 0.5 ? P.coral : null)), tintK: 0.3 });
    pin(W, twice, [nx(2.2), 2.65, 0], win(t, c("twice", 1e9) + 0.6, c("truck", 1e9) + 1, 0.4), { refDist: 22 });
    const gone = ramp(t, c("keys", 1e9), 0.8);
    old.set({ x0: OX, z: 0, occ: [0, 1, 2, 3].map((j) => (t < LOAD(j) + 0.4 ? 1 : 0)), glow: 0.4, fade: lerp(1, 0.5, gone), tint: [1, 1, 1, 1].map(() => (gone > 0.5 ? P.ink3 : null)), tintK: 0.4 * gone });
    pin(W, handed, [ox(1.5), 2.6, 0], win(t, c("keys", 1e9) + 0.3, c("arjun", 1e9), 0.4), { refDist: 12 });
    // the family: at the old doors until their box is loaded, then at the new doors when it lands
    const who = [T, A, ...par];
    who.forEach((p, j) => {
      const atNew = moved(j), atOld = t < LOAD(j) + 0.3;
      const x = atNew ? nx(j) : ox(j), fade = atNew ? ramp(t, UNLOAD(j) + 0.6, 0.4) : atOld ? 1 : 0;
      const isKid = j < 2;
      p.set({ x, z: DOOR, fade, face: j % 2 ? -1 : 1, glow: 0.5, refDist: 15, nameOp: isKid ? (j === 1 ? Math.max(0.8, win(t, c("arjun", 1e9) - 0.4, c("bought", 1e9), 0.3)) : 0.8) : 0 });
    });
    // Meera waits by the old flat with her suitcase, rides along, then takes the fifth room
    const mIn = ramp(t, c("meera", 1e9), 1.0, E.inOut);
    const mx = t < DRIVE ? ox(3) + 1.6 : lerp(nx(4) + 2.2, nx(4), mIn);
    meera.set({ x: mx, z: lerp(DOOR + 0.9, DOOR, mIn), fade: t < DRIVE ? 1 - ramp(t, DRIVE - 0.4, 0.3) : ramp(t, ARRIVE, 0.4), case: true, face: -1, nameOp: 1, refDist: 15, hop: mIn > 0 && mIn < 1 ? Math.abs(Math.sin(t * 7)) * 0.06 : 0 });
    // three cousins walk straight into the free rooms: no truck, no boxes
    cousins.forEach((p, k) => {
      const t0 = c("three", 1e9) + 0.6 + k * 0.9, w = ramp(t, t0, 1.0, E.inOut);
      p.set({ x: lerp(nx(7) + 3.5, nx(5 + k), w), z: lerp(DOOR + 1.0, DOOR, w), fade: ramp(t, t0 - 0.3, 0.3), case: true, face: -1, hop: w > 0 && w < 1 ? Math.abs(Math.sin(t * 8)) * 0.06 : 0 });
    });
    // the truck and its boxes: one box per person
    const tx = truckX(t);
    tr.set({ x: tx, z: TZ, fade: win(t, tTruck - 0.6, c("arjun", 1e9), 0.4), bounce: 0.02 * Math.sin(t * 18) * win(t, DRIVE, ARRIVE, 0.2) });
    let carried = 0;
    boxes.forEach((b, j) => {
      const lk = ramp(t, LOAD(j), 0.6, E.inOut), uk = ramp(t, UNLOAD(j), 0.6, E.inOut);
      const bed = [tx + bedOff[j][0], tr.bedTop, TZ + bedOff[j][1]];
      let p;
      if (uk > 0) p = arc(bed, [nx(j), 0.0, DOOR - 0.2], uk, 1.0);
      else p = arc([ox(j), 0.0, DOOR - 0.2], bed, lk, 1.2);
      if (uk >= 1) carried++;
      b.set({ x: p[0], y: p[1], z: p[2], fade: (lk > 0 ? 1 : 0) * (1 - ramp(t, UNLOAD(j) + 0.6, 0.3)) });
    });
    cnt([["boxes carried", carried, P.amberInk]], win(t, tTruck, c("arjun", 1e9) - 0.3, 0.4));
    pin(W, spare, [nx(6), 2.7, 0], win(t, c("bought", 1e9) + 0.3, c("click", 1e9) - 0.2, 0.4), { refDist: 20 });
    click(cardHtml(P, `<div style="font-size:56px;font-weight:650;color:${P.ink}">A move costs <span style="color:${P.amberInk}">n</span>, and buys <span style="color:${P.coralInk}">n</span> rooms</div>`, { edge: P.coral }), 960, 1010, win(t, c("click", 1e9) - 0.1, 1e9, 0.5), { ay: -100 });
  }
  return { W, frame };
}
