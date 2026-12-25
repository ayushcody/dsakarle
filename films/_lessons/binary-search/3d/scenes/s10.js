// s10 "Spot it": the lesson's examples go to "reach for it" (Binary Search, Search Insert Position, Koko Eating Bananas);
// recognise.notWhen goes to "not this" (unsorted with one lookup; a test that flips back and forth; a linked list).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { station, card2, mono, cap, moodOf, PY } from "./world.js";

const YES = ["Binary Search", "Search Insert Position", "Koko Eating Bananas"];
const NO = [["unsorted, one lookup", "scan it"], ["test flips back and forth", "no single flip"], ["a linked list", "can't jump to the middle"]];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }, { floorY: PY }), { fogNear: 30, fogFar: 120 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search");
  const st = station(W);
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const rule = card2(W), yes = card2(W, { size: 40 }), no = card2(W, { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0, 3.0, 11.5], look: [0, 2.4, 0] },
    { t: 1, pos: [0.4, 3.1, 12.3], look: [0.3, 2.4, 0], d: DUR - 1 },
  ]);
  const yk = ["y1", "y2", "y3"], nk = ["n1", "n2", "n3"];

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.9);
    st.set(t, { board: { top: "REACH FOR IT?", big: "" }, lantern: lan });
    tara.set({ x: -2.0, z: 2.0, fade: 1, glow: 0.4, scale: 1.4, refDist: 9, nameOp: 0, hop: 0.05 * Math.abs(Math.sin(t * 2.2)) });
    arjun.set({ x: 2.0, z: 2.0, face: -1, fade: 1, glow: 0.4, scale: 1.4, refDist: 9, nameOp: 0, hop: 0.05 * Math.abs(Math.sin(t * 2.2 + 1)) });
    rule.set(`<div style="font-size:50px;font-weight:650">sorted, or a test that ${mono("flips once", P.coralInk, 54)}</div>`, 960, 165, win(t, c("when", 0.5), 1e9, 0.3));
    const item = (html, k, col) => `<div style="margin-top:12px;padding:12px 24px;border-radius:14px;background:${P.sunken};border-left:8px solid ${col};text-align:left;opacity:${k.toFixed(2)};transform:translateY(${(30 * (1 - k)).toFixed(1)}px)">${html}</div>`;
    const ya = YES.map((_, i) => ramp(t, c(yk[i], 4 + i * 4), 0.5, E.outBack)), na = NO.map((_, i) => ramp(t, c(nk[i], 18 + i * 3), 0.5, E.outBack));
    yes.set(`${cap("✓ reach for it", P.foundInk, 34)}${YES.map((s, i) => item(`<span style="font-size:46px;font-weight:650;color:${P.ink}">${s}</span>`, ya[i], P.found)).join("")}`,
      500, 640, win(t, c(yk[0], 4) - 0.3, 1e9, 0.3), { pad: "20px 30px", edge: P.found, style: "min-width:640px" });
    no.set(`${cap("✕ not this", P.error, 34)}${NO.map(([a, b], i) => item(`<div style="font-size:44px;font-weight:650;color:${P.ink}">${a}</div><div style="font-size:42px;color:${P.ink2}">${b}</div>`, na[i], P.error)).join("")}`,
      1420, 640, win(t, c(nk[0], 18) - 0.3, 1e9, 0.3), { pad: "20px 30px", edge: P.error, style: "min-width:640px" });
  }
  return { W, frame: frame_ };
}
