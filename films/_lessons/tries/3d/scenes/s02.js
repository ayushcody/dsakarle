// s02 "What you need first": two tools, one picture each. Tool 1 (Trees film): the lantern tree stands in the clearing,
// root at the top, children below; a walk from the root down to one node lights teal. Tool 2 (Strings film): the letter
// tiles c a r d; the coral frame grows over c, then ca, then car: the prefixes of card. Each tool drops into the satchel.
import { E, ramp, win, lerp, clamp, camRig, studio, tile, pill, pin, frame as frameRail, tara as mkTara } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, trail, moodOf, card2, mono, cap, chipL, eyebrow40, satchelHtml } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 34, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow40(W, info.index, info.title);
  const fo = forest(W, { seed: 8 });
  const TT = D.tooltree, TXc = -4.2;
  const T = trail(W, TT.layout, { vertical: true, SX: 1.6, SY: 1.55, top: 4.6, z0: -1.2, cx: TXc, nodeR: 0.42 });
  // the lantern tree's trunk and crossbar behind the picture (from the Trees film)
  const word = D.tools.word.split("").map((ch) => tile(W, ch, { w: 1.15, h: 1.15, d: 0.6, font: "mono", size: 80, weight: 700 }));
  const fr = frameRail(W, { color: P.coral });
  const rootTag = pill(W, "root", { size: 46, color: P.coralInk });
  const tara = mkTara(W, { lantern: false });
  const sat = card2(W), top = card2(W), bottom = card2(W);
  const tTree = c("tree", 4), tRoot = c("root", 7), tKids = c("children", 9), tWalk = c("walk", 11.5), tTool1 = c("tool1", 13.5);
  const tTiles = c("tiles", 16.5), tRow = c("row", 19), tPre = c("prefix", 22), tP1 = c("p1", 25), tP2 = c("p2", 26.3), tP3 = c("p3", 27.6), tTool2 = c("tool2", 29);
  const WX = (i) => 3.2 + (i - 1.5) * 1.35, WZ = 0.2;
  const cam = camRig([
    { t: 0, pos: [-2.4, 3.6, 13.2], look: [-3.0, 2.8, -1] },
    { t: 0.2, pos: [-2.9, 3.5, 12.6], look: [-3.5, 2.8, -1], d: 4 },
    { t: tTiles - 0.6, pos: [3.0, 3.4, 7.8], look: [3.2, 0.7, 0], d: 2.88 },
  ]);
  const pk = (t) => (t >= tP3 ? 3 : t >= tP2 ? 2 : t >= tP1 ? 1 : 0);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.12);
    fo.set(t);
    const walkI = (id) => { const i = TT.walk.indexOf(id); return i < 0 ? -1 : i; };
    const wk = (id) => (walkI(id) >= 0 && t >= tWalk + walkI(id) * 0.6 ? 1 : 0);
    T.set(t, {
      mode: 1, refDist: 12,
      show: (id) => ramp(t, 0.2 + T.byId[id].d * 0.25 + T.byId[id].x * 0.05, 0.5, E.outBack),
      role: (id) => (wk(id) ? "visited" : id === "n0" && t >= tRoot && t < tWalk ? "focus" : T.byId[id].d === 1 && t >= tKids && t < tWalk ? "changed" : null),
      edge: (id) => (wk(id) && id !== "n0" ? "visited" : "live"),
      ring: () => 0,
    });
    const r0 = T.pos("n0");
    pin(W, rootTag, [r0[0] + 1.35, r0[1], r0[2] + 0.3], win(t, tRoot, tTiles - 0.6, 0.3), { refDist: 12 });
    // the letter tiles c a r d; the coral frame over the prefix
    word.forEach((tl, i) => {
      const inP = i < pk(t);
      tl.set({ x: WX(i), z: WZ, fade: ramp(t, tTiles + i * 0.12, 0.5, E.outBack), lift: inP ? 0.12 : 0, tint: inP ? P.coral : (theme === "dark" ? "#E8DCC2" : P.raised), tintK: 1, color: inP ? "#FFFFFF" : "#1C1917", refDist: 9 });
    });
    const n = pk(t), fk = ramp(t, tP1, 0.4);
    const x1 = lerp(WX(0) + 0.7, WX(Math.max(0, n - 1)) + 0.7, ramp(t, n === 3 ? tP3 : n === 2 ? tP2 : tP1, 0.4));
    fr.set({ x0: WX(0) - 0.72, x1: Math.max(WX(0) + 0.7, x1), z: WZ, h: 1.6, d: 0.9, fade: fk * (1 - ramp(t, DUR - 0.8, 0.3)) });
    tara.set({ x: 0.0, z: 2.2, scale: 1.45, fade: 1, glow: 0.3, refDist: 9, nameOp: 0, face: -1 });
    // the satchel (left column): each tool drops in on its words
    sat.set(satchelHtml(P, ramp(t, tTool1, 0.5), ramp(t, tTool2, 0.5)), 70, 880, ramp(t, tTool1 - 0.2, 0.4), { ax: 0, ay: -50, edge: P.amber, pad: "14px 30px" });
    // top: what the tool is
    if (t < tTiles - 0.4) top.set(`<div style="font-size:52px;font-weight:650">a tree: ${mono("root", P.coralInk, 54)} on top, children below</div>`, 960, 165, win(t, tTree, tTiles - 0.4, 0.3), { edge: P.teal });
    else top.set(`<div style="font-size:52px;font-weight:650">a word: letters, read from the front</div>`, 960, 165, win(t, tRow, 1e9, 0.3), { edge: P.coral });
    const pre = ["c", "ca", "car"].map((p, i) => (n > i ? mono(p, P.coralInk, 60) : "")).filter(Boolean).join(`<span style="color:${P.ink3};font-size:46px"> · </span>`);
    bottom.set(`<div style="font-size:50px;font-weight:650;white-space:nowrap">prefixes of ${mono("card", P.ink, 56)}:&nbsp; ${pre}</div>`, 1180, 880, pre ? win(t, tPre, 1e9, 0.3) : 0, { edge: P.coral });
  }
  return { W, frame: frame_ };
}
