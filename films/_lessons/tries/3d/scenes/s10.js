// s10 "Spot it": dusk on the signpost trail, every lantern lit. The lesson's examples and recognise.useWhen go to
// "reach for it" (Implement Trie, Design Add and Search Words, Longest Common Prefix, autocomplete); recognise.notWhen
// goes to "not this" (exact words only: hash set; a handful of words; words that share almost nothing).
import { E, ramp, win, lerp, clamp, camRig, studio, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, trail, moodOf, card2, mono, cap, eyebrow40, dark } from "./world.js";
import D from "./data.js";

const YES = ["Implement Trie", "Design Add and Search Words", "Longest Common Prefix", "any autocomplete box"];
const NO = [["only exact words?", "→ a hash set"], ["a handful of words", "→ not worth building"], ["words share almost nothing", "→ memory is tight"]];
export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 34, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow40(W, info.index, info.title);
  const fo = forest(W, { seed: 44 });
  const T = trail(W, D.insert.layout, { SX: 3.2, SZ: 2.4, z0: -7.5 });
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const rule = card2(W), yes = card2(W, { size: 40 }), no = card2(W, { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0, 4.4, 10.5], look: [0, 1.0, -4] },
    { t: 1, pos: [0.6, 4.7, 11.3], look: [0.3, 1.0, -4], d: DUR - 1 },
  ]);
  const yk = ["y1", "y2", "y3", "y4"], nk = ["n1", "n2", "n3"];

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.8, { bloom: 0.5 });
    fo.set(t);
    T.set(t, { mode: 0, refDist: 12, lit: () => (dark(W) ? 1 : 0.9), letterOp: () => 1 });
    tara.set({ x: -0.75, z: 3.4, fade: 1, glow: 0.6, scale: 1.45, refDist: 9, nameOp: 0, hop: 0.05 * Math.abs(Math.sin(t * 2.2)) });
    arjun.set({ x: 0.75, z: 3.4, face: -1, fade: 1, glow: 0.6, scale: 1.45, refDist: 9, nameOp: 0, hop: 0.05 * Math.abs(Math.sin(t * 2.2 + 1)) });
    rule.set(`<div style="font-size:50px;font-weight:650">does any word <span style="color:${P.coralInk}">start with</span> this?</div>`, 960, 160, win(t, Math.min(c("when", 0.5), 0.3), 1e9, 0.3), { edge: P.coral });
    const item = (html, k, col) => `<div style="margin-top:12px;padding:10px 24px;border-radius:14px;background:${P.sunken};border-left:8px solid ${col};text-align:left;opacity:${k.toFixed(2)};transform:translateY(${(30 * (1 - k)).toFixed(1)}px)">${html}</div>`;
    const ya = YES.map((_, i) => ramp(t, c(yk[i], 4 + i * 2), 0.5, E.outBack)), na = NO.map((_, i) => ramp(t, c(nk[i], 14 + i * 3), 0.5, E.outBack));
    yes.set(`${cap("✓ reach for it", P.foundInk, 42)}${YES.filter((_, i) => ya[i] > 0).map((s, i) => item(`<span style="font-size:46px;font-weight:650;color:${P.ink}">${s}</span>`, ya[i], P.found)).join("")}`,
      480, 700, win(t, c(yk[0], 4) - 0.3, 1e9, 0.3), { pad: "20px 30px", edge: P.found, style: "min-width:720px" });
    no.set(`${cap("✕ not this", P.error, 42)}${NO.filter((_, i) => na[i] > 0).map(([a, b], i) => item(`<div style="font-size:46px;font-weight:650;color:${P.ink}">${a}</div><div style="font-size:44px;color:${P.ink2}">${b}</div>`, na[i], P.error)).join("")}`,
      1440, 700, win(t, c(nk[0], 14) - 0.3, 1e9, 0.3), { pad: "20px 30px", edge: P.error, style: "min-width:660px" });
  }
  return { W, frame: frame_ };
}
