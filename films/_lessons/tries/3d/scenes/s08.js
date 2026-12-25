// s08 "The other tracks: autocomplete": the Stage's Autocomplete track (data/autocomplete/trace.json, 11 frames) on the
// four-word trie: follow c, a, r from the root (3 steps), then collect car and card (2 nodes visited). Then the third
// track, Word or just a prefix, is named as the doorway to the first trap.
import { E, ramp, win, lerp, clamp, camRig, studio, pointer } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, trail, board, moodOf, card2, mono, cap, chipL, eyebrow40 } from "./world.js";
import D from "./data.js";

const ROLE = { focus: "focus", visited: "visited", found: "found" };
export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 36, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow40(W, info.index, info.title);
  const fo = forest(W, { seed: 21, noTufts: [-7.5, 5.5, -6.4, 6.4] });
  const A = D.autocomplete, F = A.frames, CX = -1.2, Z0 = -4.2;
  const T = trail(W, D.insert.layout, { SX: 2.9, SZ: 2.05, z0: Z0, cx: CX });
  const bd = board(W);
  const ptr = pointer(W, "node", P.indigo, { flat: true, size: 46 });
  const vars = card2(W), top = card2(W);
  const tFol = c("follows", 2.5), tC = c("c", 3), tA = c("a", 3.8), tR = c("r", 4.6), tWalk = c("walks", 6.5), tCar = c("car", 8), tCard = c("card", 9.2), tThree = c("three", 10.5), tThird = c("third", 14);
  // frames: 0 start, 1-6 check/step c a r, 7 verdict, 8-9 collect car, card, 10 done
  const FT = [tFol - 0.4, tC, tC + 0.45, tA, tA + 0.45, tR, tR + 0.45, tWalk, tCar, tCard, tThree];
  for (let i = 1; i < FT.length; i++) FT[i] = Math.max(FT[i], FT[i - 1] + 0.15);
  const fIdx = (t) => FT.reduce((k, ft, i) => (t >= ft ? i : k), 0);
  const cam = camRig([
    { t: 0, pos: [-0.6, 14.4, 10.6], look: [-1.2, 0, -1.0] },
    { t: 0.3, pos: [-0.8, 14.8, 10.2], look: [-1.3, 0, -1.0], d: 6 },
    { t: tThird - 0.4, pos: [-1.0, 15.4, 11.0], look: [-1.2, 0, -0.8], d: 2.4 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.68, { warm: 0.6 });
    fo.set(t);
    bd.set({ x0: CX - 4.6, x1: CX + 4.6, z0: Z0 - 1.3, z1: Z0 + 4 * 2.05 + 1.3, fade: ramp(t, 0.1, 0.7, E.out) });
    const f = fIdx(t), Fr = F[f];
    T.set(t, {
      mode: 1, refDist: 14,
      show: () => ramp(t, 0.15, 0.6, E.outBack),
      role: (id) => ROLE[Fr.marks[id]] ?? null,
      edge: (id) => ({ visited: "visited", focus: "focus" }[Fr.edges[id]] ?? "live"),
      text: (id) => (id === "t-" ? "•" : null),
    });
    const pv = f > 0 ? F[f - 1].ptr : Fr.ptr, a = T.pos(pv ?? "t-car"), b = T.pos(Fr.ptr ?? "t-car"), mv = ramp(t, FT[f], 0.4);
    ptr.set({ x: lerp(a[0], b[0], mv) - 1.25, z: lerp(a[2], b[2], mv) - 0.55, fade: ramp(t, FT[0], 0.4) * (Fr.ptr ? 1 : 1 - ramp(t, FT[10], 0.4)), refDist: 14 });
    const V = Fr.vars, st = V.matched.length;
    vars.set(`<div style="display:flex;justify-content:space-between;gap:26px;align-items:baseline">${mono("query", P.coral, 44, 650)}${mono(V.query, P.ink, 60)}</div>` +
      `<div style="display:flex;justify-content:space-between;gap:26px;align-items:baseline">${mono("steps", P.teal, 44, 650)}${mono(String(st), P.ink, 60)}</div>` +
      `<div style="margin-top:10px;border-top:2px solid ${P.rule};padding-top:8px">${cap("words found", P.ink3, 40)}<div style="min-height:70px">${V.words.map((w) => mono(w, P.foundInk, 60)).join("<br>")}</div></div>`,
      1660, 500, ramp(t, FT[0], 0.4), { pad: "16px 30px", edge: f === 10 ? P.found : P.rule, style: "min-width:340px" });
    let html = `<div style="font-size:52px;font-weight:650">Autocomplete ${mono("car", P.coralInk, 56)}</div>`, edge = P.coral, op = win(t, 0.3, tThird - 0.3, 0.3);
    if (t >= tThree && t < tThird - 0.3) html = `<div style="font-size:52px;font-weight:650">${mono("3", P.teal, 60)} steps, then ${mono("2", P.amberInk, 60)} nodes visited</div>`, edge = P.found;
    if (t >= tThird) html = `<div style="font-size:52px;font-weight:650">next track: <span style="color:${P.coralInk}">Word or just a prefix?</span></div>`, op = ramp(t, tThird, 0.4), edge = P.coral;
    top.set(html, 960, 165, op, { edge });
  }
  return { W, frame: frame_ };
}
