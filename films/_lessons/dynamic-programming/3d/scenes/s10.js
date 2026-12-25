// s10 "Three traps" (sunset, on the dp row): (1) the wrong base case: dp[0] = 0 and every cell shifts to
// 0 1 1 2 3 5 8 13 21 34 55, so stair 10 says 55, not 89 (code/examples.json "wrongBase"); fixed back to 1 and 89.
// (2) the wrong order: filling from stair 10 down, it reads two empty cells and writes 0 ("wrongOrder"): wrong, not slow;
// the order flips to left-to-right and the row fills. (3) plain recursion with no memo: a ways(5) branch of the real
// call tree sprouts, its repeats in red; a memo card fixes it.
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, pill, text, line } from "./lib.js";
import { setup, fort, cast, lantern, box, cap, mono, stairX, N, FACE_Z, ROW_H, layoutTree, callTree } from "./fort.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const F = fort(W);
  const { ta } = cast(W); lantern(ta, true);
  const head = tag(W, "", { size: 44 }), not89 = pill(W, "", { size: 48, weight: 700, color: P.error, style: `border:3px solid ${P.error}` });
  const empty = pill(W, "the empty route", { font: "hand", size: 54, weight: 500, color: P.foundInk });
  const stamp = pill(W, "wrong, not slow", { size: 52, weight: 700, color: P.error, style: `border:3px solid ${P.error}` });
  const memo = tag(W, "", { size: 44 });
  const dpLab = pill(W, `<span style="font-family:'JetBrains Mono',monospace">dp</span>`, { size: 52, weight: 700, color: P.ink });
  const arrowPts = (a, b) => [...Array(13)].map((_, k) => [lerp(stairX(a), stairX(b), k / 12), ROW_H + 1.05 + Math.sin(Math.PI * k / 12) * 0.25, FACE_Z - 0.2]);
  const bad = line(W, arrowPts(N, 0), { color: P.error, r: 0.05 }), good = line(W, arrowPts(0, N), { color: P.found, r: 0.05 });
  const badHead = pill(W, "◀ top down", { size: 46, weight: 700, color: P.error, style: `border:3px solid ${P.error}` });
  const goodHead = pill(W, "bottom up ▶", { size: 46, weight: 700, color: P.foundInk, style: `border:3px solid ${P.found}` });
  // trap 3: the ways(5) branch of the real ways(10) tree
  const all = D.tree, root = all.findIndex((n) => n.k === 5), keep = [];
  const inSub = (i) => { let j = i; while (j >= 0) { if (j === root) return true; j = all[j].p; } return false; };
  all.forEach((n, i) => { if (inSub(i)) keep.push(i); });
  const sub = keep.map((i) => ({ k: all[i].k, p: all[i].p === -1 || i === root ? -1 : keep.indexOf(all[i].p), d: all[i].d - all[root].d }));
  const L = layoutTree(sub, { gap: 0.8, cx: 0, top: 4.9, dy: 0.62, sizes: [0.5, 0.44, 0.4, 0.36, 0.34] });
  const ct = callTree(W, sub.length);
  const seen = new Set(), rep = sub.map((n) => { const r = n.k >= 2 && seen.has(n.k); seen.add(n.k); return r; });
  const T = { z: c("z", 1), move: c("move", 3), tempt: c("tempt", 5.5), set: c("set", 7.5), shift: c("shift", 10), says: c("says", 11.5), not: c("not", 13), spoil: c("spoil", 14.5), fix: c("fix", 17), empty: c("empty", 19.5),
    order: c("order", 21.5), top: c("top", 24), reads: c("reads", 26), zero: c("zero", 28.5), slow: c("slow", 30), wrong: c("wrong", 31), first: c("first", 32.5),
    third: c("third", 37), right: c("right", 39), again: c("again", 41.5), exp: c("exp", 43.5), write: c("write", 45) };
  const cam = camRig([
    { t: 0, pos: [-3.8, 2.3, 8.4], look: [-3.4, 1.1, 0] },
    { t: T.tempt - 0.3, pos: [-1.2, 2.4, 12.9], look: [-1.2, 1.1, 0], d: 2.0 },
    { t: T.order - 0.3, pos: [0.0, 2.5, 12.2], look: [0.0, 1.2, 0], d: 1.8 },
    { t: T.third - 0.3, pos: [0.0, 3.2, 12.6], look: [0.0, 2.45, 0], d: 2.0 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.95, dusk: 0.8, aperture: 0.0008, bloom: 0.42, fillAt: [0, 4, 6] });
    back.set(t, { glow: dark ? 0.8 : 0.4, cloudFade: 0.6 });
    // the row's values over time
    const phase = t < T.order ? 1 : t < T.third ? 2 : 3;
    let vals = D.dp.slice(), tint = Array(N + 1).fill(null), tintK = Array(N + 1).fill(0);
    if (phase === 1) {
      const fixK = t >= T.fix;
      for (let i = 0; i <= N; i++) {
        const wrongAt = i === 0 ? T.set : T.shift + i * 0.12, backAt = T.fix + i * 0.12;
        const wrong = t >= wrongAt && t < backAt;
        vals[i] = wrong ? D.wrongBase[i] : D.dp[i];
        if (wrong && (i === 0 || i === N || t >= T.spoil)) { tint[i] = P.error; tintK[i] = 0.4; }
        if (fixK && t >= backAt && (i === 0 || i === N)) { tint[i] = P.found; tintK[i] = 0.42; }
      }
    } else if (phase === 2) {
      const fixed = t >= T.first;
      for (let i = 0; i <= N; i++) {
        if (!fixed) {
          vals[i] = i <= 1 ? D.dp[i] : i === N && t >= T.zero ? D.wrongOrder[N] : null;
          if (i === N && t >= T.top) { tint[i] = t >= T.zero ? P.error : P.coral; tintK[i] = 0.4; }
          if ((i === N - 1 || i === N - 2) && t >= T.reads) { tint[i] = P.amber; tintK[i] = 0.3; }
        } else {
          const at = T.first + 0.35 + (i - 2) * 0.22;
          vals[i] = i <= 1 || t >= at ? D.dp[i] : null;
          if (i === N && t >= at) { tint[i] = P.found; tintK[i] = 0.42; }
        }
      }
    }
    const edge = tint.map((x) => x ?? P.edge), col = tint.map((x) => (x === P.error ? P.error : x === P.found ? P.foundInk : x === P.amber ? P.amberInk : x === P.coral ? P.coralInk : P.ink));
    F.set(t, { flat: 1, towerFade: 0, vals, tint, tintK, plaqueEdge: edge, plaqueColor: col, idxOp: 1, refDist: 10.5, plaquePx: 84, plaqueW: 104, torches: 1 });
    pin(W, dpLab, [stairX(0) - 0.95, ROW_H * 0.55, FACE_Z], 1, { refDist: 10.5 });
    const taHop = 0.12 * Math.max(0, Math.sin((t - T.z) * 7)) * win(t, T.z, T.move + 1.2, 0.2);
    ta.set({ x: stairX(0) - 1.85, y: 0, z: 1.0, scale: 1.5, face: 1, hop: taHop, refDist: 8, glow: 0.8, nameOp: win(t, 0.3, T.tempt + 1, 0.4) });
    // trap labels (top)
    const lab = phase === 1 ? ["trap 1", `wrong base case: ${mono("dp[0] = 0", P.error, 56)}`] : phase === 2 ? ["trap 2", "the wrong fill order"] : ["trap 3", "no memo: the same calls again"];
    text(head, box(P, `${cap(lab[0], P.error, 30)}<div style="font-size:52px;font-weight:650;color:${P.ink}">${lab[1]}</div>`, { edge: P.error, bw: 3 }));
    hud(head, 1850, 40, win(t, T.set - 0.6, T.order - 0.25, 0.3) + win(t, T.order, T.third - 0.25, 0.3) + win(t, T.third, 1e9, 0.3), { ax: -100, ay: 0 });
    text(not89, `not ${mono(D.dp[N], P.error, 56)}`);
    pin(W, not89, [stairX(N), -0.4, FACE_Z + 0.4], win(t, T.not, T.fix, 0.3), { refDist: 10.5 });
    pin(W, empty, [stairX(0) + 0.3, -0.45, FACE_Z + 0.4], win(t, T.empty, T.order, 0.3), { refDist: 10.5 });
    // trap 2: the order arrows
    bad.draw(ramp(t, T.top, 1.0), win(t, T.top, T.first, 0.3));
    pin(W, badHead, [stairX(1.2), ROW_H + 1.55, FACE_Z - 0.2], win(t, T.top + 0.8, T.first, 0.3), { refDist: 10.5 });
    pin(W, stamp, [stairX(N - 1.5), -0.45, FACE_Z + 0.4], win(t, T.wrong - 0.4, T.first + 0.2, 0.3), { refDist: 10.5, scale: lerp(1.25, 1, ramp(t, T.wrong - 0.4, 0.35, E.out)) });
    good.draw(ramp(t, T.first, 1.0), win(t, T.first, T.third - 0.2, 0.3));
    pin(W, goodHead, [stairX(8.8), ROW_H + 1.55, FACE_Z - 0.2], win(t, T.first + 0.8, T.third - 0.2, 0.3), { refDist: 10.5 });
    // trap 3: the branch sprouts, repeats in red; then the memo removes the repeats
    const fadeRep = ramp(t, T.write + 0.3, 0.8);
    sub.forEach((n, i) => {
      const g = ramp(t, T.third + 0.3 + n.d * 0.45, 0.4, E.outBack), out = rep[i] ? fadeRep : 0, pulse = rep[i] && t >= T.again ? 0.12 * Math.sin((t - T.again) * 8) * win(t, T.again, T.write, 0.2) : 0;
      ct.set(i, { x: L.X[i], y: L.Y[i], z: FACE_Z - 0.2, s: L.S[i] * lerp(0.4, 1, g) * (1 + pulse), color: rep[i] && t >= T.right ? P.error : dark ? "#E6DCCB" : "#3E4C5E", fade: clamp(g * 2) * (1 - out), glow: rep[i] ? 0.4 : 0.12 });
      if (n.p >= 0) ct.rod(i, [L.X[n.p], L.Y[n.p] - L.S[n.p] * 0.4, FACE_Z - 0.2], [L.X[i], L.Y[i] + L.S[i] * 0.4, FACE_Z - 0.2], g, g > 0 ? 1 - out : 0, 0.03);
    });
    text(memo, box(P, `${cap("the fix", P.foundInk, 30)}<div style="font-size:52px;font-weight:650;color:${P.ink}">a memo: <span style="color:${P.foundInk}">write each answer down</span></div>`, { edge: P.found, bw: 3 }));
    hud(memo, 960, 990, win(t, T.write, 1e9, 0.3), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
