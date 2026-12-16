// s02 "What you need first": the lesson's one prereq (arrays) plus sorted order (series plan opener).
// Tool 1, the locker row: same-size boxes from index 0; one jump lands straight on the middle box.
// Tool 2, a staircase of the Find preset's sorted numbers; one step too low greys every step to its left.
// Each tool becomes a card that drops into Tara's satchel (they come back in the recap).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill, pin, line, bar, tara as mkTara } from "./lib.js";
import { cinematic } from "./cine.js";
import { station, row, card2, mono, cap, moodOf, PY } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }, { floorY: PY }), { fogNear: 30, fogFar: 120 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search");
  const st = station(W, { cx: 12 });
  const CX = 12, RZ = 2.2, L = row(W, { z: RZ, S: 1.1, cx: CX, max: 7 });
  const wood = theme === "dark" ? "#6B4E36" : "#8A6748";
  const hop = line(W, [[CX - 4.8, 0.3, RZ + 1.2], [CX - 2.4, 3.2, RZ + 0.8], [CX, 1.3, RZ]], { color: P.coral, r: 0.05 });
  const steps = D.nums.map(() => bar(W, { w: 0.95, d: 1.0 }));
  const stepL = D.nums.map((v) => pill(W, String(v), { font: "mono", size: 52, color: P.ink }));
  const low = pill(W, "too low", { size: 46, color: P.coralInk }), lows = pill(W, "too low as well", { size: 46, color: P.ink2 });
  const tara = mkTara(W, { lantern: false });
  const tools = card2(W), word = card2(W);
  const tSame = c("same", 5), tJump = c("jump", 9), tMid = c("middle", 12), tSorted = c("sorted", 15), tClimb = c("climbs", 18), tLow = c("low", 21), tLows = c("lows", 23);
  const cam = camRig([
    { t: 0, pos: [CX - 1.0, 3.4, 11.5], look: [CX - 0.6, 1.0, RZ] },
    { t: tSorted - 0.5, pos: [CX + 0.4, 3.8, 12.5], look: [CX + 0.4, 1.8, RZ - 0.3], d: 2.2 },
  ]);
  const SX = (i) => CX + (i - 4) * 1.05, SH = (v) => 0.35 + v / 26; // step heights grow with the value

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.3);
    st.set(t, { lantern: lan });
    // tool 1: the locker row (callback to the Arrays film), and one jump straight to the middle
    const out1 = ramp(t, tSorted - 0.6, 0.6);
    L.set(t, { vals: [...Array(7)].map(() => ""), n: 7, refDist: 11, fade: ramp(t, 0.1, 0.5) * (1 - out1), idxOp: ramp(t, c("zero", 7), 0.4),
      lift: (i) => 1.6 * (1 - ramp(t, 0.15 + i * 0.12, 0.6, E.outBack)), tintOf: (i) => (i === 3 && t >= tMid ? P.coral : wood), text: false,
      mid: 3, midOp: ramp(t, tMid, 0.4, E.outBack) * (1 - out1) });
    hop.draw(ramp(t, tJump, 0.8, E.inOut), (1 - ramp(t, tMid + 1.2, 0.5)) * (1 - out1));
    tara.set({ x: lerp(CX - 4.6, CX - 5.4, out1), z: RZ + 1.3, scale: 1.4, fade: 1, glow: 0.3, refDist: 10, nameOp: win(t, 0.4, 4, 0.3), hop: 0.18 * Math.sin(Math.PI * clamp((t - tJump) / 0.6)) });
    // tool 2: the sorted staircase (it only climbs); one step too low, so every step to its left is too
    D.nums.forEach((v, i) => {
      const k = ramp(t, tSorted + 0.2 + i * 0.12, 0.6, E.outBack), gone = i < 4 && t >= tLows, hot = i === 4 && t >= tLow;
      steps[i].set({ x: SX(i), z: RZ - 0.4, h: SH(v) * k, fade: k > 0.01 ? 1 : 0, color: hot ? P.coral : gone ? (theme === "dark" ? "#3A3633" : "#9A938B") : (theme === "dark" ? "#7A6E62" : "#E2D6BC") });
      pin(W, stepL[i], [SX(i), SH(v) * k + 0.45, RZ - 0.4], k * (gone ? 0.55 : 1), { refDist: 12 });
    });
    pin(W, low, [SX(4), SH(D.nums[4]) + 1.35, RZ - 0.4], win(t, tLow, 1e9, 0.3), { refDist: 12 });
    pin(W, lows, [SX(1.5), 2.4, RZ - 0.4], win(t, tLows, 1e9, 0.3), { refDist: 12 });
    // the docked word for each tool (top), and the satchel of tool cards (left column)
    word.set(t < tSorted - 0.3 ? `<div style="font-size:56px;font-weight:700">${mono("1", P.coral, 56)} an array</div>` : `<div style="font-size:56px;font-weight:700">${mono("2", P.coral, 56)} sorted: small → large</div>`,
      960, 165, win(t, c("array", 2), tSorted - 0.3, 0.3) + win(t, tSorted, 1e9, 0.3), { edge: P.coral });
    const k1 = ramp(t, tSorted - 0.5, 0.6, E.outBack), k2 = ramp(t, DUR - 1.6, 0.6, E.outBack);
    tools.set(`${cap("Tara's satchel", P.ink3, 28)}<div style="font-size:46px;font-weight:650;text-align:left;margin-top:6px;opacity:${k1.toFixed(2)}">${mono("1", P.coral, 46)} Array</div><div style="font-size:46px;font-weight:650;text-align:left;opacity:${k2.toFixed(2)}">${mono("2", P.coral, 46)} Sorted</div>`,
      70, 880, win(t, tSorted - 0.5, 1e9, 0.3), { ax: 0, ay: -50, edge: P.amber, pad: "14px 30px" });
  }
  return { W, frame: frame_ };
}
