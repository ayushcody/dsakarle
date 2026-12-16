// s03 "Tool 2: tallest so far": a walker with a lantern walks 3 1 4 1 5 9 2 6; a teal shelf holds the running
// max from the left (3 3 4 4 5 9 9 9, code/examples.json runMax) and only steps up. Then it walks back and an
// indigo shelf holds the running max from the right (9 9 9 9 9 9 6 6).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, stepped, keyed, walker, shelf } from "./lib.js";
import { skyline } from "./sky.js";
import { cinematic, backdrop, cloud, splashes, sunDisc, water2 } from "./cine.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur;
  const brow = eyebrow(W, info.index, info.title, "Trapping rain water");
  const U = 0.36, N = D.run.length;
  const sky = skyline(W, D.run, { U, gap: 1.25, refDist: 13 });
  const wk = walker(W, P.teal, { name: "Tara" }), wk2 = walker(W, P.teal, { name: "Tara" });
  const bd = backdrop(W);
  const shL = shelf(W, N, { color: P.teal, z: 0.25, d: 0.7 }), shR = shelf(W, N, { color: P.indigo, z: -0.3, d: 0.7 });
  const seq = tag(W, "", { size: 40 });
  const up = tag(W, "only goes up ↑", { font: "hand", size: 60, color: P.teal });
  const mark = tag(W, "a high-water mark", { font: "hand", size: 58, color: P.ink2 });
  const fromL = tag(W, "tallest from the left", { size: 34, weight: 600, color: P.teal });
  const fromR = tag(W, "tallest from the right", { size: 34, weight: 600, color: P.indigo });

  const cam = camRig([
    { t: 0, pos: [-3.5, 3.4, 12.5], look: [-0.8, 1.6, 0] },
    { t: 1, pos: [0.5, 3.8, 13.5], look: [0.3, 1.7, 0], d: 9 },
    { t: (cue.other ?? 30) - 0.4, pos: [1.6, 4.2, 13.5], look: [0.2, 1.8, 0], d: 4 },
  ]);

  function frame_(t) {
    const c = cam(t); W.look(c.pos, c.look, t);
    brow(t, DUR);
    W.mood({ storm: 0.15, aperture: 0.0008, bloom: 0.5 }); bd.set(t, { dark: 0.15 });
    sky.set(t, { rise: D.run.map((_, i) => ramp(t, 0.2 + i * 0.08, 0.7, E.outBack)), valOp: 1 });
    // left walk: one step per number read ("Three, one, four, …" up to "The tallest so far goes")
    // one step per number as it's spoken (cues s0..s7)
    const at = (i) => cue[`s${i}`] ?? 2 + i * 1.5;
    const keys = D.run.map((_, i) => [at(i), i]);
    const pos = keyed(t, [[0, 0], ...keys], 0.35);
    const reached = Math.floor(stepped(t, [[0, -1], ...keys]));
    const back = ramp(t, cue.other ?? 1e9, 0.5);
    const xL = lerp(sky.X(0), sky.X(N - 1), pos / (N - 1));
    const hop = Math.abs(Math.sin(Math.PI * (pos % 1))) * 0.25;
    wk.set({ x: xL, z: 2.1, hop, fade: ramp(t, 0.6, 0.5) * (1 - back), value: reached >= 0 ? D.runMax[reached] : "–", glow: 1, refDist: 13 });
    D.run.forEach((_, i) => {
      const k = ramp(t, at(i), 0.4, E.outBack);
      shL.set(i, { x: sky.X(i), y: D.runMax[i] * U + 0.08, w: 1.25, fade: k * lerp(1, 0.55, back), op: 0.85 });
    });
    // the read-back: "three, three, four, four, five, nine, nine, nine"
    const lit = D.runMax.map((_, i) => ramp(t, at(i) + 0.25, 0.2));
    text(seq, `<div style="font-size:24px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3};margin-bottom:4px;text-align:center">towers / lantern height</div><div style="font-family:'JetBrains Mono',monospace;font-size:50px;font-weight:700;color:${P.ink3}">${D.run.map((v) => `<span style="display:inline-block;width:64px;text-align:center">${v}</span>`).join("")}</div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:50px;font-weight:700;color:${P.teal};margin-top:4px">${D.runMax.map((v, i) => `<span style="display:inline-block;width:64px;text-align:center;opacity:${lit[i].toFixed(2)}">${v}</span>`).join("")}</div>`);
    hud(seq, 960, 185, win(t, at(0) - 0.3, cue.other ?? 1e9, 0.4), { ax: -50, ay: -50 });
    pin(W, up, [sky.X(N - 1) + 0.6, 9 * U + 0.8, 0], win(t, cue.up ?? 1e9, cue.other ?? 1e9, 0.4), { refDist: 13, ax: -100 });
    pin(W, mark, [sky.X(1), 4 * U + 1.0, 0], win(t, cue.mark ?? 1e9, cue.other ?? 1e9, 0.4), { refDist: 13 });

    // right walk
    const a2 = (cue.other ?? 1e9) + 0.8, b2 = (cue.oneWalk ?? a2 + 4);
    const at2 = (j) => a2 + (j / N) * (b2 - a2); // j-th step from the right
    const keys2 = D.run.map((_, j) => [at2(j), N - 1 - j]);
    const pos2 = keyed(t, [[0, N - 1], ...keys2], 0.3);
    const reached2 = stepped(t, [[0, N], ...keys2]);
    wk2.set({ x: lerp(sky.X(0), sky.X(N - 1), pos2 / (N - 1)), z: 2.1, face: -1, hop: Math.abs(Math.sin(Math.PI * (pos2 % 1))) * 0.25, fade: back, value: reached2 < N ? D.runMaxRight[reached2] : "–", glow: 1, refDist: 13 });
    D.run.forEach((_, i) => shR.set(i, { x: sky.X(i), y: D.runMaxRight[i] * U + 0.08, w: 1.25, fade: ramp(t, at2(N - 1 - i), 0.4, E.outBack), op: 0.85 }));
    pin(W, fromL, [sky.X(0) - 0.8, D.runMax[0] * U + 0.1, 0.3], win(t, (cue.other ?? 1e9) + 0.2, 1e9, 0.4), { refDist: 13, ax: -100 });
    pin(W, fromR, [sky.X(N - 1) + 0.8, D.runMaxRight[N - 1] * U + 0.1, -0.3], win(t, b2, 1e9, 0.4), { refDist: 13, ax: 0 });
  }
  return { W, frame: frame_ };
}
