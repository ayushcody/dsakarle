// s01 "The rain village": a dry hill village; clouds gather and darken, lightning, rain with splash rings; water
// rises in the gaps between the 12 stone towers (LeetCode 42 example 1 → 6, code/examples.json). Tara steps out.
// The sky clears, the counter reaches 6, the title card; then four tool cards drop and flip as they're named.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, card, rain, walker } from "./lib.js";
import { cinematic, cloudField, bolt, flashAt, splashes, village, water2 } from "./cine.js";
import { skyline } from "./sky.js";
import D from "./data.js";

const TOOLS = ["Write it down", "Tallest so far", "Shorter wall wins", "Two walkers"];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur;
  const brow = eyebrow(W, info.index, info.title, "Trapping rain water");
  const sky = skyline(W, D.H);
  const vil = village(W, { x0: -17, x1: 17, z: -6, n: 10 });
  const clouds = cloudField(W, 9, 7);
  const storm = rain(W, { n: 900, seed: 11 });
  const spl = splashes(W, 90, 5);
  const bolts = [bolt(W, { seed: 3 }), bolt(W, { seed: 8 })];
  const runoff = [water2(W), water2(W)];
  const tara = walker(W, P.teal, { name: "Tara" });
  const count = tag(W, "", { size: 40 });
  const title = tag(W, `<div style="text-align:center"><div style="font-size:30px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${P.ink3}">a famous puzzle</div><div style="font-family:Fraunces,Georgia,serif;font-size:104px;font-weight:600;letter-spacing:-0.02em;color:${P.ink};text-shadow:0 2px 24px ${theme === "dark" ? "rgba(0,0,0,.6)" : "rgba(255,255,255,.7)"}">Trapping Rain Water</div></div>`, { size: 40 });
  const cards = TOOLS.map(() => card(W, {}));
  const cardL = TOOLS.map((s, i) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:14px">${i + 1}</span>${s}`, { size: 40, weight: 600, color: P.ink }));

  const tx = sky.X(0) - 1.3;
  const c = (k, d) => cue[k] ?? d;
  const cam = camRig([
    { t: 0, pos: [-12, 6.5, 26], look: [0, 2.6, -3] },
    { t: 0.4, pos: [-6, 4.2, 19], look: [0, 1.8, -1], d: (c("towers", 12)) - 0.4, e: E.inOutSine },
    { t: c("trapped", 16) - 0.8, pos: [5.5, 1.5, 7.5], look: [0, 0.9, 0], d: 4 },
    { t: c("tara", 26) - 0.6, pos: [tx + 2.2, 1.45, 6.4], look: [tx - 0.2, 1.0, 1.6], d: 2.4 },
    { t: c("thatsTara", 32) - 0.3, pos: [0, 7.5, 18.5], look: [0, 1.6, 0], d: 5 },
    { t: c("four", 52) - 0.8, pos: [0, 8.5, 15.5], look: [0, 0.4, 2], d: 2.4 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    // weather: clouds gather and darken, a storm, then it clears as Tara's story begins
    const gather = ramp(t, 0.2, 6), dark = ramp(t, c("clouds", 4), 2.5) * (1 - ramp(t, c("thatsTara", 30), 6));
    const raining = win(t, c("clouds", 4) + 2.0, c("thatsTara", 30) + 3, 1.2);
    const fl = flashAt(t, [c("clouds", 4) + 1.8, c("towers", 10) + 2.4, c("trapped", 16) + 1.2]);
    W.mood({ storm: dark * 0.95, flash: fl, aperture: t > c("tara", 26) - 0.6 && t < c("thatsTara", 30) ? 0.002 : 0.0005, bloom: 0.45 + fl });
    clouds.set(t, { fade: gather * (1 - ramp(t, c("four", 50) - 1, 2) * 0.7), dark, y: 7.2, x0: -22, x1: 22, z0: -9, z1: 1, wind: 0.5 });
    bolts[0].set({ x: -7, z: -8, top: 9, k: flashAt(t, [c("clouds", 4) + 1.8]) });
    bolts[1].set({ x: 9, z: -10, top: 9.5, k: flashAt(t, [c("towers", 10) + 2.4, c("trapped", 16) + 1.2]) });
    vil.set({ glow: dark });

    const drain = ramp(t, c("four", 50) - 1.2, 1.4);
    const wv = D.water.map((w, i) => w * ramp(t, c("trapped", 14) - 1.5 + 0.3 * i, 3 + w, E.inOutSine) * (1 - drain));
    sky.set(t, { rise: 1, water: wv, idxOp: 0, wave: 1 + 2 * raining });
    storm.set(t, { fade: raining, x0: -12, x1: 12, z0: -3, z1: 3, top: 10, speed: 11, surf: (x) => sky.surf(x, wv) });
    spl.set(t, { fade: raining, x0: sky.X(0) - 0.5, x1: sky.X(11) + 0.5, z0: -0.5, z1: 0.5, surf: (x) => sky.surf(x, wv) });
    const ro = raining * ramp(t, c("towers", 10), 1.5);
    runoff[0].set({ x: sky.X(0) - 1.9, y: 0, h: 0.02, w: 2.6 * ro, d: 1.6, fade: ro, op: 0.5, t });
    runoff[1].set({ x: sky.X(11) + 1.9, y: 0, h: 0.02, w: 2.6 * ro, d: 1.6, fade: ro, op: 0.5, t });

    // Tara steps out
    const tk = ramp(t, c("tara", 26) - 0.8, 1.2);
    tara.set({ x: lerp(tx - 2, tx, tk), z: 1.6, hop: Math.abs(Math.sin(t * 6)) * 0.08 * (tk < 1 ? 1 : 0), fade: tk, glow: 1, refDist: 9 });

    const total = wv.reduce((a, b) => a + b, 0), done = t >= c("six", 1e9);
    text(count, `<div style="text-align:center;background:${P.raised};border:2px solid ${done ? P.found : P.rule};border-radius:16px;padding:14px 34px;box-shadow:0 18px 50px rgba(0,0,0,.18)">
      <div style="font-size:24px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">blocks of water</div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:84px;font-weight:700;color:${done ? P.foundInk : P.waterInk}">${done ? 6 : Math.floor(total + 1e-6)}</div></div>`);
    hud(count, 1660, 250, win(t, c("trapped", 1e9) + 1, c("four", 1e9) - 1, 0.4), { ax: -50, ay: -50, scale: 1 + 0.1 * Math.sin(Math.PI * clamp((t - c("six", 1e9)) / 0.5)) });
    hud(title, 960, 200, win(t, c("title", 1e9), c("six", 1e9) - 0.2, 0.6), { ax: -50, ay: 0, scale: lerp(0.96, 1, ramp(t, c("title", 1e9), 2, E.out)) });

    // tool cards drop onto the ground and flip face up as each is named
    TOOLS.forEach((_, i) => {
      const k = ramp(t, c("four", 1e9) + i * 0.15, 0.8, E.outBack), x = (i - 1.5) * 3.3;
      const f = ramp(t, c(`c${i + 1}`, 1e9), 0.6, E.inOut);
      cards[i].set({ x, y: lerp(5, 0.08, k), z: 2.8, w: 3.0, h: 1.3, d: 0.1, rx: -Math.PI / 2, fade: k, color: f > 0.5 ? P.raised : P.stone, edge: f > 0.5 ? P.coral : P.stoneEdge });
      pin(W, cardL[i], [x, 0.16, 2.8], f, { refDist: 14, scale: lerp(0.7, 1, f) });
    });
  }
  return { W, frame: frame_ };
}
