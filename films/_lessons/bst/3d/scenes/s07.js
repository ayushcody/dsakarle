// s07 "Three layouts, one race" (slow vs smart): three props on the lawn at dusk, each with its work counters for
// 1,023 entries (code/examples.json race): sorted list find 10, add 1,023 slides; chain add 1 link, find 1,023 flips;
// tree find 10, add 10 (+1 link). Then the cost: O(h), about log n while balanced; extra space O(1) (topic template).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tile, line, pill, pin } from "./lib.js";
import { cinematic } from "./cine.js";
import { garden, doorTree, card2, mono, cap, moodOf } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 34, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search trees");
  const gd = garden(W, { cz: -2, seed: 13 });
  const R = D.race, XL = -6.0, XC = 0, XT = 6.0, NL = 7, cream = theme === "dark" ? "#E9DFC9" : "#F1E8D4";
  const list = [...Array(NL + 1)].map(() => tile(W, null, { w: 0.58, h: 0.95, d: 0.36 }));
  const chain = [...Array(NL)].map(() => tile(W, null, { w: 0.52, h: 0.85, d: 0.36 }));
  const CS = 0.8, links = [...Array(NL - 1)].map((_, i) => line(W, [[XC + (i - (NL - 1) / 2) * CS + 0.27, 0.42, 0], [XC + (i + 1 - (NL - 1) / 2) * CS - 0.27, 0.42, 0]], { color: P.ink2, r: 0.035 }));
  const T = doorTree(W, D.idea.nodes, { SX: 0.34, SZ: 1.05, z0: -1.9, cx: XT, ds: 0.4, ts: 0.34 });
  const cards = [card2(W, { size: 40 }), card2(W, { size: 40 }), card2(W, { size: 40 })], cost = card2(W), topc = card2(W);
  const tList = c("list", 2), tFind10 = c("ten", 4), tSlides = c("slides", 6), tChain = c("chain", 10), tFlips = c("flips", 13);
  const tTree = c("tree", 17), tOh = c("oh", 22), tLog = c("log", 25), tSpace = c("space", 27);
  const cam = camRig([
    { t: 0, pos: [0, 7.4, 16.8], look: [0, 0.2, -0.4] },
    { t: 0.3, pos: [0, 7.8, 17.4], look: [0, 0.2, -0.4], d: 5 },
    { t: tOh - 0.4, pos: [5.0, 6.5, 9.0], look: [XT, 0.2, -0.4], d: 2.4 },
  ]);
  const fmt = (n) => n.toLocaleString("en-US");
  const roll = (t, t0, n, d = 1.6) => Math.round(lerp(0, n, ramp(t, t0, d, E.out)));

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.8, { bloom: 0.5 });
    gd.set(t, { lantern: lan });
    // the sorted list: a new card at the front pushes every card one slot along
    const sl = ramp(t, tSlides, 1.4, E.inOut);
    list.forEach((tl, i) => {
      const isNew = i === NL, slot = isNew ? 0 : i + sl;
      tl.set({ x: XL + (slot - NL / 2) * 0.66, z: isNew ? lerp(1.4, 0, ramp(t, tSlides + 0.2, 0.8, E.outBack)) : 0, y: 0, fade: isNew ? ramp(t, tSlides - 0.2, 0.3) : ramp(t, 0.2 + i * 0.05, 0.5), tint: isNew ? P.coral : i === 3 && t >= tFind10 && t < tSlides ? P.found : cream, tintK: 1 });
    });
    // the chain: a marker flips card by card
    const fl = t >= tFlips ? Math.floor((t - tFlips) / 0.28) % (NL + 3) : -1;
    chain.forEach((tl, i) => tl.set({ x: XC + (i - (NL - 1) / 2) * CS, z: 0, y: fl === i ? 0.2 : 0, rx: fl === i ? -0.3 : 0, fade: ramp(t, 0.3 + i * 0.05, 0.5), tint: fl === i ? P.coral : i === 0 && t >= tChain && t < tFlips ? P.found : cream, tintK: 1 }));
    links.forEach((ln, i) => ln.draw(ramp(t, 0.5 + i * 0.05, 0.4), 1));
    // the tree: one path lights from the root down
    const path = D.idea.path, pk = (v) => { const k = path.indexOf(v); return k >= 0 && t >= tTree + k * 0.35; };
    T.set(t, { node: 0, refDist: 12, labelOp: 0, role: (v) => (pk(v) ? (v === path[path.length - 1] ? "found" : "visited") : "live"), open: (v) => (pk(v) ? 1.4 : 0.3), edge: (v) => (pk(v) ? "path" : "live"), show: (v) => ramp(t, 0.3 + 0.03 * v, 0.5, E.outBack) });
    // the three counter cards (a column each), then the cost
    const row = (k, v, good, on) => `<div style="display:flex;justify-content:space-between;gap:26px;align-items:baseline;opacity:${on ? 1 : 0.25}"><span style="font-size:42px;font-weight:650;color:${P.ink2}">${k}</span>${mono(on ? v : "·", good ? P.foundInk : P.error, 60)}</div>`;
    const head = (s, col) => `<div style="font-size:42px;font-weight:700;color:${col};margin-bottom:4px">${s}</div>`;
    const lf = roll(t, tFind10, R.list.find, 0.6), la = roll(t, tSlides, R.list.add), ca = roll(t, tChain, R.chain.add, 0.3), cf = roll(t, tFlips, R.chain.find, 2.2), tf = roll(t, tTree, R.tree.find, 0.8), ta = roll(t, tTree + 0.6, R.tree.add, 0.8);
    const fade = 1 - ramp(t, tOh - 0.4, 0.4);
    cards[0].set(head("sorted list", P.ink) + row("find", fmt(lf), true, t >= tFind10) + row("add", fmt(la), false, t >= tSlides), 380, 860, win(t, tList, 1e9, 0.3) * fade, { pad: "14px 30px", style: "min-width:430px" });
    cards[1].set(head("chain of cards", P.ink) + row("add", fmt(ca), true, t >= tChain) + row("find", fmt(cf), false, t >= tFlips), 960, 860, win(t, tChain, 1e9, 0.3) * fade, { pad: "14px 30px", style: "min-width:430px" });
    cards[2].set(head("tree", P.foundInk) + row("find", fmt(tf), true, t >= tTree) + row("add", fmt(ta) + (t >= tTree + 1.4 ? " + 1 link" : ""), true, t >= tTree), 1540, 860, win(t, tTree, 1e9, 0.3), { pad: "14px 30px", edge: P.found, style: "min-width:430px" });
    cost.set(`<div style="font-size:60px;font-weight:700">cost ${mono("O(h)", P.coralInk, 72)}</div><div style="font-size:42px;color:${P.ink2}">h = the tree's height</div>` +
      (t >= tLog ? `<div style="font-size:46px;font-weight:650">balanced: about ${mono("log n", P.foundInk, 52)}</div>` : "") +
      (t >= tSpace ? `<div style="font-size:44px;font-weight:600;color:${P.ink2}">extra space ${mono("O(1)", P.ink, 50)}</div>` : ""),
      560, 420, win(t, tOh, 1e9, 0.4), { edge: P.coral, pad: "18px 44px" });
    // top: the race
    topc.set(`<div style="font-size:52px;font-weight:650">${mono("1,023", P.coralInk, 60)} entries: find and add</div>`, 960, 165, win(t, 0.4, tOh - 0.4, 0.3), { edge: P.coral });
  }
  return { W, frame: frame_ };
}
