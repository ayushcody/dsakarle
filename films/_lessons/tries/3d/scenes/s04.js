// s04 "Name it: the trie": the trail of s03 morphs into the lesson's picture (shape.scene: the same nine nodes). The
// posts sink, the roads become inked edges with their letters, the Stage board slides in underneath. Callouts in the
// lesson's own words: "root: no letters yet", "shared by cat, car, card", "ring: a word ends here". Each node then
// shows its prefix, and the four word nodes wear the double ring.
import { E, ramp, win, lerp, clamp, camRig, studio, pill, pin } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, trail, board, moodOf, card2, mono, chipL, eyebrow40 } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 36, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow40(W, info.index, info.title);
  const fo = forest(W, { seed: 5, noTufts: [-6.6, 5.6, -6.4, 6.4] });
  const L = D.insert.layout, CX = -0.4, Z0 = -4.2;
  const T = trail(W, L, { SX: 2.9, SZ: 2.05, z0: Z0, cx: CX, textSize: 44 });
  const bd = board(W);
  const callRoot = pill(W, "root: no letters yet", { size: 46, color: P.coralInk });
  const callCa = pill(W, "shared by cat, car, card", { size: 46, color: P.teal });
  const callRing = pill(W, "ring: a word ends here", { size: 46, color: P.foundInk });
  const top = card2(W);
  const tSame = c("same", 1), tRoot = c("root", 6), tEdge = c("edge", 9), tLives = c("lives", 11), tShared = c("shared", 15);
  const tPrefix = c("prefix", 19), tPath = c("pathdown", 21), tRing = c("ring", 24), tMarker = c("marker", 26), tWords = c("words", 31);
  const MK = [tSame + 0.2, 2.6];
  const cam = camRig([
    { t: 0, pos: [1.0, 8.5, 11.5], look: [-0.6, 0, -0.4] },
    { t: 0.3, pos: [-0.3, 15.0, 10.6], look: [-0.4, 0, -0.9], d: 3.2 },
    { t: tShared - 0.4, pos: [-1.4, 12.6, 9.0], look: [-1.4, 0, -1.4], d: 2.2 },
    { t: tPrefix - 0.4, pos: [-0.3, 15.0, 10.6], look: [-0.4, 0, -0.9], d: 2.2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.34);
    fo.set(t);
    const mk = ramp(t, MK[0], MK[1], E.inOut);
    bd.set({ x0: CX - 4.6, x1: CX + 4.6, z0: Z0 - 1.3, z1: Z0 + 4 * 2.05 + 1.3, fade: ramp(t, MK[0] + 0.6, 1.6, E.out) });
    const wordsOn = t >= tWords, sharedOn = t >= tShared && t < tPrefix;
    T.set(t, {
      mode: mk, refDist: 14,
      role: (id) => (id === "t-" && t >= tRoot && t < tEdge ? "focus" : sharedOn && (id === "t-c" || id === "t-ca") ? "visited" : wordsOn && T.byId[id].term ? "found" : t >= tRing && t < tWords && id === "t-car" ? "changed" : null),
      edge: (id) => (sharedOn && (id === "t-c" || id === "t-ca") ? "visited" : t >= tLives && t < tShared ? "focus" : "live"),
      ring: (id) => (T.byId[id].term ? 1 : 0),
      lit: () => 0,
      text: (id) => (id === "t-" ? "•" : t >= tPrefix ? T.byId[id].prefix : null),
      textOp: ramp(t, tPrefix, 0.5),
    });
    const at = (id, dx, dz) => { const p = T.pos(id); return [p[0] + dx, 0.3, p[2] + dz]; };
    pin(W, callRoot, at("t-", 3.0, 0.0), win(t, tRoot, tEdge + 0.4, 0.3), { refDist: 14 });
    pin(W, callCa, at("t-ca", -3.3, -0.1), win(t, tShared, tPrefix - 0.2, 0.3), { refDist: 14 });
    pin(W, callRing, at("t-car", -0.8, 0), win(t, tRing, tWords - 0.2, 0.3), { refDist: 14, ax: -100 });
    // top: the words the lesson uses
    let html = "", op = 0, edge = P.rule;
    if (t >= tEdge && t < tShared - 0.3) { html = `<div style="font-size:52px;font-weight:650">road → ${mono("edge", P.coralInk, 56)}: the letter lives on the edge</div>`; op = win(t, tEdge, tShared - 0.3, 0.3); edge = P.coral; }
    else if (t >= tPrefix && t < tRing - 0.3) { html = `<div style="font-size:52px;font-weight:650">every node = one ${mono("prefix", P.teal, 56)}</div>`; op = win(t, tPrefix, tRing - 0.3, 0.3); edge = P.teal; }
    else if (t >= tMarker) { html = `<div style="font-size:52px;font-weight:650">double ring = ${mono("end-of-word marker", P.foundInk, 54)}</div>`; op = ramp(t, tMarker, 0.3); edge = P.found; }
    top.set(html, 960, 165, op, { edge });
  }
  return { W, frame: frame_ };
}
