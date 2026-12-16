// s06 "The trail lights up" (SIGNATURE): dusk over Tara's bigger word list as one trail (23 words, 52 nodes, code SIG),
// the trailhead (root) at Tara's feet and the roads running away into the forest, a dark lantern at every fork.
// She types C, A, R: three forks light one by one (3 steps). Then every road beyond car blooms at once, lanterns
// rippling outward, the seven car words ringing green, while the b, d and s roads stay dark. Her phone lists the seven.
import { E, ramp, win, lerp, clamp, camRig, studio, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, trail, moodOf, card2, mono, cap, chipL, eyebrow40, phoneHtml, phoneProp, dark } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 150 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow40(W, info.index, info.title);
  const G = D.sig, Z0 = 4.5;
  const fo = forest(W, { seed: 17, clear: [-15, 15, -12, 12] });
  const T = trail(W, G.layout, { SX: 1.3, SZ: -1.65, z0: Z0, postScale: 0.72, size: 50 });
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false }), ph = phoneProp(W);
  const phone = card2(W), top = card2(W), bottom = card2(W);
  const tList = c("list", 3), tC = c("c", 8), tA = c("a", 10), tR = c("r", 12), tCar = c("car", 13.5);
  const tBloom = c("bloom", 17), tSeven = c("seven", 24), tNever = c("never", 26), tArj = c("arjun", 30), tEx = c("exactly", 34), tList2 = c("listing", 38);
  const PATH = G.path, below = new Set(G.below), words = G.car_words;
  const byId = T.byId, dRel = (id) => byId[id].d - 3;
  const tW = words.map((w) => c("w_" + w, tBloom + 0.6 + words.indexOf(w) * 0.6));
  const steps = (t) => (t >= tR ? 3 : t >= tA ? 2 : t >= tC ? 1 : 0);
  const root = T.pos("t-");
  const cam = camRig([
    { t: 0, pos: [root[0] + 2.4, 2.9, Z0 + 8.0], look: [root[0] - 0.8, 1.0, Z0 - 5] },
    { t: 0.2, pos: [root[0] + 1.6, 3.4, Z0 + 8.2], look: [root[0] - 0.6, 0.9, Z0 - 5], d: 6 },
    { t: tC - 0.4, pos: [root[0] + 0.6, 5.2, Z0 + 7.4], look: [root[0] - 1.2, 0.2, Z0 - 4.5], d: 4.5 },
    { t: tBloom - 0.6, pos: [root[0] + 0.2, 12.5, Z0 + 9.5], look: [root[0] - 1.0, 0, Z0 - 6.5], d: 4.0 },
    { t: tArj - 0.4, pos: [root[0] + 0.4, 3.4, Z0 + 9.2], look: [root[0] - 0.2, 1.4, Z0 - 1.0], d: 2.4 },
    { t: tEx + 0.6, pos: [root[0] + 0.2, 11.5, Z0 + 7.4], look: [root[0] - 0.9, 0, Z0 - 7.4], d: 3.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.72, { bloom: 0.55, warm: 0.5 });
    fo.set(t, { fireflies: dark(W) ? 1 : 0.6 * ramp(t, tBloom, 1.5) });
    const pathK = (id) => { const i = PATH.indexOf(id); return i <= 0 ? (i === 0 && t >= tC ? 1 : 0) : ramp(t, [tC, tA, tR][i - 1], 0.6); };
    const bloomK = (id) => (below.has(id) && id !== "t-car" ? ramp(t, tBloom + 0.2 * dRel(id), 0.6, E.outBack) : 0);
    T.set(t, {
      mode: 0, refDist: 14,
      role: (id) => (PATH.includes(id) && pathK(id) > 0.5 ? (id === "t-car" && t >= tBloom ? "found" : "path") : bloomK(id) > 0.5 && byId[id].term ? "found" : null),
      edge: (id) => (PATH.includes(id) && pathK(id) > 0.02 ? "path" : bloomK(id) > 0.02 ? "changed" : "live"),
      edgeDraw: () => 1,
      lit: (id) => Math.max(pathK(id), bloomK(id), dark(W) ? 0.0 : 0),
      letterOp: (id) => (PATH.includes(id) || byId[id].d === 1 ? 1 : 0),
      ringPop: (id) => (byId[id].term && (below.has(id)) ? 0.8 * ramp(t, tBloom + 0.2 * dRel(id), 0.5) : 0),
    });
    // Tara at the trailhead with her phone; Arjun joins her for his line
    tara.set({ x: root[0] - 1.3, z: Z0 + 2.2, scale: 1.5, fade: 1, glow: 0.5, refDist: 9, nameOp: win(t, 0.4, tC, 0.3), hop: 0.05 * Math.abs(Math.sin(t * 5)) * win(t, tBloom, tBloom + 2, 0.2) });
    ph.set({ x: root[0] - 1.3 + 0.3, y: 0.72, z: Z0 + 2.2 + 0.3, scale: 1.5 });
    arjun.set({ x: root[0] + 1.3, z: Z0 + 2.4, face: -1, scale: 1.5, fade: ramp(t, tArj - 1.2, 0.6), glow: 0.5, refDist: 9, nameOp: win(t, tArj - 0.4, tEx, 0.3), hop: 0.07 * Math.abs(Math.sin(t * 7)) * win(t, tArj, tEx - 0.3, 0.2) });
    // the phone: the typed letters, then the suggestions as the trail blooms
    const typed = ["c", "a", "r"].slice(0, steps(t)).join("");
    const chips = words.map((w, i) => ({ w, k: ramp(t, tW[i], 0.4, E.outBack), hi: false })).filter((q) => q.k > 0.01);
    phone.set(phoneHtml(P, typed, chips, Math.floor(t * 2) % 2 === 0), 1560, 560, win(t, tList - 0.2, tArj - 0.5, 0.4), { pad: "0", edge: "transparent", style: "background:transparent;box-shadow:none;border:none" });
    // top: the walk so far
    const st = steps(t);
    top.set(`<div style="font-size:52px;font-weight:650;white-space:nowrap">${["c", "a", "r"].map((ch, i) => chipL(P, ch, st > i ? P.teal : null)).join("")}&nbsp; ${mono(String(st), P.teal, 60)} step${st === 1 ? "" : "s"}${t >= tSeven ? `&nbsp;·&nbsp;${mono(String(words.length), P.foundInk, 60)} words beyond` : ""}</div>`,
      960, 165, win(t, tC - 0.2, tArj - 0.5, 0.3), { edge: t >= tSeven ? P.found : P.teal });
    // bottom: the honest cost
    bottom.set(`<div style="font-size:50px;font-weight:700;white-space:nowrap">reach the prefix: ${mono("1 step", P.teal, 54)} per letter</div><div style="font-size:46px;font-weight:600;color:${P.ink2};opacity:${ramp(t, tList2, 0.4).toFixed(2)};white-space:nowrap">then list: ${mono("1 visit", P.amberInk, 50)} per node below</div>`,
      960, 880, win(t, tEx + 0.4, 1e9, 0.4), { edge: P.teal });
  }
  return { W, frame: frame_ };
}
