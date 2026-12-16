// s05 "Two traps".
// Trap 1 (lesson recognise.notWhen[2]): with negatives, dropping a number can RAISE the sum. Worked example:
//   window [−3, 4, 2] sums to 3; drop −3 → 4 + 2 = 6. The sum went up, not down.
// Trap 2 (template.notes[1]): shrink with while, not if. Real run, data/variable/trace.json (nums 2 3 1 2 4 3, target 7):
//   frame 14: window 3 1 2 4 (indices 1–4) = 10 ≥ 7 → frame 15: drop 3 → 1 2 4 = 7, still ≥ 7 → frame 18: drop 1 → 2 4 = 6 < 7, stop.
//   An `if` shrinks once (to 7) and moves on, so it never tries the shorter windows.
import { E, ramp, bump, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, tile, frame, plate, note, bar } from "./lib.js";

const NEG = [-3, 4, 2], NX = (i) => (i - 1) * 1.28;
const VN = [2, 3, 1, 2, 4, 3], VX = (i) => 30 + (i - 2.5) * 1.28;

export default function create({ canvas, overlay, theme, info }) {
  const W = studio({ canvas, overlay, theme });
  const P = W.P, cue = info.cues, D = info.dur;
  const brow = eyebrow(W, info.index, info.title);

  const nt = NEG.map((n) => tile(W, n < 0 ? `−${-n}` : String(n), { color: n < 0 ? P.error : P.ink }));
  const nf = frame(W);
  const gauge = bar(W, { w: 0.9, d: 0.9 });
  const gaugeV = tag(W, "", { font: "mono", size: 80, weight: 700, color: P.ink });
  const gaugeCap = tag(W, "window sum", { size: 30, weight: 600, color: P.ink3, style: "letter-spacing:0.08em;text-transform:uppercase" });
  const expect = note(W, "expected: down ↓", { size: 58, color: P.ink2 });
  const got = note(W, "got: up ↑", { size: 64, color: P.error });
  const t1 = tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral}">1</span>&nbsp; Negative numbers`, { size: 46, weight: 600, color: P.ink });

  const vt = VN.map((n) => tile(W, String(n)));
  const vf = frame(W);
  const sumP = plate(W, "window sum");
  const t2 = tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral}">2</span>&nbsp; Shrink with <b style="font-family:'JetBrains Mono',monospace">while</b>, not <b style="font-family:'JetBrains Mono',monospace">if</b>`, { size: 46, weight: 600, color: P.ink });
  const code = tag(W, "", { size: 40 });
  const holds = note(W, "", { size: 58 });

  const cam = camRig([
    { t: 0, pos: [-2.5, 4.2, 12.5], look: [0.6, 1.5, 0] },
    { t: 0.5, pos: [1.2, 4.6, 12], look: [0.8, 1.6, 0], d: 6 },
    { t: cue.second - 0.6, pos: [30.6, 4.8, 12.6], look: [30.4, 1.6, 0], d: 2.6 },
  ]);

  function frame_(t) {
    const c = cam(t); W.look(c.pos, c.look);
    brow(t, D);
    const out1 = 1 - ramp(t, cue.second ?? 1e9, 0.6);
    hud(t1, 96, 150, win(t, cue.first ?? 0.6, cue.second ?? 1e9, 0.4));

    // trap 1
    const dropK = ramp(t, cue.drop ?? 1e9, 0.7);
    NEG.forEach((n, i) => {
      const k = ramp(t, 0.3 + i * 0.12, 0.7, E.outBack);
      nt[i].set({ x: NX(i), y: lerp(-1.4, 0, k), lift: i === 0 ? -0.15 * dropK : 0, fade: k * out1 * (i === 0 ? lerp(1, 0.4, dropK) : 1), tint: P.coral, tintK: i > 0 || dropK < 0.5 ? 0.07 : 0, edge: n < 0 ? P.error : P.coral });
    });
    nf.set({ x0: lerp(NX(0), NX(1), dropK) - 0.62, x1: NX(2) + 0.62, h: 1.42, d: 1.05, fade: ramp(t, 0.6, 0.5) * out1 });
    const sum = dropK < 0.5 ? 3 : 6;                       // −3 + 4 + 2 = 3 → 4 + 2 = 6
    const gh = lerp(1.2, 2.4, dropK);                       // 0.4 units per 1
    gauge.set({ x: 3.4, z: -0.4, h: gh * ramp(t, 0.8, 0.6), color: dropK > 0.5 ? P.error : P.raised, fade: out1 });
    text(gaugeV, String(sum));
    pin(W, gaugeV, [3.4, gh + 0.6, -0.4], ramp(t, 1, 0.5) * out1, { refDist: 12, scale: 1 + 0.25 * bump(t, cue.drop ?? 1e9, 0.5) });
    pin(W, gaugeCap, [3.4, -0.1, 0.8], ramp(t, 1, 0.5) * out1, { refDist: 12 });
    pin(W, expect, [-0.2, 2.8, 0], win(t, cue.expecting ?? 1e9, cue.second ?? 1e9, 0.4), { refDist: 12 });
    pin(W, got, [-0.2, 2.1, 0], win(t, cue.raises ?? 1e9, cue.second ?? 1e9, 0.4), { refDist: 12 });

    // trap 2: real trace run, left edge from 1 → 2 → 3 under `while`
    const in2 = ramp(t, cue.second ?? 1e9, 0.6);
    hud(t2, 96, 150, win(t, cue.second ?? 1e9, 1e9, 0.4));
    const s1 = ramp(t, cue.shrink1 ?? 1e9, 0.6), s2 = ramp(t, cue.shrink2 ?? 1e9, 0.6);
    const L = lerp(lerp(1, 2, s1), 3, s2);
    VN.forEach((n, i) => {
      const k = ramp(t, (cue.second ?? 1e9) + 0.15 + i * 0.08, 0.6, E.outBack);
      const dropped = i < Math.round(L) && i >= 1;
      vt[i].set({ x: VX(i), y: lerp(-1.4, 0, k), fade: k * (i === 0 || i === 5 ? 0.45 : dropped ? 0.42 : 1), tint: P.coral, tintK: i >= Math.round(L) && i <= 4 ? 0.07 : 0, edge: i >= Math.round(L) && i <= 4 ? P.coral : P.edge });
    });
    vf.set({ x0: VX(L) - 0.62, x1: VX(4) + 0.62, h: 1.42, d: 1.05, fade: in2 });
    const S = s2 > 0.5 ? 6 : s1 > 0.5 ? 7 : 10;
    sumP.set({ x: 32.2, y: 3.5, z: -2.2, value: S, fade: in2, valueColor: S >= 7 ? P.foundInk : P.error, pop: 1 + 0.2 * Math.max(bump(t, cue.shrink1 ?? 1e9, 0.45), bump(t, cue.shrink2 ?? 1e9, 0.45)) });
    text(code, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:14px;padding:22px 30px;font-family:'JetBrains Mono',monospace;font-size:36px;line-height:1.5;color:${P.ink2}">
      <div><span style="color:${P.coral};font-weight:700">while</span> sum ≥ 7:</div><div>&nbsp;&nbsp;record, drop left</div>
      <div style="margin-top:10px;opacity:${0.35 + 0.65 * ramp(t, cue.ifNot ?? 1e9, 0.4)}"><s style="color:${P.error}">if</s> <span style="font-family:Inter;font-size:30px">shrinks once and moves on</span></div></div>`);
    hud(code, 96, 830, win(t, (cue.second ?? 1e9) + 0.8, 1e9, 0.4));
    text(holds, S >= 7 ? `<span style="color:${P.foundInk}">${S} ≥ 7: keep shrinking</span>` : `<span style="color:${P.error}">6 < 7: stop</span>`);
    pin(W, holds, [VX(3.5), -0.7, 1.4], win(t, cue.shrink1 ?? 1e9, 1e9, 0.3), { refDist: 12 });
  }
  return { W, frame: frame_ };
}
