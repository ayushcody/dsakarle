// s09 "Recap": three recap lines with the four tool cards flipping face up; the self-test on 4 2 0 3 2 5 with the
// rain held mid-air; on "The answer is nine" it falls and fills 0 2 4 1 2 0 = 9 (code/examples.json example2);
// then the "Your turn." end card.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, card, rain, plate } from "./lib.js";
import { skyline } from "./sky.js";
import { cinematic, backdrop, cloud, splashes, sunDisc, water2 } from "./cine.js";
import D from "./data.js";

const LINES = [
  ["l1", "Water over a spot = min(tallest left, tallest right) − its height."],
  ["l2", "A lantern that only goes up finds the tallest in one walk."],
  ["l3", "Two walkers, always moving the lower one: no lists."],
];
const TOOLS = ["Write it down", "Tallest so far", "Shorter wall wins", "Two walkers"];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur;
  const brow = eyebrow(W, info.index, info.title, "Trapping rain water");
  const E2 = D.example2, QX = 30;
  const sky = skyline(W, E2.H, { cx: QX, U: 0.55, gap: 1.1 });
  const storm = rain(W, { n: 300, seed: 5 });
  const bd = backdrop(W, { cx: 0 });
  const sun = sunDisc(W);
  const home = skyline(W, D.H, { cx: 0 });
  const qcl = cloud(W, 23, { n: 12 });
  const spl = splashes(W, 40, 17);
  const lines = LINES.map(([, s], i) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:22px">${i + 1}</span>${s}`, { size: 44, weight: 500, color: P.ink, style: `background:${theme === "dark" ? "rgba(18,17,16,.7)" : "rgba(250,250,249,.82)"};padding:6px 18px;border-radius:12px` }));
  const cards = TOOLS.map(() => card(W, { edge: P.coral }));
  const cardL = TOOLS.map((s, i) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:12px">${i + 1}</span>${s}`, { size: 38, weight: 600, color: P.ink }));
  const q = tag(W, "", { size: 40 });
  const total = plate(W, "water", { valueSize: 84 });
  const end = tag(W, `<div style="text-align:center"><div style="font-size:120px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
    <div style="font-size:46px;color:${P.ink2};margin-top:14px">Open the problem and write it yourself.</div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:40px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40 });

  const cam = camRig([
    { t: 0, pos: [3, 1.8, 11], look: [-4, 4.5, -40] },
    { t: 0.4, pos: [1.5, 2.6, 12.5], look: [-3, 3.2, -40], d: (cue.l1 ?? 8) - 1.6 },
    { t: (cue.l1 ?? 8) - 1.2, pos: [0.6, 7.8, 15.0], look: [0.2, -0.4, 0], d: 1.8 },
    { t: (cue.test ?? 14) - 0.4, pos: [QX + 0.5, 3.6, 11], look: [QX, 1.3, 0], d: 2.6 },
    { t: (cue.turn ?? 40) - 0.6, pos: [QX, 7.5, 13], look: [QX, 0.4, -1], d: 2.6 },
  ]);

  function frame_(t) {
    const c = cam(t); W.look(c.pos, c.look, t);
    brow(t, DUR);
    const sunK = ramp(t, cue.sun ?? 1, 4, E.inOutSine);
    const qStorm = win(t, cue.test ?? 1e9, (cue.nine ?? 1e9) + 4, 0.8);
    W.mood({ storm: 0.35 * (1 - sunK) + 0.4 * qStorm, sun: sunK * (1 - 0.6 * qStorm), aperture: 0.0008, bloom: 0.5 });
    // the village towers, full of water, glint in the morning light (they leave as the recap starts)
    home.set(t, { rise: 1, water: D.water, fade: 1 - ramp(t, (cue.l1 ?? 1e9) - 0.8, 0.8), wave: 0.6 }); bd.set(t, { dark: 0.3 * (1 - sunK), cloudFade: 0.9 - 0.5 * sunK });
    sun.set({ k: sunK, x: -16, y: 10, z: -70 });
    qcl.set({ x: QX, y: 5.2, z: -0.3, s: 0.9, dark: 0.55, fade: qStorm });
    const endK = ramp(t, cue.turn ?? 1e9, 0.7);
    LINES.forEach(([k], i) => hud(lines[i], 96, 160 + i * 74, win(t, cue[k] ?? 1e9, (cue.test ?? 1e9) - 0.5, 0.4)));
    // the four tool cards lie on the floor and flip face up with the recap
    const flips = [cue.l1, cue.l2, cue.l1 ? (cue.l1 + 1.5) : 1e9, cue.l3];
    TOOLS.forEach((_, i) => {
      const k = ramp(t, 0.3 + i * 0.15, 0.6, E.outBack), x = (i - 1.5) * 3.0, f = ramp(t, flips[i] ?? 1e9, 0.6);
      cards[i].set({ x, y: 0.08 + (1 - ramp(t, (cue.l1 ?? 1e9) - 0.8, 0.8)) * -0.5, z: 1.0, w: 2.8, h: 1.3, d: 0.1, rx: -Math.PI / 2, ry: 0, fade: k * (1 - ramp(t, cue.test ?? 1e9, 0.5)), color: f > 0.5 ? P.raised : P.stone, edge: f > 0.5 ? P.coral : P.stoneEdge });
      pin(W, cardL[i], [x, 0.16, 1.0], f * (1 - ramp(t, cue.test ?? 1e9, 0.5)), { refDist: 12, scale: lerp(0.6, 1, f) });
    });
    // the self-test
    const qk = ramp(t, cue.test ?? 1e9, 0.6);
    const rise = E2.H.map((_, i) => ramp(t, (cue.test ?? 1e9) + 0.6 + i * 0.12, 0.6, E.outBack));
    const nine = cue.nine ?? 1e9;
    const wv = E2.water.map((w, i) => w * ramp(t, nine + 0.4 + i * 0.15, 1.6, E.inOutSine));
    sky.set(t, { rise, water: wv, valOp: qk * (1 - ramp(t, nine, 0.5)), wlOp: E2.water.map((_, i) => ramp(t, (cue.cols ?? nine + 2) + i * 0.5, 0.3) * (1 - endK)), fade: 1 - endK * 0.7 });
    // rain hangs in the air until the answer, then falls
    const rt = t < nine ? nine - 0.001 : t;
    spl.set(t, { fade: win(t, (cue.nine ?? 1e9) + 0.3, (cue.turn ?? 1e9), 0.4), x0: QX - 3.3, x1: QX + 3.3, z0: -0.5, z1: 0.5, surf: (x) => sky.surf(x, wv) });
    storm.set(rt, { fade: win(t, (cue.test ?? 1e9) + 1, (cue.turn ?? 1e9) - 0.3, 0.5), x0: QX - 3.4, x1: QX + 3.4, z0: -0.8, z1: 0.8, top: 4.8, speed: 7, surf: (x) => sky.surf(x, wv) });
    text(q, `<div style="text-align:center;background:${P.raised};border:2px solid ${P.rule};border-radius:16px;padding:16px 36px"><div style="font-size:26px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">Self-test</div><div style="font-size:52px;font-weight:600;color:${P.ink};margin-top:6px">How much water stays?</div><div style="font-size:34px;color:${P.ink2};margin-top:4px;opacity:${win(t, cue.pause ?? 1e9, nine, 0.3).toFixed(2)}">pause and work it out</div></div>`);
    hud(q, 960, 150, win(t, cue.test ?? 1e9, cue.turn ?? 1e9, 0.4), { ax: -50, ay: 0 });
    const sum = wv.reduce((a, b) => a + b, 0), done = t >= nine + 2.4;
    total.set({ x: QX + 4.6, y: 3.2, z: -1.2, value: done ? 9 : Math.floor(sum + 1e-6), valueColor: done ? P.foundInk : P.waterInk, accent: done ? P.found : undefined, fade: win(t, nine, cue.turn ?? 1e9, 0.4), refDist: 12 });
    hud(end, 960, 470, endK, { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, cue.turn ?? 1e9, 0.7, E.out)) });
    hud(mark, 1824, 1000, endK, { ax: -100, ay: -100 });
  }
  return { W, frame: frame_ };
}
