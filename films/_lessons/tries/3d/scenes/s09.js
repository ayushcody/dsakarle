// s09 "Three traps", each shown failing (error red), then fixed (found green).
// 1. Forgetting the ring (the Stage's Word or just a prefix track, data/word-or-prefix/trace.json): search "ca" walks c, a;
//    a careless search says true; the node has no ring, so the right answer is false. startsWith only needs the path.
// 2. Memory: every node with an array of 26 slots: 9 nodes, 234 slots, only 8 used (code memory).
// 3. When a hash set is enough: the four words in 8 buckets (toy hash); "card" is one step away.
import { E, ramp, win, lerp, clamp, camRig, studio, tile } from "./lib.js";
import { THREE } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, trail, board, buckets, moodOf, card2, mono, cap, chipL, eyebrow40, dark } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 36, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow40(W, info.index, info.title);
  const fo = forest(W, { seed: 33, noTufts: [-7.5, 5.5, -6.4, 9.6] });
  const L = D.insert.layout, WP = D.wordprefix, F = WP.frames, M = D.memory, HS = D.hashset, CX = -1.0, Z0 = -4.4;
  const T = trail(W, L, { SX: 2.9, SZ: 2.05, z0: Z0, cx: CX });
  const bd = board(W);
  // trap 2: 26 slots per node, 13 x 2, just in front of each node
  const NS = L.length * 26, slotG = new THREE.BoxGeometry(0.17, 0.08, 0.17);
  const slotM = new THREE.MeshStandardMaterial({ roughness: 0.7 }), slots = new THREE.InstancedMesh(slotG, slotM, NS); slots.frustumCulled = false; W.scene.add(slots);
  const kids = Object.fromEntries(L.map((n) => [n.id, L.filter((q) => q.p === n.id).map((q) => q.ch)]));
  const Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), Sv = new THREE.Vector3(), Pv = new THREE.Vector3(), col = new THREE.Color();
  // trap 3: a hash set of the same four words
  const bk = buckets(W, HS.nb), BX = (i) => CX - 6.1 + i * 1.75, BZ = 8.2;
  const words = Object.keys(HS.buckets), wt = words.map((w) => tile(W, w, { w: 1.3, h: 0.55, d: 0.25, font: "mono", size: 44, weight: 700 }));
  const top = card2(W), right = card2(W);
  const t1 = c("trap1", 1), tSearch = c("search", 4), tCareless = c("careless", 7.5), tNoWord = c("noword", 10.5), tCheck = c("check", 12.5), tSW = c("startswith", 14.5);
  const t2 = c("trap2", 18), tArr = c("array", 22), tHold = c("hold", 25), tUsed = c("used", 28), tShare = c("share", 30);
  const t3 = c("trap3", 34), tExact = c("exact", 37), tOne = c("one", 40), tLess = c("less", 42);
  const FT = [tSearch - 0.3, tSearch + 0.4, tSearch + 0.9, tSearch + 1.4, tSearch + 1.9, tNoWord, tCheck];
  const fIdx = (t) => FT.reduce((k, ft, i) => (t >= ft ? i : k), 0);
  const cam = camRig([
    { t: 0, pos: [-0.6, 14.4, 10.4], look: [-1.0, 0, -1.2] },
    { t: 0.3, pos: [-0.8, 14.8, 10.0], look: [-1.2, 0, -1.2], d: 6 },
    { t: t2 - 0.5, pos: [-0.8, 14.6, 10.8], look: [-1.0, 0, -0.9], d: 2.4 },
    { t: t3 - 0.5, pos: [-0.8, 9.6, 19.6], look: [-0.8, 0.3, 7.0], d: 2.6 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.72, { warm: 0.6 });
    fo.set(t);
    bd.set({ x0: CX - 4.6, x1: CX + 4.6, z0: Z0 - 1.3, z1: Z0 + 4 * 2.05 + 1.5, fade: ramp(t, 0.1, 0.7, E.out) });
    const inT1 = t < t2 - 0.3, f = fIdx(t), Fr = F[f];
    T.set(t, {
      mode: 1, refDist: 14,
      show: () => ramp(t, 0.15, 0.6, E.outBack),
      role: (id) => (inT1 && t >= FT[0] ? ({ focus: "focus", visited: "visited", error: "error" }[Fr.marks[id]] ?? (id === "t-ca" && t >= tCareless && t < tNoWord ? "error" : null)) : null),
      edge: (id) => (inT1 && t >= FT[0] ? ({ visited: "visited", focus: "focus" }[Fr.edges[id]] ?? "live") : "live"),
      text: (id) => (id === "t-" ? "•" : null),
      ring: (id) => (L.find((n) => n.id === id).term ? 1 : 0),
    });
    // slots (trap 2)
    const sk = win(t, tArr, t3 - 0.4, 0.5);
    let i = 0;
    L.forEach((n, ni) => {
      const [x, , z] = T.pos(n.id), used = kids[n.id];
      for (let s = 0; s < 26; s++) {
        const ch = String.fromCharCode(97 + s), on = used.includes(ch);
        const cx = x - 1.23 + (s % 13) * 0.205, cz = z + 0.8 + Math.floor(s / 13) * 0.205, pop = ramp(t, tArr + ni * 0.12, 0.4, E.outBack) * sk;
        Sv.setScalar(Math.max(0.0001, pop)); Pv.set(cx, 0.1, cz); Mx.compose(Pv, Q, Sv); slots.setMatrixAt(i, Mx);
        col.set(on && t >= tUsed - 0.2 ? P.amber : dark(W) ? "#4A4540" : "#8C847A"); slots.setColorAt(i, col); i++;
      }
    });
    slots.instanceMatrix.needsUpdate = true; if (slots.instanceColor) slots.instanceColor.needsUpdate = true; slots.visible = sk > 0.01;
    // hash set (trap 3)
    const hk = ramp(t, t3 - 0.2, 0.6, E.outBack);
    bk.set({ x0: BX(0), dx: 1.75, z: BZ, fade: hk, hi: (b) => (t >= tOne && b === HS.buckets.card ? 1 : 0), refDist: 11 });
    const stack = {};
    words.forEach((w, k) => {
      const b = HS.buckets[w], lvl = (stack[b] = (stack[b] ?? -1) + 1), q = w === "card" && t >= tOne;
      wt[k].set({ x: BX(b), z: BZ + 0.15, y: 0.25 + lvl * 0.62, fade: ramp(t, t3 + 0.3 + k * 0.2, 0.5, E.outBack), lift: q ? 0.35 : 0, tint: q ? P.found : (dark(W) ? "#E8DCC2" : P.raised), tintK: 1, color: q ? "#FFFFFF" : "#1C1917", refDist: 11 });
    });
    // top: each trap, failing then fixed
    let html = "", edge = P.rule, op = 0;
    const T1 = `<span style="color:${P.ink3}">1 ·</span> `;
    if (inT1) {
      if (t < tCareless) html = `<div style="font-size:52px;font-weight:650">${T1}forgetting the ring: search ${mono('"ca"', P.coralInk, 56)}</div>`, edge = P.coral;
      else if (t < tCheck) html = `<div style="font-size:54px;font-weight:700;color:${P.error}">✕ path only: search ${mono('"ca"', P.error, 58)} → ${mono("true", P.error, 58)}</div>`, edge = P.error;
      else html = `<div style="font-size:54px;font-weight:700;color:${P.foundInk}">✓ no ring: search ${mono('"ca"', P.foundInk, 58)} → ${mono("false", P.foundInk, 58)}</div><div style="font-size:46px;font-weight:600;color:${P.ink2};opacity:${ramp(t, tSW, 0.4).toFixed(2)}">startsWith ${mono('"ca"', P.ink, 50)} → ${mono("true", P.ink, 50)}: path only</div>`, edge = P.found;
      op = win(t, t1, t2 - 0.3, 0.3);
    } else if (t < t3 - 0.3) {
      html = t < tShare ? `<div style="font-size:52px;font-weight:650"><span style="color:${P.ink3}">2 ·</span> memory: an array of ${mono("26", P.coralInk, 56)} in every node</div>` : `<div style="font-size:52px;font-weight:650">a trie saves space only when <span style="color:${P.teal}">starts are shared</span></div>`;
      op = win(t, t2, t3 - 0.3, 0.3); edge = P.coral;
    } else {
      html = t < tOne ? `<div style="font-size:52px;font-weight:650"><span style="color:${P.ink3}">3 ·</span> only exact words? a ${mono("hash set", P.indigo, 56)}</div>` : `<div style="font-size:52px;font-weight:700;color:${P.foundInk}">✓ ${mono('"card"', P.foundInk, 56)}: one step on average</div><div style="font-size:46px;font-weight:600;color:${P.ink2};opacity:${ramp(t, tLess, 0.4).toFixed(2)}">and far less memory</div>`;
      op = ramp(t, t3, 0.3); edge = t < tOne ? P.indigo : P.found;
    }
    top.set(html, 960, 170, op, { edge });
    // right: the memory count
    right.set(`${cap("slots", P.ink3, 40)}${mono(String(Math.round(M.slots * ramp(t, tHold, 1.0))), P.ink, 80)}<div style="font-size:44px;font-weight:650;color:${P.ink2}">${mono(String(M.nodes), P.ink, 48)} nodes × ${mono("26", P.ink, 48)}</div><div style="margin-top:8px;border-top:2px solid ${P.rule};padding-top:6px;opacity:${ramp(t, tUsed, 0.4).toFixed(2)}">${cap("used", P.amberInk, 40)}${mono(String(M.used), P.amberInk, 80)}</div>`,
      1690, 520, win(t, tHold - 0.3, t3 - 0.4, 0.4), { pad: "14px 30px", edge: P.rule, style: "min-width:320px" });
  }
  return { W, frame: frame_ };
}
