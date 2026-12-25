// s03 "Higher or lower doors" (the idea, in the world): afternoon in the forest clearing, Arjun's garden of 15 doors laid out
// as a BST on the lawn (code/examples.json idea: 1..15, root 8). Tara looks for door 11: right at 8 (the 7 doors on the left
// swing shut and their lanterns go out, rippling down the rows), left at 12 (3 close), right at 10 (1 closes), 11 found.
// Doors still possible 15 -> 7 -> 3 -> 1. The click line (mentalModel.click) lands at the end.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { garden, doorTree, card2, mono, cap, moodOf } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 34, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search trees");
  const gd = garden(W, { cz: -1 });
  const I = D.idea, nodes = I.nodes, depth = Object.fromEntries(nodes.map((n) => [n.v, n.d]));
  const T = doorTree(W, nodes, { SX: 1.22, SZ: 2.8, z0: -5 });
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const top = card2(W), gauge = card2(W), bottom = card2(W);
  const tRise = c("doors", 1.5), tSmall = c("smaller", 5), tBig = c("bigger", 7), tKey = c("eleven", 10), tArj = c("arj", 13);
  const tC8 = c("c8", 17), tS1 = c("s1", 19), tC12 = c("c12", 24), tS2 = c("s2", 25), tC10 = c("c10", 28), tS3 = c("s3", 29), tFound = c("found", 31), tFour = c("four", 33);
  const tIdea = c("idea", 36), tClick = c("click", 39);
  // the walk: which door Tara stands at, and when each side shuts (step k rules out a subtree)
  const path = I.path, steps = [tS1, tS2, tS3], cmps = [tC8, tC12, tC10];
  const inSub = (v, r) => { // is v in the subtree rooted at r? (1..15 perfect tree: range of r's subtree)
    const half = 2 ** (3 - depth[r]) - 1; return v >= r - half && v <= r + half; };
  const goneAt = (v) => { // the time v is ruled out, or Infinity
    for (let k = 0; k < 3; k++) { const at = path[k], nxt = path[k + 1], side = nxt < at ? 1 : -1; // the other child
      const other = at + side * 2 ** (2 - depth[at]);
      if (inSub(v, other)) return steps[k] + 0.25 + (depth[v] - depth[other]) * 0.28; }
    return Infinity; };
  const visitAt = (v) => { const k = path.indexOf(v); return k >= 0 && k < 3 ? steps[k] : Infinity; };
  const camK = [
    { t: 0, pos: [0, 15.5, 19.5], look: [0, 0, -0.6] },
    { t: 0.3, pos: [0, 16.0, 18.0], look: [0, 0, -0.4], d: 6 },
    { t: tArj - 0.5, pos: [-1.0, 7.0, 3.6], look: [-0.7, 0.9, -4.6], d: 2.0 },
    { t: tC8 - 0.4, pos: [0.8, 10.5, 8.5], look: [0.8, 0.6, -2.6], d: 2.0 },
    { t: tS1 + 0.8, pos: [3.6, 10.5, 9.8], look: [3.4, 0.4, -0.6], d: 2.4 },
    { t: tS2 + 0.6, pos: [3.6, 9.0, 10.8], look: [3.6, 0.4, 1.2], d: 2.2 },
    { t: tFour - 0.2, pos: [0, 16.5, 19.0], look: [0, 0, 1.4], d: 2.4 },
  ];
  const cam = camRig(camK);
  const at = (v) => { const p = T.pos(v); return [p[0], p[2] + 0.75]; };

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.42);
    gd.set(t, { lantern: lan });
    const role = (v) => {
      if (t >= goneAt(v) + 0.35) return "gone";
      if (v === 11 && t >= tFound) return "found";
      if (t >= visitAt(v)) return "visited";
      const k = cmps.findIndex((tc, i) => path[i] === v && t >= tc);
      return k >= 0 ? "cmp" : "live";
    };
    T.set(t, {
      role, refDist: 12,
      show: (v) => ramp(t, 0.25 + 0.14 * depth[v] + 0.025 * v, 0.7, E.outBack),
      open: (v) => { const g = goneAt(v), vi = visitAt(v); if (t >= g) return 0.35 * (1 - ramp(t, g, 0.3, E.in)); if (t >= vi) return lerp(0.35, 1.7, ramp(t, vi, 0.6, E.out)); return 0.35; },
      lit: (v) => (t >= goneAt(v) ? 1 - ramp(t, goneAt(v) + 0.15, 0.4) : 1),
      edge: (v) => (t >= goneAt(v) ? "gone" : t >= visitAt(v) || (v === 11 && t >= tFound) ? "path" : "live"),
    });
    // Tara walks the path: she stands at the door being asked, and walks through on each step
    let tx = at(8)[0] - 0.9, tz = at(8)[1] + 1.2, hop = 0;
    if (t >= tC8 - 1.2) { const k = ramp(t, tC8 - 1.2, 1.0, E.inOut); tx = lerp(tx, at(8)[0], k); tz = lerp(tz, at(8)[1], k); hop = 0.12 * Math.abs(Math.sin(t * 9)) * (k > 0 && k < 1 ? 1 : 0); }
    for (let k = 0; k < 3; k++) if (t >= steps[k]) {
      const a = at(path[k]), b = at(path[k + 1]), m = ramp(t, steps[k], 1.3, E.inOut);
      tx = lerp(a[0], b[0], m); tz = lerp(a[1], b[1], m); hop = 0.12 * Math.abs(Math.sin(t * 9)) * (m > 0 && m < 1 ? 1 : 0);
    }
    tara.set({ x: tx, z: tz, scale: 1.25, fade: ramp(t, 0.2, 0.5), glow: 0.4, refDist: 10, nameOp: win(t, 0.8, tFour, 0.3), hop: hop + 0.1 * Math.abs(Math.sin(t * 6)) * win(t, tFound, tFound + 1.5, 0.2) });
    arjun.set({ x: -1.55, z: -4.3, face: 1, scale: 1.25, fade: ramp(t, 0.2, 0.5), glow: 0.4, refDist: 10, nameOp: win(t, 0.8, tC8 + 2, 0.3), hop: 0.06 * Math.abs(Math.sin(t * 7)) * win(t, tArj, tC8 - 0.4, 0.2) });
    // top: the rule, then the target; right: doors still possible; bottom: the click line
    const ruleOn = t < tKey - 0.3;
    top.set(ruleOn ? `<div style="font-size:52px;font-weight:650">${mono("← smaller", P.teal, 56)}&nbsp;&nbsp;&nbsp;${mono("bigger →", P.indigo, 56)}</div>`
      : `<div style="font-size:54px;font-weight:650">find door ${mono("11", P.coralInk, 64)}</div>`, 960, 165, win(t, tSmall, tIdea - 0.3, 0.3), { edge: ruleOn ? P.rule : P.coral });
    const left = t >= tFound ? 1 : t >= steps[2] + 0.3 ? I.possible[3] : t >= steps[1] + 0.3 ? I.possible[2] : t >= steps[0] + 0.3 ? I.possible[1] : I.possible[0];
    gauge.set(`${cap("doors still possible", P.ink3, 28)}${mono(String(left), left === 1 ? P.foundInk : P.ink, 96)}`, 1700, 330, win(t, tKey, tIdea - 0.3, 0.3), { edge: left === 1 ? P.found : P.rule, pad: "14px 30px" });
    bottom.set(t < tIdea ? `<div style="font-size:52px;font-weight:650">${mono("4", P.foundInk, 64)} doors opened, out of ${mono("15", P.ink, 64)}</div>`
      : `<div style="font-size:50px;font-weight:650;max-width:1300px;line-height:1.25">Every node asks <span style="color:${P.coralInk}">smaller or bigger?</span><br>The answer rules out a <span style="color:${P.coralInk}">whole subtree</span>.</div>`,
      960, 880, t < tIdea ? win(t, tFour, tIdea - 0.2, 0.3) : win(t, tClick, 1e9, 0.4), { edge: t < tIdea ? P.found : P.coral, pad: "18px 44px" });
  }
  return { W, frame: frame_ };
}
