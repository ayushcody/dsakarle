// s07 "Scan or walk" (slow vs smart): the same 23 words (code SIG) two ways, side by side on two Stage boards.
// Left (teal): the scan asks every word "do you start with car?", one at a time: 23 checks, the 7 car words found green.
// Right (indigo): the trie walks c, a, r (3 steps), then visits the 15 nodes below car, depth-first.
// Then the cost: the scan grows with the list, the walk stays 3 steps: O(L).
import { E, ramp, win, lerp, clamp, camRig, studio, tile } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, trail, board, moodOf, card2, mono, cap, chipL, eyebrow40 } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 36, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow40(W, info.index, info.title);
  const G = D.sig;
  const fo = forest(W, { seed: 12, noTufts: [-12.5, 12.5, -6.5, 6.5] });
  const bl = board(W), br = board(W);
  const LX = -6.9, RX = 4.1;
  const tiles = G.words.map((w) => tile(W, w, { w: 2.3, h: 0.78, d: 0.3, font: "mono", size: 52, weight: 700 }));
  const tPos = (i) => [LX + ((i % 3) - 1) * 2.55, -4.0 + Math.floor(i / 3) * 1.18];
  const T = trail(W, G.layout, { SX: 0.6, SZ: 1.05, z0: -4.4, cx: RX, nodeR: 0.26, size: 52 });
  const left = card2(W), right = card2(W), bottom = card2(W);
  const tRace = c("race", 1), tScan = c("scan", 3), tWalk = c("walk", 8), tAll = c("all", 13), tSteps = c("steps", 16), tVisit = c("visit", 18);
  const tMore = c("more", 23), tStays = c("stays", 26), tOL = c("ol", 31), tIns = c("insert", 35);
  const scanDt = Math.max(0.18, (tAll + 0.8 - tScan) / G.n);
  const checked = (t) => clamp(Math.floor((t - tScan) / scanDt) + 1, 0, G.n) * (t >= tScan ? 1 : 0);
  const PATH = G.path, tP = [tWalk, tWalk + 0.7, tWalk + 1.4];
  const visitDt = Math.max(0.16, Math.min(0.3, (tMore - 0.6 - tVisit) / G.dfs.length));
  const visited = (t) => (t >= tVisit ? clamp(Math.floor((t - tVisit) / visitDt) + 1, 0, G.dfs.length) : 0);
  const cam = camRig([
    { t: 0, pos: [-1.0, 18.8, 12.6], look: [-1.0, 0, -0.9] },
    { t: 0.3, pos: [-1.0, 19.1, 12.5], look: [-1.0, 0, -0.8], d: 8 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.66, { warm: 0.6 });
    fo.set(t);
    bl.set({ x0: LX - 4.0, x1: LX + 4.0, z0: -4.9, z1: 4.9, fade: ramp(t, 0.1, 0.7, E.out) });
    br.set({ x0: RX - 6.8, x1: RX + 6.8, z0: -5.1, z1: 4.9, fade: ramp(t, 0.25, 0.7, E.out) });
    const ck = checked(t);
    tiles.forEach((tl, i) => {
      const [x, z] = tPos(i), hit = G.scan_hits.includes(i), cur = ck === i + 1 && t < tAll + 1.2, done = i < ck;
      tl.set({ x, z, fade: ramp(t, 0.3 + i * 0.03, 0.4, E.outBack), lift: cur ? 0.2 : 0, tint: cur ? P.coral : done && hit ? P.found : done ? (theme === "dark" ? "#8E867A" : "#B5ADA2") : (theme === "dark" ? "#E8DCC2" : P.raised), tintK: 1, color: cur || (done && hit) ? "#FFFFFF" : "#1C1917", refDist: 15 });
    });
    const vn = visited(t), vset = new Set(G.dfs.slice(0, vn)), pk = (id) => { const i = PATH.indexOf(id); return i <= 0 ? (i === 0 ? 1 : 0) : t >= tP[i - 1] ? 1 : 0; };
    T.set(t, {
      mode: 1, refDist: 16,
      show: () => ramp(t, 0.4, 0.6, E.outBack),
      role: (id) => (vset.has(id) ? (T.byId[id].term ? "found" : "changed") : PATH.includes(id) && pk(id) && t >= tWalk ? "visited" : null),
      edge: (id) => (vset.has(id) && id !== "t-car" ? "changed" : PATH.includes(id) && pk(id) && t >= tWalk ? "visited" : "live"),
      letterOp: (id) => (PATH.includes(id) ? 1 : 0),
      ring: (id) => (T.byId[id].term ? 1 : 0),
    });
    // counters: the scan (left), the trie (right)
    left.set(`<div style="white-space:nowrap">${mono("scan", P.teal, 48, 650)}&nbsp; ${mono(String(ck), ck === G.n ? P.error : P.ink, 72)}<span style="font-size:44px;font-weight:650;color:${P.ink2}"> of ${G.n} checked</span></div>`, 520, 215, ramp(t, tScan - 0.3, 0.4), { edge: P.teal, pad: "12px 30px" });
    const steps = PATH.slice(1).filter((id) => pk(id) && t >= tWalk).length;
    right.set(`<div style="white-space:nowrap">${mono("trie", P.indigo, 48, 650)}&nbsp; ${mono(String(steps), P.indigo, 72)}<span style="font-size:44px;font-weight:650;color:${P.ink2}"> steps</span>${vn ? `&nbsp; ${mono("+" + vn, P.amberInk, 72)}<span style="font-size:44px;font-weight:650;color:${P.ink2}"> visited</span>` : ""}</div>`,
      1420, 215, ramp(t, tWalk - 0.3, 0.4), { edge: P.indigo, pad: "12px 30px" });
    // bottom: the cost
    const html = t < tOL ? `<div style="font-size:50px;font-weight:650;white-space:nowrap">more words: scan ${mono("grows", P.error, 54)}, walk ${mono("stays 3", P.indigo, 54)}</div>`
      : `<div style="font-size:54px;font-weight:700;white-space:nowrap">reach a prefix: ${mono("O(L)", P.coralInk, 64)}</div><div style="font-size:44px;font-weight:600;color:${P.ink2};opacity:${ramp(t, tIns, 0.4).toFixed(2)}">insert, search: one node per letter</div>`;
    bottom.set(html, 960, 880, win(t, tMore, 1e9, 0.4), { edge: t < tOL ? P.rule : P.coral });
  }
  return { W, frame: frame_ };
}
