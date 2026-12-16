// s09 "Spot it": the lesson's recognise.useWhen keywords, then its three examples (titles from
// content/topics/sliding-window.json examples) sort into "reach for it"; recognise.quiz[1] (two numbers anywhere in a
// sorted array → two pointers) and quiz[2] (subarray sums with negatives → prefix sum) sort into "not this".
// Behind: the train waits at a country station in the late afternoon; Tara and Arjun on the platform.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, text, tara, arjun } from "./lib.js";
import { cinematic, sunDisc } from "./cine.js";
import { carriage, track, scenery, platform, panel } from "./rail.js";

const CARDS = [
  ["ex1", 0, "Maximum Average Subarray I"],
  ["ex2", 0, "Minimum Size Subarray Sum"],
  ["ex3", 0, "Longest Substring Without Repeating Characters"],
  ["tp", 1, "Two numbers anywhere, sorted → two pointers"],
  ["ps", 1, "Subarray sums with negatives → prefix sums"],
];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title);
  const car = carriage(W, { len: 12, windows: [[-5.4, -3.6], [-1.8, 1.8], [3.6, 5.4]], interior: true });
  const eng = carriage(W, { len: 10, windows: [[-4, -2.4], [-1.6, 0], [0.8, 2.4]], engine: true });
  const rails = track(W, {});
  const scen = scenery(W, { n: 30, z0: -7, z1: -24, poles: 6, poleZ: -3.4, seed: 41 });
  const plat = platform(W, { x0: -22, x1: 22, z: 3.3 });
  const sun = sunDisc(W);
  const T = tara(W, { lantern: false }), A = arjun(W, { lantern: false });
  const heads = ["reach for it", "not this"].map((s, i) => tag(W, `<span style="font-size:34px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:${i ? P.ink2 : P.foundInk}">${i ? "✕ " : "✓ "}${s}</span>`, { size: 40, style: `background:${P.raised};border:3px solid ${i ? P.ink3 : P.found};border-radius:14px;padding:10px 24px` }));
  const cards = CARDS.map(([, side, s]) => tag(W, `<div style="width:780px;white-space:normal;font-size:50px;font-weight:650;line-height:1.2;color:${P.ink}">${s}</div>`, { size: 44, style: `background:${P.raised};border:2px solid ${side ? P.rule : P.found};border-left:10px solid ${side ? P.ink3 : P.found};border-radius:14px;padding:14px 26px;box-shadow:0 14px 40px rgba(0,0,0,.18)` }));
  const keys = tag(W, "", { size: 40 });

  const cam = camRig([
    { t: 0, pos: [2, 3.6, 16], look: [1, 3.3, 0] },
    { t: 0.3, pos: [0.5, 3.4, 15], look: [0.5, 3.3, 0], d: DUR },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.55, aperture: 0.0012, bloom: 0.45 });
    sun.set({ k: 0.7, x: 30, y: 7, z: -90 });
    car.set({ x: -3, near: 1 }); eng.set({ x: 9.3, near: 1 }); rails.set({}); scen.set(0, {}); plat.set({});
    T.set({ x: -1.2, y: 0.9, z: 3.0, scale: 1.7, refDist: 14 }); A.set({ x: 1.0, y: 0.9, z: 3.0, scale: 1.8, refDist: 14 });
    // the keywords of recognise.useWhen
    text(keys, panel(P, `<span style="font-size:48px;font-weight:650;color:${P.ink}">contiguous · subarray · substring · k in a row</span>`));
    hud(keys, 960, 140, win(t, c("keys", 1), c("ex1", 8) - 0.3, 0.4), { ax: -50, ay: 0 });
    const colX = [480, 1440];
    heads.forEach((h, i) => hud(h, colX[i], 150, win(t, c(i ? "tp" : "ex1", 8) - 0.6, DUR - 0.4, 0.4), { ax: -50, ay: 0 }));
    const slot = [0, 0];
    CARDS.forEach(([k, side], i) => {
      const t0 = c(k, 1e9), s = slot[side]++;
      const fly = ramp(t, t0, 0.8, E.outBack);
      const x = lerp(960, colX[side], ramp(t, t0 + 0.15, 0.7, E.inOut)), y = lerp(560, 225 + s * (side ? 150 : 122), ramp(t, t0 + 0.15, 0.7, E.inOut));
      hud(cards[i], x, y, clamp(fly * 1.5) * win(0, -1, 1e9) * (1 - ramp(t, DUR - 0.5, 0.4)), { ax: -50, ay: 0, scale: lerp(1.1, 1.0, ramp(t, t0 + 0.15, 0.7)) });
    });
  }
  return { W, frame: frame_ };
}
