// s06 "Why it stays cheap" (SIGNATURE): a time-lapse of the family growing from 4 to 16 (code/examples.json dbl).
// Flats double 4 -> 8 -> 16 down the lane. At each move one amber box per person flies from the old flat to the tower
// and lands as a brick (4 at the 5th arrival, 8 at the 9th). A glowing coral line climbs 2 bricks per arrival (2n).
// The tower jumps only at a move and never catches the line: 12 bricks against 32. Tara watches from the foot of it.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, stepped, keyed, tara as mkTara } from "./lib.js";
import { cinematic, backdrop, sunDisc } from "./cine.js";
import { lift } from "./flats.js";
import { flat, cbox, bricks, limitLine, arc, RW } from "./flats.js";
import D from "./data.js";

const S = 0.5, GX = -6.4, LANE = [0.6, -2.0, -4.6]; // flat scale, lane start x, z of the 4-, 8- and 16-room flats
const BH = 0.13, TX = 3.0, TZ = 2.2;                   // brick height, tower position

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Dynamic arrays");
  const bd = backdrop(W, { seed: 36, village: false });
  const sun = sunDisc(W);
  const flats = [4, 8, 16].map((n) => flat(W, n));
  const tower = bricks(W, 40, { w: 1.0, d: 0.8 });
  const line = limitLine(W, { size: 52 });
  const flying = [...Array(8)].map(() => cbox(W));
  const T = mkTara(W);
  const hudC = tag(W, "", { size: 40 });
  const amort = tag(W, "", { size: 40 });
  const caps = tag(W, "", { size: 40 });

  // arrivals: the 5th, then 3 straight in; the 9th, then 7 straight in (dbl.log)
  const fifth = c("fifth", 8), three = c("three", 12), ninth = c("ninth", 16), seven = c("seven", 20);
  const ARR = [[0, 4], [fifth, 5], [three, 6], [three + 0.7, 7], [three + 1.4, 8], [ninth, 9], ...[...Array(7)].map((_, k) => [seven + 0.15 + k * 0.38, 10 + k])];
  const MOVES = D.dbl.moves.map((m, k) => ({ ...m, t: (k === 0 ? c("d8", fifth + 1.5) : c("d16", ninth + 1.5)) + 0.2, from: k, to: k + 1 }));
  const roomPos = (f, i) => [GX + S * (i + 0.5) * RW, S * 1.0, LANE[f] + S * 0.85];

  const cam = camRig([
    { t: 0, pos: [-4.9, 1.9, 4.6], look: [-4.9, 0.9, 0.4] }, // open close on the lit 4-room flat
    { t: c("line", 9.9) - 1.4, pos: [-0.5, 4.0, 13.2], look: [-0.8, 1.3, 0], d: 2.4 }, // widen to take in the 2n line as it appears
    { t: fifth - 0.3, pos: [-0.8, 5.0, 14.2], look: [-1.8, 1.7, -1.2], d: 2.4 },
    { t: ninth - 0.3, pos: [-1.2, 6.2, 16.0], look: [-2.2, 1.9, -2.0], d: 2.6 },
    { t: c("never", 26) - 0.6, pos: [TX - 0.8, 3.4, 11.0], look: [TX - 0.8, 2.5, TZ], d: 2.2 },
    { t: c("buys", 34) - 0.3, pos: [-1.2, 5.8, 15.6], look: [-2.0, 1.9, -1.6], d: 3 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    // time-lapse light: the afternoon sun slides down while time runs fast
    const lapse = ramp(t, 0.1, c("never", 26), E.inOutSine);
    W.mood({ sun: lerp(0.35, 0.8, lapse), aperture: 0.0005, bloom: 0.5 }); lift(W);
    sun.set({ k: 0.8, x: lerp(-8, -26, lapse), y: lerp(14, 8, lapse), z: -70 });
    bd.set(t * (1 + 5 * win(t, 0.1, c("never", 26), 0.6)), { cloudFade: 0.8 });

    const n = stepped(t, ARR), nSmooth = keyed(t, ARR, 0.45, E.out);
    // the flats: the current one is lit, room by room; a new one rises at each move; the old one goes dark
    [4, 8, 16].forEach((cap, f) => {
      const born = f === 0 ? -1 : MOVES[f - 1].t - 0.9, left = f < 2 ? MOVES[f].t + 0.2 : 1e9;
      const rise = f === 0 ? 1 : ramp(t, born, 0.9, E.outBack);
      const occ = [...Array(cap)].map((_, i) => (t < left ? (i < n ? 1 : 0) : 0));
      flats[f].set({ x0: 0, z: 0, rise: Math.max(0.001, rise), fade: rise > 0.001 ? lerp(1, 0.55, ramp(t, left + 1.2, 0.8)) : 0, occ, glow: 0.5 });
      flats[f].group.scale.setScalar(S); flats[f].group.position.set(GX, 0, LANE[f]);
    });
    // boxes fly from the old flat to the tower; each one lands as a brick
    let landed = 0;
    MOVES.forEach((m) => {
      for (let j = 0; j < m.copied; j++) {
        const t0 = m.t + j * 0.22, k = clamp((t - t0) / 0.75);
        if (k >= 1) landed++;
      }
    });
    tower.set({ x: TX, z: TZ, count: landed, bh: BH });
    flying.forEach((b, j) => {
      const m = MOVES.find((mm) => t >= mm.t + j * 0.22 && t < mm.t + j * 0.22 + 0.75 && j < mm.copied);
      if (!m) return b.set({ fade: 0 });
      const k = clamp((t - (m.t + j * 0.22)) / 0.75);
      // the brick this box becomes: count of bricks already on the tower before this move, plus j
      const before = MOVES.filter((mm) => mm.t < m.t).reduce((a, mm) => a + mm.copied, 0);
      const p = arc(roomPos(m.from, j), [TX, (before + j + 0.5) * BH, TZ], E.inOut(k), 2.2);
      b.set({ x: p[0], y: p[1] - 0.17, z: p[2], fade: 1, rot: k * 3 });
    });
    // the 2n line climbs with every arrival
    const lineK = ramp(t, c("line", 4), 0.6);
    line.set({ x0: TX - 0.9, x1: TX + 0.9, y: 2 * nSmooth * BH, z: TZ, fade: lineK, label: `2n = ${2 * n}`, refDist: 11, left: true });
    T.set({ x: TX + 1.0, z: TZ + 0.2, face: -1, fade: 1, glow: 0.8, refDist: 10, nameOp: 1, hop: 0.1 * Math.max(0, Math.sin((t - c("never", 0)) * 6)) * win(t, c("never", 1e9), c("never", 1e9) + 1.6, 0.2) });
    // counters (right column)
    const done = t >= c("sum", 1e9);
    text(hudC, `<div style="background:${P.raised};border:2px solid ${done ? P.found : P.rule};border-radius:18px;padding:14px 30px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:left">
      <div style="font-size:30px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">people · n</div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:80px;font-weight:700;color:${P.ink};line-height:1.05">${n}</div>
      <div style="font-size:30px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3};margin-top:8px">bricks (copies)</div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:80px;font-weight:700;color:${done ? P.foundInk : P.amberInk};line-height:1.05">${landed}</div></div>`);
    hud(hudC, 1830, 190, win(t, c("brick", 2), 1e9, 0.4), { ax: -100, ay: 0 });
    // flat sizes as they double (docked top centre)
    const capNow = t < MOVES[0].t - 0.9 ? 4 : t < MOVES[1].t - 0.9 ? 8 : 16;
    text(caps, `<div style="background:${theme === "dark" ? "rgba(18,17,16,.72)" : "rgba(250,250,249,.86)"};border-radius:16px;padding:10px 28px;font-size:48px;font-weight:650;color:${P.ink}">flat: <span style="font-family:'JetBrains Mono',monospace;color:${P.ink3}">${[4, 8, 16].map((v) => `<span style="color:${v === capNow ? P.coralInk : P.ink3}">${v}</span>`).join(" → ")}</span> rooms</div>`);
    hud(caps, 960, 150, win(t, fifth - 0.5, c("never", 1e9) - 0.6, 0.4), { ax: -50, ay: 0 });
    text(amort, `<div style="text-align:center;background:${P.raised};border:2px solid ${P.found};border-radius:18px;padding:14px 36px;box-shadow:0 18px 50px rgba(0,0,0,.18)"><div style="font-size:60px;font-weight:700;color:${P.foundInk}">amortised O(1) per push</div><div style="font-size:44px;color:${P.ink2};margin-top:4px">under 2 copies per push</div></div>`);
    hud(amort, 960, 900, win(t, c("amort", 1e9) - 0.2, 1e9, 0.5), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
