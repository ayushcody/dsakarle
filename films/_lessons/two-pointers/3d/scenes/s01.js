// s01 "The gift card": morning market. Tara with an $18 gift card at the toy stall; seven gifts whose heights climb with
// their prices ($1 ... $15, the site's hook, data/converging/trace.json preset). Every pair drawn as an arc: 21 pairs,
// then 4,950 for a hundred gifts (code/examples.json). The question is left open; the title lands.
import { E, THREE, ramp, win, lerp, clamp, camRig, tag, hud, line, card, tara as mkTara } from "./lib.js";
import { setup, stall, gifts, X, CH, CZ, giftH, counters, giftCard, hudCard, mono } from "./market.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR } = setup(ctx);
  const st = stall(W), gf = gifts(W, D.nums);
  const tara = mkTara(W, { lantern: false });
  const gc = giftCard(W), cnt = counters(W), ask = hudCard(W);
  const handCard = card(W, {});
  const title = tag(W, `<div style="text-align:center"><div style="font-size:30px;font-weight:650;letter-spacing:0.14em;text-transform:uppercase;color:${P.ink3}">today's lesson</div><div style="font-family:Fraunces,Georgia,serif;font-size:112px;font-weight:600;letter-spacing:-0.02em;color:${P.ink};text-shadow:0 2px 24px ${ctx.theme === "dark" ? "rgba(0,0,0,.6)" : "rgba(255,255,255,.75)"}">Two Pointers</div></div>`, { size: 40 });
  // every pair as an arc over the shelf
  const arcs = D.pairs.map(([i, j]) => {
    const a = [X(i), CH + giftH(D.nums[i]) + 0.12, CZ], b = [X(j), CH + giftH(D.nums[j]) + 0.12, CZ];
    const hgt = 0.5 + (j - i) * 0.32, mid = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + hgt, CZ - 0.1];
    return line(W, [a, [lerp(a[0], mid[0], 0.5), lerp(a[1], mid[1], 0.8), CZ - 0.05], mid, [lerp(b[0], mid[0], 0.5), lerp(b[1], mid[1], 0.8), CZ - 0.05], b], { r: 0.022, color: P.coral, seg: 60 });
  });
  const TX = X(0) - 1.2, TZ = 1.5;
  const cam = camRig([
    { t: 0, pos: [-3.2, 3.4, 15.5], look: [-1.2, 1.5, 0] },
    { t: 0.2, pos: [-0.9, 3.0, 12.6], look: [-0.4, 1.5, 0], d: c("gifts", 5) },
    { t: c("tara", 18) - 0.6, pos: [TX + 1.6, 1.9, 6.6], look: [TX + 0.6, 1.0, 0.8], d: 2.01 },
    { t: c("pairs", 24) - 0.8, pos: [0, 4.6, 14.2], look: [0, 1.9, 0], d: 2.2 },
    { t: c("faster", 34) - 0.4, pos: [0, 3.6, 13.2], look: [0, 1.8, 0], d: 3.5 },
  ]);
  const L0 = c("list", 9), L1 = c("listEnd", 13);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.35 * (1 - ramp(t, 8, 6)) + 0.1, aperture: t > c("tara", 18) - 0.6 && t < c("pairs", 24) - 0.6 ? 0.0016 : 0.0005, bloom: 0.36 });
    back.set(t, {});
    st.set(t);
    gf.set(t, {
      each: (i) => {
        const hop = Math.sin(Math.PI * clamp((t - c("gifts", 5) - 0.12 * i) / 0.5));
        return { lift: 0.35 * hop, tagOp: ramp(t, lerp(L0, L1, i / 6), 0.35, E.outBack) };
      },
    });
    // Tara walks up to the stall, card in hand
    const wk = ramp(t, 0, 2.2, E.out);
    tara.set({ x: lerp(TX - 2.4, TX, wk), z: TZ, scale: 1.3, hop: Math.abs(Math.sin(t * 7)) * 0.07 * (1 - wk), fade: 1, refDist: 9, nameOp: 1 });
    const lift = win(t, c("card", 2), 1e9, 0.4) * (0.12 * Math.sin(t * 2.2));
    handCard.set({ x: lerp(TX - 2.4, TX, wk) + 0.42, y: 0.75 + lift + 0.2 * ramp(t, c("card", 2), 0.5, E.outBack), z: TZ + 0.18, w: 0.36, h: 0.24, d: 0.03, rz: -0.25, color: new THREE.Color(P.coral), edge: P.amber, fade: ramp(t, 0.2, 0.4) });
    gc("$18", win(t, c("card", 2), 1e9, 0.35), { scale: 1 + 0.08 * Math.sin(Math.PI * clamp((t - c("card", 2)) / 0.45)) });

    // the open question
    ask.set(`<div style="font-size:54px;font-weight:700;color:${P.ink}">Which two cost exactly ${mono("$18", P.coralInk, 60)}?</div>`, 960, 170,
      win(t, c("exactly", 15), c("pairs", 24) - 0.4, 0.35), { edge: P.coral });

    // every pair, then a hundred gifts
    const draw = (k) => ramp(t, c("pairs", 24) + k * 0.09, 0.5, E.out);
    const arcFade = win(t, c("pairs", 24), c("faster", 34) - 0.3, 0.4);
    arcs.forEach((a, k) => a.draw(draw(k), arcFade * 0.85));
    const shown = Math.min(21, Math.floor(clamp((t - c("pairs", 24)) / (21 * 0.09)) * 21 + 1e-6));
    const hundred = t >= c("hundred", 29);
    cnt(hundred ? [["pairs, 7 gifts", "21", P.ink2], ["100 gifts", "4,950", P.error]] : [["pairs to try", String(shown), P.coralInk]],
      win(t, c("pairs", 24), c("faster", 34) - 0.3, 0.35), { y: 330, vsize: hundred ? 80 : 84 });
    hud(title, 960, 150, win(t, c("faster", 34), DUR - 0.3, 0.6), { ax: -50, ay: 0, scale: lerp(0.95, 1, ramp(t, c("faster", 34), 2, E.out)) });
  }
  return { W, frame };
}
