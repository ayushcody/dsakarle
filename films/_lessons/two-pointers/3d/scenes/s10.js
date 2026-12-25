// s10 "Two gifts, one walk": golden late afternoon. Tara and Arjun carry the $8 and $10 gifts; three recap lines and the
// Index + Sorted tool cards. Self-test (content/topics/two-pointers.json conceptQuiz[1], checked in code/examples.py):
// [1, 3, 5, 8], target 10, pointers on 1 and 8, 1 + 8 = 9 -> held pause -> left moves forward to 3. End card.
import { E, THREE, ramp, win, lerp, clamp, bump, camRig, tag, hud, text, tile, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, stall, gifts, numRow, marker, X, CH, CZ, giftH, hudCard, mono, toolCards, giftCard } from "./market.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, dark } = setup(ctx);
  const st = stall(W), gf = gifts(W, D.nums);
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const tools = toolCards(W), recap = hudCard(W), q = hudCard(W), gc = giftCard(W);
  const ST = D.selftest, row = numRow(W, ST.nums, { gap: 1.6 });
  const L = marker(W, "left", P.teal), R = marker(W, "right", P.indigo);
  const end = tag(W, "", { size: 40 }), brand = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-size:44px;font-weight:600;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40 });
  const tTest = c("try", 20), tQ = c("next", 26), tAns = c("ans", 30), tEnd = c("open", 34);
  const cam = camRig([
    { t: 0, pos: [-1.0, 3.2, 14.2], look: [0, 1.6, 0] },
    { t: 0.1, pos: [0.4, 2.8, 12.6], look: [0, 1.4, 0], d: tTest - 0.6 },
    { t: tTest - 0.5, pos: [0, 3.0, 9.8], look: [0, 1.4, 0], d: 1.6 },
    { t: tEnd - 0.3, pos: [0, 3.6, 12.4], look: [0, 1.6, 0], d: 3 },
  ]);
  const lines = [["Sorted tells you which end can't help", "l1"], ["Too small: left in. Too big: right in", "l2"], ["Each look drops one, so one walk", "l3"]];

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.85, aperture: 0.0006, bloom: 0.42 });
    back.set(t, { glow: dark ? 0.8 : 0.3 }); st.set(t, { lamps: dark ? 1.8 : 0.9 });
    const test = ramp(t, tTest - 0.6, 0.7);
    // the shelf with the two chosen gifts gone (they're in Tara's and Arjun's hands)
    gf.set(t, { fade: 1 - test, each: (i) => (i === 4 ? { x: -2.2 + 0.5, y: 0.35, z: 2.35, scale: 0.5, tagOp: 0 } : i === 5 ? { x: 1.6 - 0.5, y: 0.35, z: 2.35, scale: 0.5, tagOp: 0 } : { tagOp: 0.7 }) });
    tara.set({ x: -2.2 - 0.25, z: 2.2, scale: 1.3, fade: 1 - test, refDist: 9, nameOp: 1, hop: 0.04 * Math.abs(Math.sin(t * 5)) });
    arjun.set({ x: 1.6 + 0.25, z: 2.2, scale: 1.3, face: -1, fade: 1 - test, refDist: 9, nameOp: 1, hop: 0.04 * Math.abs(Math.sin(t * 5 + 1)) });
    tools(t, [], { always: true, op: 1 - test });
    recap.set(`<div style="text-align:left;font-size:48px;font-weight:600;line-height:1.5;color:${P.ink}">${lines.filter(([s, k], i) => t >= c(k, 4 + 3 * i)).map(([s, k], i) => `<div><span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:16px">${i + 1}</span>${s}</div>`).join("")}</div>`,
      960, 210, win(t, c("l1", 4), tTest - 0.6, 0.4), { edge: P.rule, pad: "16px 40px", ay: -50 });
    // self-test
    const answered = t >= tAns;
    const lk = ramp(t, tAns + 0.4, 0.7, E.inOut);
    row.set({ fade: test * (1 - ramp(t, tEnd - 0.3, 0.5)), idxOp: 0.9, each: (i) => (i === 0 && answered ? { tint: dark ? "#3A3633" : "#8F8984", tintK: 0.6 * lk, color: P.ink3, z: -0.4 * lk } : i === 1 && answered ? { tint: P.found, tintK: 0.55 * lk } : {}) });
    L.set({ x: lerp(row.X(0), row.X(1), lk), y: CH + 1.12, fade: test * (1 - ramp(t, tEnd - 0.3, 0.4)), t });
    R.set({ x: row.X(3), y: CH + 1.12, fade: test * (1 - ramp(t, tEnd - 0.3, 0.4)), t });
    gc("10", win(t, tTest, tEnd - 0.3, 0.3), { caption: "target", vsize: 76, y: 120 });
    const hold = clamp((t - tQ - 0.8) / Math.max(0.5, tAns - tQ - 0.8));
    const ring = `<svg width="56" height="56" viewBox="0 0 56 56" style="vertical-align:middle;margin-right:14px"><circle cx="28" cy="28" r="22" stroke="${P.rule}" stroke-width="6" fill="none"/><circle cx="28" cy="28" r="22" stroke="${P.coral}" stroke-width="6" fill="none" stroke-dasharray="138.2" stroke-dashoffset="${(138.2 * (1 - hold)).toFixed(1)}" transform="rotate(-90 28 28)"/></svg>`;
    q.set(`<div style="font-size:30px;font-weight:650;letter-spacing:0.12em;text-transform:uppercase;color:${P.ink3}">self-test</div><div style="font-size:56px;font-weight:700;color:${P.ink}">${answered ? "" : t >= tQ ? ring : ""}${mono("1", P.teal, 62)} + ${mono("8", P.indigo, 62)} = ${mono("9", P.coralInk, 62)} ${answered ? `<span style="color:${P.foundInk}">→ left moves to 3 ✓</span>` : t >= tQ ? "What next?" : ""}</div>`,
      960, 900, win(t, c("sum", 24), tEnd - 0.3, 0.3), { edge: answered ? P.found : P.coral });
    // end card
    text(end, `<div style="text-align:center;background:${P.raised};border:2px solid ${P.rule};border-radius:24px;padding:28px 60px;box-shadow:0 24px 60px rgba(0,0,0,.22)">
      <div style="font-family:Fraunces,Georgia,serif;font-size:100px;font-weight:600;color:${P.coral};line-height:1.05">Your turn.</div>
      <div style="font-size:52px;font-weight:600;color:${P.ink};margin-top:8px">Step through it yourself</div>
      <div style="display:inline-block;margin-top:18px;font-size:46px;font-weight:650;color:${P.ink};border:2px solid ${P.teal};border-radius:14px;padding:6px 22px">Stage track: <span style="color:${P.teal}">Converging</span></div></div>`);
    hud(end, 960, 470, ramp(t, tEnd, 0.6, E.out), { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, tEnd, 0.8, E.outBack)) });
    hud(brand, 1840, 1020, ramp(t, tEnd + 0.4, 0.5), { ax: -100, ay: -100 });
  }
  return { W, frame };
}
