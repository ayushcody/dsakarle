// s07 "Slow vs smart": plain fib(5) (every call makes two more: 15 calls; fib(3) solved twice, fib(2) three times) beside
// fib(5) with a memo (9 calls, two memo hits: fib(2) and fib(3) read from the notebook). Then fib(30): 2,692,537 plain
// calls vs 59 with the memo (code/examples.json; the memoization track's gauge says 9 vs 15 for fib(5)).
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, pill, text } from "./lib.js";
import { setup, stall, lantern, cast, box, cap, mono, callNode, rod } from "./fair.js";
import D from "./data.js";

// lay out a call tree: nodes [{k, p, hit}] in call order -> x by leaf order, y by depth
function layout(nodes, x0, gap) {
  const kids = nodes.map(() => []); nodes.forEach((n, i) => n.p >= 0 && kids[n.p].push(i));
  const X = [], Dp = []; let leaf = 0;
  const go = (i, d) => { Dp[i] = d; if (!kids[i].length) { X[i] = x0 + leaf++ * gap; return; } kids[i].forEach((j) => go(j, d + 1)); X[i] = (X[kids[i][0]] + X[kids[i].at(-1)]) / 2; };
  go(0, 0); return { X, Dp, leaves: leaf };
}

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const st = stall(W, { len: 9 });
  const { ta, ar } = cast(W); lantern(ta, false); lantern(ar, false);
  const FB = D.fib;
  const plain = FB.tree;                                            // 15 nodes, call order
  // the memo version, call order (examples.py memo_calls has the same 9 calls)
  const memo = []; { const seen = new Set(); const go = (k, p) => { const i = memo.length, hit = k >= 2 && seen.has(k); memo.push({ k, p, hit }); if (k < 2 || hit) return; go(k - 1, i); go(k - 2, i); seen.add(k); }; go(FB.n, -1); }
  if (memo.length !== FB.memo || plain.length !== FB.plain) throw new Error("fib counts do not match examples.json");
  const G = 0.86, Y0 = 3.75, DY = 0.78, Z = 1.9;
  const L1 = layout(plain, -6.6, G), L2 = layout(memo, 1.6, G);
  const mk = (n) => callNode(W, String(n.k), { w: 0.66, h: 0.62, size: 48 });
  const pn = plain.map(mk), mn = memo.map(mk);
  const pr = plain.map(() => rod(W, P.ink3, 0.035)), mr = memo.map(() => rod(W, P.ink3, 0.035));
  const cnt = [tag(W, "", { size: 44 }), tag(W, "", { size: 44 })];
  const book = tag(W, "", { size: 44 }), big = tag(W, "", { size: 44 });
  const ask = tag(W, "", { size: 44 });

  const T = { fib: c("fib", 1), f5: c("f5", 4), grow: c("grow", 8), count: c("count", 11), twice: c("twice", 14), thrice: c("thrice", 16),
    memo: c("memo", 22), write: c("write", 25), read: c("read", 27), nine: c("nine", 30), thirty: c("thirty", 32), fifty: c("fifty", 37), exp: c("exp", 39), line: c("line", 41) };
  const tP = (i) => i === 0 ? 0.3 : T.grow + (i / plain.length) * Math.max(2.5, T.count - T.grow - 0.2);
  const tM = (i) => T.memo + 0.6 + (i / memo.length) * Math.max(2.5, T.nine - T.memo - 1.0);
  const repeat = (i) => { const n = plain[i]; return plain.findIndex((m) => m.k === n.k && n.k >= 2) !== i && n.k >= 2; };
  const cam = camRig([
    { t: 0, pos: [-3.6, 2.45, 10.6], look: [-3.6, 2.25, Z] },
    { t: T.memo - 0.5, pos: [-0.8, 2.45, 15.2], look: [-0.8, 2.2, Z], d: 2.2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.7, dusk: 0.35, aperture: 0.0008, bloom: 0.4 });
    back.set(t, { glow: dark ? 0.6 : 0.05 });
    st.set(t, { z: -1.2, lamps: dark ? 1 : 0.35 });
    ta.set({ x: -8.3, z: 1.0, scale: 1.7, face: 1, refDist: 10, nameOp: 0, fade: 1 });
    ar.set({ x: 7.1, z: 1.0, scale: 1.8, face: -1, refDist: 10, nameOp: 0, fade: 1 });
    const dim = ramp(t, T.thirty, 0.6) * 0.75;
    const draw = (nodes, L, ns, rs, tAt, isMemo) => nodes.forEach((n, i) => {
      const x = L.X[i], y = Y0 - L.Dp[i] * DY, k = ramp(t, tAt(i), 0.4, E.outBack);
      const rep = !isMemo && repeat(i) && ((n.k === 3 && t >= T.twice) || (n.k === 2 && t >= T.thrice));
      const hit = isMemo && n.hit && t >= T.read;
      ns[i].set({ x, y: y - 0.31, z: Z, fade: clamp(k * 1.5) * (1 - dim), scale: lerp(0.5, 1, k), status: hit ? "returned" : rep ? "error" : "pending", tintK: 0.4, refDist: 14 });
      if (n.p >= 0) rs[i].set([L.X[n.p], Y0 - L.Dp[n.p] * DY - 0.62, Z], [x, y, Z], k, (k > 0 ? 1 : 0) * (1 - dim));
    });
    draw(plain, L1, pn, pr, tP, false);
    draw(memo, L2, mn, mr, tM, true);
    // call counters over each tree
    const nP = plain.filter((_, i) => t >= tP(i)).length, nM = memo.filter((_, i) => t >= tM(i)).length;
    text(cnt[0], box(P, `${cap("plain · each box is fib(k)", P.ink3, 30)}${mono(nP, nP === FB.plain ? P.error : P.ink, 80)} <span style="font-size:44px;color:${P.ink2}">calls</span>`, { edge: nP === FB.plain ? P.error : P.rule, pad: "8px 30px" }));
    text(cnt[1], box(P, `${cap("with a memo", P.ink3, 30)}${mono(nM, nM === FB.memo ? P.foundInk : P.ink, 80)} <span style="font-size:44px;color:${P.ink2}">calls</span>`, { edge: nM === FB.memo ? P.found : P.rule, pad: "8px 30px" }));
    const memoOn = ramp(t, T.memo - 0.5, 1.5, E.inOut);
    // the question on screen from the first second: how many calls does fib(5) make?
    text(ask, box(P, `${mono("fib(5)", P.coralInk, 64)} <span style="font-size:52px;font-weight:700;color:${P.ink}">= ${mono("fib(4)", P.ink, 56)} + ${mono("fib(3)", P.ink, 56)}</span>`, { edge: P.coral, bw: 3, pad: "8px 30px" }));
    hud(ask, 590, 225, win(t, 0.3, T.grow, 0.3), { ax: -50, ay: -50 });
    hud(cnt[0], lerp(440, 560, memoOn), 225, win(t, T.grow, T.thirty, 0.3), { ax: -50, ay: -50 });
    hud(cnt[1], 1480, 225, win(t, T.memo + 0.6, T.thirty, 0.3), { ax: -50, ay: -50 });
    // the memo notebook (bottom): written the first time, read the next
    const entries = [[2, 1], [3, 2], [4, 3], [5, 5]];
    const wrote = entries.filter(([k]) => { const i = memo.findIndex((m) => m.k === k); return i >= 0 && t >= tM(i) + 0.8; });
    text(book, box(P, `<span style="font-size:44px;font-weight:650;color:${P.ink2};margin-right:18px">memo</span>${wrote.map(([k, v]) => `${mono(`fib(${k})=`, P.ink2, 48, 600)}${mono(v, P.foundInk, 60)}`).join(`<span style="display:inline-block;width:26px"></span>`) || `<span style="font-size:44px;color:${P.ink3}">empty</span>`}`, { edge: P.found, pad: "10px 34px" }));
    hud(book, 960, 950, win(t, T.memo, T.thirty - 0.2, 0.3), { ax: -50, ay: -50 });
    // fib(30): the gap explodes
    const B = FB.big, line2 = t >= T.exp;
    text(big, box(P, `<div style="font-size:52px;font-weight:700;color:${P.ink}">${mono(`fib(${B.n})`, P.ink, 64)}</div><div style="display:flex;gap:60px;justify-content:center;margin-top:10px;text-align:center"><div>${cap("plain", P.ink3, 30)}${mono(B.plain.toLocaleString("en-US"), P.error, 88)}<div style="font-size:44px;color:${P.error};opacity:${line2 ? 1 : 0}">explodes</div></div><div style="opacity:${t >= T.fifty ? 1 : 0.15}">${cap("with a memo", P.ink3, 30)}${mono(B.memo, P.foundInk, 88)}<div style="font-size:44px;color:${P.foundInk};opacity:${t >= T.line ? 1 : 0}">a straight line</div></div></div>`, { edge: P.coral, bw: 3, pad: "18px 50px" }));
    hud(big, 960, 560, win(t, T.thirty, 1e9, 0.35), { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, T.thirty, 0.5, E.outBack)) });
  }
  return { W, frame };
}
