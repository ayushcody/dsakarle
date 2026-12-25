// s09 "Spot it": the lesson's examples (content/topics/two-pointers.json examples) sort into "reach for it",
// and recognise.notWhen into "not this". Tara catches the green cards, Arjun the red ones. One column at a time,
// so at most three cards are on screen.
import { E, ramp, win, lerp, clamp, bump, camRig, tag, hud, text, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, stall, gifts, X, mono } from "./market.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR } = setup(ctx);
  const st = stall(W), gf = gifts(W, D.nums);
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const yes = [[D.examples[0], "a sorted pair hits a target"], [D.examples[1], "compare the two ends"], [D.examples[2], "squeeze in from both sides"]];
  const no = [["Unsorted, need positions", "hash map"], ["A stretch sized by a rule", "sliding window"], ["A loop in a linked list", "fast & slow pointers"]];
  const els = [...yes, ...no].map(() => tag(W, "", { size: 40 }));
  const chips = [tag(W, "", { size: 40 }), tag(W, "", { size: 40 }), tag(W, "", { size: 40 })];
  const tY = ["y1", "y2", "y3"].map((k, i) => c(k, 3 + i * 3)), tN = ["n1", "n2", "n3"].map((k, i) => c(k, 15 + i * 3));
  const tSwap = tN[0] - 0.7;
  const cam = camRig([
    { t: 0, pos: [0, 3.0, 13.6], look: [0, 1.4, 0] },
    { t: 0.1, pos: [0, 2.8, 12.6], look: [0, 1.4, 0], d: tSwap },
    { t: tSwap, pos: [0.4, 2.8, 12.4], look: [0.4, 1.4, 0], d: 3 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.2, aperture: 0.0016, bloom: 0.3 });
    back.set(t, {}); st.set(t); gf.set(t, { tagOp: 0.6, each: () => ({ dim: 0.2 }) });
    tara.set({ x: -4.9, z: 2.0, scale: 1.3, fade: 1, refDist: 9, nameOp: 1, hop: tY.reduce((a, x) => a + 0.2 * bump(t, x + 0.2, 0.5), 0) });
    arjun.set({ x: 4.9, z: 2.0, scale: 1.3, face: -1, fade: 1, refDist: 9, nameOp: 1, hop: tN.reduce((a, x) => a + 0.2 * bump(t, x + 0.2, 0.5), 0) });
    const card = (ok, title, sub) => `<div style="display:flex;align-items:center;gap:22px;background:${P.raised};border:3px solid ${ok ? P.found : P.error};border-radius:20px;padding:14px 34px;box-shadow:0 18px 50px rgba(0,0,0,.2);min-width:900px">
      <span style="font-size:60px;font-weight:800;color:${ok ? P.foundInk : P.error}">${ok ? "✓" : "✗"}</span>
      <div style="text-align:left"><div style="font-size:54px;font-weight:700;color:${P.ink}">${title}</div><div style="font-size:44px;font-weight:550;color:${P.ink2}">${ok ? sub : `use <span style="color:${P.ink};font-weight:700">${sub}</span>`}</div></div></div>`;
    [...yes, ...no].forEach(([a, b], k) => {
      const ok = k < 3, t0 = ok ? tY[k] : tN[k - 3], i = k % 3;
      const tOut = ok ? tSwap : 1e9;
      text(els[k], card(ok, a, b));
      const kin = ramp(t, t0, 0.55, E.outBack), out = ramp(t, tOut, 0.6, E.inOut);
      hud(els[k], lerp(960, ok ? 240 : 1680, out), lerp(300 + i * 215, 990, out) + (1 - kin) * 60, clamp(kin) * (1 - ramp(t, tOut + 0.4, 0.2)), { ax: -50, ay: -50, scale: lerp(0.94, 1, kin) * lerp(1, 0.2, out) });
    });
    text(chips[2], `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:16px;padding:12px 30px;font-size:52px;font-weight:650;color:${P.ink}">When do you reach for two pointers?</div>`);
    hud(chips[2], 960, 175, win(t, 0.3, tY[0] - 0.3, 0.3), { ax: -50, ay: -50 });
    text(chips[0], `<div style="background:${P.raised};border:2px solid ${P.found};border-radius:14px;padding:8px 22px;font-size:44px;font-weight:700;color:${P.foundInk}">✓ reach for it · 3</div>`);
    hud(chips[0], 60, 1010, ramp(t, tSwap + 0.5, 0.3), { ax: 0, ay: -100, scale: 1 + 0.1 * bump(t, tSwap + 0.5, 0.4) });
    text(chips[1], `<div style="background:${P.raised};border:2px solid ${P.error};border-radius:14px;padding:8px 22px;font-size:44px;font-weight:700;color:${P.error}">✗ not this</div>`);
    hud(chips[1], 960, 175, win(t, c("but", 14), tN[2] - 0.3, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
