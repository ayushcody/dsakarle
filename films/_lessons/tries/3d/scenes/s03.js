// s03 "The signpost trail" (idea): midday on Arjun's marked trail (the Insert track's final trie, cat car card dog, laid on
// the forest floor). A signpost at every fork, one letter on each road. Tara walks c, a, t; Arjun at the ca fork points down
// the r road; the shared c and a roads glow; the brass rings on the word posts pop; the click line lands.
import { E, ramp, win, lerp, clamp, camRig, studio, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, trail, moodOf, card2, mono, chipL, eyebrow40, dark } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 36, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow40(W, info.index, info.title);
  const fo = forest(W, { seed: 5 });
  const T = trail(W, D.insert.layout, { SX: 3.2, SZ: 2.4, z0: -5 });
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const top = card2(W), click = card2(W);
  const tWalk = c("walk", 2), tLet = c("letters", 6), tC = c("c", 8), tA = c("a", 9.5), tT = c("t", 11);
  const tArj = c("arjun", 14), tR = c("r", 17), tShare = c("share", 21), tSplit = c("split", 23), tCAs = c("cashare", 25), tRing = c("ring", 28), tEnds = c("ends", 30);
  const tTrie = c("trie", 33), tPath = c("path", 37);
  const CAT = ["t-", "t-c", "t-ca", "t-cat"];
  const cam = camRig([
    { t: 0, pos: [4.0, 6.8, 9.5], look: [0.4, 0.2, -3.6] },
    { t: 0.2, pos: [3.4, 6.4, 10.2], look: [0.0, 0.3, -2.8], d: 4.5 },
    { t: tC - 0.3, pos: [2.6, 6.2, 9.8], look: [-1.0, 0.4, -1.2], d: 3.0 },
    { t: tArj - 0.4, pos: [1.4, 5.0, 8.8], look: [-1.8, 0.6, 0.6], d: 2.2 },
    { t: tShare - 0.3, pos: [1.0, 8.5, 11.5], look: [-0.6, 0.0, -0.6], d: 2.4 },
    { t: tRing - 0.3, pos: [-1.0, 3.6, 8.6], look: [-3.0, 1.0, 2.6], d: 2.0 },
    { t: tTrie - 0.4, pos: [0.6, 11.5, 12.5], look: [0.4, 0, -0.4], d: 2.6 },
  ]);
  const walkK = (t) => { // 0 at the root .. 3 at cat
    if (t < tC) return 0.35 * ramp(t, tWalk, 2.0, E.inOut);
    if (t < tA) return lerp(0.35, 1, ramp(t, tC, 1.0, E.inOut));
    if (t < tT) return lerp(1, 2, ramp(t, tA, 1.1, E.inOut));
    return lerp(2, 3, ramp(t, tT, 1.2, E.inOut));
  };

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.3);
    fo.set(t);
    const onCat = (id) => { const i = CAT.indexOf(id); return i > 0 && walkK(t) >= i - 0.05 && t < tShare; };
    const shared = (id) => (id === "t-c" || id === "t-ca") && t >= tCAs && t < tRing + 0.5;
    T.set(t, {
      mode: 0, refDist: 11,
      role: (id) => (shared(id) ? "path" : null),
      edge: (id) => (onCat(id) || shared(id) ? "path" : id === "t-car" && t >= tR && t < tShare ? "focus" : "live"),
      lit: (id) => (dark(W) ? 1 : 0.15 + 0.85 * ((onCat(id) || id === "t-") ? 1 : 0)) * lan + (onCat(id) && !dark(W) ? 0.8 : 0),
      letterOp: () => ramp(t, tLet, 0.5),
      ring: (id) => (D.insert.layout.find((n) => n.id === id).term ? ramp(t, tRing, 0.6, E.outBack) : 0),
      ringPop: (id) => (id === "t-car" || id === "t-card" ? 0.6 * win(t, tRing, tTrie - 0.5, 0.4) * (0.6 + 0.4 * Math.sin(t * 5)) : 0),
    });
    const [px, , pz] = T.along(CAT, walkK(t)), moving = Math.abs(walkK(t + 0.05) - walkK(t)) > 0.001;
    tara.set({ x: px, z: pz + 0.1, scale: 1.45, fade: 1, glow: 0.3, refDist: 9, nameOp: win(t, 0.5, tShare - 0.5, 0.3), hop: moving ? 0.07 * Math.abs(Math.sin(t * 9)) : 0 });
    const ca = T.pos("t-ca");
    arjun.set({ x: ca[0] - 1.25, z: ca[2] + 0.9, scale: 1.45, face: 1, fade: 1, glow: 0.3, refDist: 9, nameOp: win(t, tArj - 0.4, tShare, 0.3), hop: 0.08 * Math.abs(Math.sin(t * 7)) * win(t, tArj, tR + 1, 0.2) });
    // top: the route to cat, letter by letter; then the shared start
    const k = walkK(t);
    const route = ["c", "a", "t"].map((ch, i) => chipL(P, ch, k >= i + 0.9 ? P.teal : null)).join(`<span style="color:${P.ink3};font-size:44px"> → </span>`);
    if (t < tShare - 0.2) top.set(`<div style="font-size:52px;font-weight:650;white-space:nowrap">to reach ${mono("cat", P.ink, 56)}:&nbsp; ${route}</div>`, 960, 165, win(t, tWalk, tShare - 0.2, 0.3), { edge: P.teal });
    else if (t < tTrie - 0.3) top.set(`<div style="font-size:52px;font-weight:650;white-space:nowrap">${mono("cat · car · card", P.ink, 54)} share ${chipL(P, "c", P.teal)}${chipL(P, "a", P.teal)}</div>`, 960, 165, win(t, tShare, tTrie - 0.3, 0.3) * (t < tRing - 0.2 ? 1 : 0) + (t >= tRing - 0.2 ? 0 : 0), { edge: P.teal });
    if (t >= tRing - 0.2 && t < tTrie - 0.3) top.set(`<div style="font-size:52px;font-weight:650;white-space:nowrap"><span style="color:${P.amberInk}">◎</span> ring on a post: ${mono("a word ends here", P.ink, 52, 650)}</div>`, 960, 165, win(t, tRing, tTrie - 0.3, 0.3), { edge: P.amber });
    click.set(`<div style="font-family:Fraunces,Georgia,serif;font-size:66px;font-weight:600;color:${P.ink}">A trie is a tree of letters</div>
      <div style="font-size:46px;font-weight:600;color:${P.ink2};margin-top:6px;opacity:${ramp(t, tPath, 0.5).toFixed(2)}">words that start the same <span style="color:${P.teal}">share a path</span></div>`,
      960, 880, win(t, tTrie, 1e9, 0.4), { edge: P.coral, pad: "20px 48px", scale: lerp(0.96, 1, ramp(t, tTrie, 0.8, E.out)) });
  }
  return { W, frame: frame_ };
}
