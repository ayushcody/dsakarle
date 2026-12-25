// s10 "Into the city": dusk; the train glides into the city station (lit windows, city lights). Three recap lines with
// the two tool cards. Self-test on Auntie's first seven hours 4 7 3 9 12 8 5 (code/examples.json test): the coral window
// hangs over the first three while the viewer pauses; then it slides through 14 19 24 29 25 (testSums) and settles on
// 9 12 8 = 29 in found green. End card: "Your turn", the Stage track "Fixed size (k)".
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, tile, frame, tara, arjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { carriage, track, scenery, platform, city, seat, CAR, statCard, panel, tint as tnt, onTint, glassK } from "./rail.js";
import D from "./data.js";

const LINES = [["l1", "A window: neighbours from left to right."], ["l2", "Slide it: add what enters, drop what leaves."], ["l3", "In once, out at most once: O(n)."]];
const TOOLS = ["Array", "Two pointers"];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 170 });
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title);
  const hero = carriage(W, { len: 12, windows: [[-5.4, -3.6], [-1.8, 1.8], [3.6, 5.4]], interior: true, benches: [-2.75, 2.75] });
  const eng = carriage(W, { len: 10, windows: [[-4, -2.4], [-1.6, 0], [0.8, 2.4]], engine: true });
  const back = carriage(W, { len: 12, windows: [[-5.4, -3.6], [-2.6, -0.8], [0.8, 2.6], [3.6, 5.4]] });
  const rails = track(W, { x0: -90, x1: 30 });
  const scen = scenery(W, { n: 20, z0: -7, z1: -14, poles: 8, poleZ: -3.4, seed: 51, x0: -45, x1: 45 });
  const town = city(W, { x0: -30, n: 16, z: -15 });
  const plat = platform(W, { x0: -24, x1: 24, z: 3.3 });
  const T = tara(W, { lantern: false }), A = arjun(W, { lantern: false });
  const lines = LINES.map(([, s], i) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:20px">${i + 1}</span>${s}`, { size: 50, weight: 600, color: P.ink, style: `background:${theme === "dark" ? "rgba(18,17,16,.82)" : "rgba(250,250,249,.9)"};padding:10px 24px;border-radius:14px` }));
  const chips = TOOLS.map((s, i) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:12px">${i + 1}</span>${s}`, { size: 44, weight: 650, color: P.ink, style: `background:${P.raised};border:2px solid ${P.coral};padding:8px 22px;border-radius:12px` }));
  // the self-test, on the platform's far end
  const QX = 40, TV = D.test, TX = (i) => QX + (i - 3) * 1.5;
  const qt = TV.map((v) => tile(W, String(v), { w: 1.25, h: 1.25, d: 0.8, size: 80 }));
  const qi = TV.map((_, i) => tag(W, String(i), { font: "mono", size: 40, weight: 600, color: P.ink3 }));
  const qf = frame(W, { r: 0.1 });
  const q = tag(W, "", { size: 40 }), sum = tag(W, "", { size: 40 });
  const end = tag(W, `<div style="text-align:center;background:${theme === "dark" ? "rgba(18,17,16,.86)" : "rgba(250,250,249,.9)"};border-radius:28px;padding:40px 80px;box-shadow:0 24px 70px rgba(0,0,0,.3)"><div style="font-size:124px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
    <div style="font-size:50px;color:${P.ink2};margin-top:10px">Step through it yourself</div>
    <div style="display:inline-block;margin-top:26px;font-size:40px;font-weight:650;color:${P.ink};background:${P.raised};border:2px solid ${P.coral};border-radius:999px;padding:10px 30px">Stage track · Fixed size (k)</div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 44 });

  const test = c("test", 20), ans = c("answer", 40), sl = c("slides", 44), oa = c("oneadd", 50), turn = c("turn", 54);
  // the train brakes into the station from 5.6 units/s (it was 12.5: the sleepers moved ~45% of their spacing a frame and
  // strobed backwards)
  const arrive = (t) => 18 * (1 - Math.exp(-t / 3.2));
  const cam = camRig([
    { t: 0, pos: [10, 3.2, 17], look: [0, 2.6, -2] },
    { t: 0.3, pos: [4, 3.4, 15], look: [-1, 2.8, -2], d: Math.max(3, c("l1", 8) - 0.6) },
    { cut: true, t: test - 0.6, pos: [QX, 4.6, 11.5], look: [QX, 1.0, 0]},
    { t: turn - 0.4, pos: [QX - 4, 2.6, 13], look: [QX - 14, 5.5, -16], d: 3.41 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = 0.75 + 0.25 * ramp(t, 0, 10);
    W.mood({ sun: 0.75 * dusk, storm: 0.28 * dusk, aperture: 0.0006, bloom: 0.55 });
    const shift = arrive(t);
    scen.set(shift, { fade: 1 - ramp(t, 2, 4) }); rails.set({ shift });
    town.set({ glow: 0.6 + 0.4 * ramp(t, 1, 6) }); plat.set({});
    const tx = 0;
    hero.set({ x: tx, near: 1, glow: 1 }); eng.set({ x: tx + 12.3, near: 1, glow: 1 }); back.set({ x: tx - 12.3, near: 1, glow: 1 });
    seat(T, { x: -2.2, y: CAR.FY + 0.33, z: -0.55, scale: 1.4, ry: 0.4, refDist: 12, nameOp: 0 });
    seat(A, { x: 2.2, y: CAR.FY + 0.33, z: -0.55, scale: 1.5, ry: -0.4, refDist: 12, nameOp: 0 });
    // recap lines + the two tool cards
    LINES.forEach(([k], i) => hud(lines[i], 96, 170 + i * 96, win(t, c(k, 4 + i * 3), test - 0.5, 0.4)));
    chips.forEach((ch, i) => hud(ch, 96 + i * 300, 470, win(t, c("l1", 4) + 0.4 + i * 0.2, test - 0.5, 0.4) * (1 + 0 * i)));
    // the self-test
    const qk = (i) => ramp(t, test + 0.3 + i * 0.12, 0.6, E.outBack);
    const slideK = clamp((t - sl) / Math.max(1, oa - sl)), pos = t < sl ? (t >= ans ? 3 : 0) : t < oa ? Math.min(4, Math.floor(slideK * 5)) : 3;
    const solved = t >= ans && (t < sl || t >= oa);
    TV.forEach((_, i) => {
      const inW = t >= test + 1 && i >= pos && i <= pos + 2;
      qt[i].set({ x: TX(i), y: lerp(-1.4, 0, qk(i)), fade: clamp(qk(i) * 1.4) * (1 - ramp(t, turn - 0.2, 0.6)), ...tnt(W, inW ? (solved ? P.found : P.coral) : null, solved ? 0.5 : 0.3), color: inW && solved ? onTint(W, P.foundInk) : P.ink, refDist: 11 });
      pin(W, qi[i], [TX(i), 0.02, 0.95], qk(i) * (1 - ramp(t, turn, 0.5)), { refDist: 11 });
    });
    const hang = t < ans ? 0.35 + 0.08 * Math.sin(t * 2.2) : 0;       // held up in the air until the answer
    qf.set({ x0: TX(pos) - 0.72, x1: TX(pos + 2) + 0.72, y: hang, z: 0, h: 1.7, d: 1.0, color: solved ? P.found : P.coral, fade: ramp(t, test + 1, 0.5) * (1 - ramp(t, turn, 0.5)), glass: glassK(W, 0.06) });
    text(q, panel(P, `<div style="font-size:30px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">Self-test · k = 3</div><div style="font-size:54px;font-weight:650;color:${P.ink};margin-top:6px">Which three hours are busiest?</div><div style="font-size:40px;color:${P.ink2};margin-top:4px;opacity:${win(t, c("pause", 1e9), ans, 0.3).toFixed(2)}">pause and work it out</div>`));
    hud(q, 960, 130, win(t, test, ans, 0.4), { ax: -50, ay: 0 });
    const sv = t < ans ? null : t < sl || t >= oa ? D.testSums[3] : D.testSums[pos];
    text(sum, statCard(P, "window sum", sv ?? "", { size: 96, color: solved ? P.foundInk : P.ink, edge: solved ? P.found : P.coral, bw: 3 }));
    pin(W, sum, [TX(pos + 1), 2.8, 0], sv === null ? 0 : win(t, ans, turn - 0.3, 0.3), { ax: -50 });
    hud(end, 960, 500, ramp(t, turn, 0.7), { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, turn, 0.7, E.out)) });
    hud(mark, 1824, 1010, ramp(t, turn + 0.3, 0.6), { ax: -100, ay: -100 });
    void tx;
  }
  return { W, frame: frame_ };
}
