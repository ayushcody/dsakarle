// s10 "Spot an array": the lesson's examples (Remove Element, Move Zeroes, Rotate Array) go to "reach for it";
// the recognise.notWhen cases go to "not this", each with the lesson to use instead (linked lists, hash maps, prefix sums).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic, cloudField } from "./cine.js";
import { corridor, card2, mono, cap, LW } from "./world.js";

const YES = ["Remove Element", "Move Zeroes", "Rotate Array"];
const NO = [["inserting in the middle", "linked lists"], ["look up by a name", "hash map"], ["same range sums, again", "prefix sums"]];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 16, fogFar: 80 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Arrays");
  const cor = corridor(W, { n: 60 });
  const clouds = cloudField(W, 6, 4);
  const tara = mkTara(W), arjun = mkArjun(W);
  const rule = card2(W), yes = card2(W, { size: 40 }), no = card2(W, { size: 40 });
  const cam = camRig([
    { t: 0, pos: [4.0, 2.0, 9.6], look: [4.0, 1.4, 1.0] },
    { t: 2, pos: [4.6, 2.1, 10.4], look: [4.4, 1.5, 1.0], d: DUR - 2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, aperture: 0.003, bloom: 0.35 });
    clouds.set(t, { fade: 0.8, y: 11, x0: -20, x1: 40, z0: -30, z1: -14, wind: 0.25, scale: 1.4 });
    cor.set(t, { camX: 4, clock: 45, heroes: [{ k: 3, open: 1, glow: 0.2 }], labels: { from: 0, to: 8, refDist: 9, op: 0.9 } });
    tara.set({ x: 1.6, z: 2.4, fade: 1, glow: 0.3, scale: 1.25, refDist: 9, nameOp: 0, hop: 0.05 * Math.abs(Math.sin(t * 2.2)) });
    arjun.set({ x: 6.6, z: 2.4, face: -1, fade: 1, glow: 0.3, scale: 1.25, refDist: 9, nameOp: 0, hop: 0.05 * Math.abs(Math.sin(t * 2.2 + 1)) });
    // the rule, top: read by position, length mostly fixed
    rule.set(`<div style="font-size:48px;font-weight:650;color:${P.ink}">read by ${mono("position", P.coralInk, 52)}, length mostly fixed</div>`, 960, 175, win(t, c("when", 0.5), 1e9, 0.3));
    const yk = YES.map((_, i) => ramp(t, c(["y1", "y2", "y3"][i], 9 + i), 0.5, E.outBack));
    const nk = NO.map((_, i) => ramp(t, c(["n1", "n2", "n3"][i], 15 + i * 3), 0.5, E.outBack));
    const item = (html, k, col) => `<div style="margin-top:12px;padding:12px 24px;border-radius:14px;background:${P.sunken};border-left:8px solid ${col};text-align:left;opacity:${k.toFixed(2)};transform:translateY(${(30 * (1 - k)).toFixed(1)}px)">${html}</div>`;
    yes.set(`${cap("✓ reach for an array", P.foundInk, 34)}${YES.map((s, i) => item(`<span style="font-size:46px;font-weight:650;color:${P.ink}">${s}</span>`, yk[i], P.found)).join("")}`,
      480, 470, win(t, c("y1", 9) - 0.3, 1e9, 0.3), { pad: "20px 30px", edge: P.found, style: "min-width:600px" });
    no.set(`${cap("✕ not this", P.error, 34)}${NO.map(([a, b], i) => item(`<span style="font-size:44px;font-weight:600;color:${P.ink}">${a}</span><span style="font-size:44px;color:${P.ink3}"> → </span><span style="font-size:44px;font-weight:700;color:${P.coralInk}">${b}</span>`, nk[i], P.error)).join("")}`,
      1400, 470, win(t, c("n1", 15) - 0.3, 1e9, 0.3), { pad: "20px 30px", edge: P.error, style: "min-width:820px" });
  }
  return { W, frame: frame_ };
}
