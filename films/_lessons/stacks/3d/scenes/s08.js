// s08 "The other tracks": one shot each (data/monotonic and data/largest-rectangle traces, checked in code/examples.py).
//  Daily Temperatures 73 74 75 71 69 72 76 73: just before day 6 the waiting pile holds day 2 (75) and day 5 (72);
//  76 arrives and pops 72 (waited 1 day) and 75 (waited 4 days).
//  Largest Rectangle 2 1 5 6 2 3: bars wait in rising height; the shorter bar (2) pops them; best area 10 (bars 2-3, height 5).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, bar, THREE } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { canteen } from "./world.js";
import { paperTile } from "./stackpic.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Stacks");
  const bd = backdrop(W, { z: -9 });
  const cant = canteen(W);
  const Z = 4.6, AX = -5.2, BX = 6.2;
  const TP = D.temps, HS = D.heights;
  const tb = TP.map(() => bar(W, { w: 0.62, d: 0.62 })), tl = TP.map((v) => tag(W, String(v), { font: "mono", size: 48, weight: 700, color: P.ink }));
  const ans = TP.map((_, i) => pill(W, "", { size: 44, color: i === 6 ? P.coralInk : P.foundInk, style: `border:2px solid ${i === 6 ? P.coral : P.found}` }));
  const pile = D.waiting76.map((d) => paperTile(W, String(TP[d]), { w: 1.3, h: 0.5, d: 0.7, size: 60 }));
  const pileL = pill(W, "waiting", { font: "hand", size: 50, weight: 500, color: P.ink2 });
  const hb = HS.map(() => bar(W, { w: 0.72, d: 0.72 })), hl = HS.map((v) => tag(W, String(v), { font: "mono", size: 48, weight: 700, color: P.ink }));
  const rectMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.found), transparent: true, depthWrite: false, roughness: 0.5, emissive: new THREE.Color(P.found), emissiveIntensity: 0.2 });
  const rect = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), rectMat); W.scene.add(rect);
  const area = tag(W, "", { size: 40 });
  const title = tag(W, "", { size: 40 });

  const T = { two: c("two", 1), temps: c("temps", 3), hot: c("hot", 8), pops: c("pops", 10), rect: c("rect", 14), rising: c("rising", 16), shorter: c("shorter", 19), ten: c("ten", 21), own: c("own", 24) };
  const tx = (i) => AX + (i - 3.5) * 0.8, hx = (i) => BX + (i - 2.5) * 0.9, TH = (v) => (v - 64) * 0.25, HH = (v) => v * 0.5;
  const cam = camRig([
    { t: 0, pos: [0.5, 4.6, 20.5], look: [0.5, 1.4, Z] },
    { t: T.temps - 0.6, pos: [AX + 0.9, 3.7, 16.2], look: [AX + 0.9, 2.4, Z], d: 2 },
    { t: T.rect - 0.6, pos: [BX + 0.8, 3.3, 14.6], look: [BX + 0.8, 1.8, Z], d: 4.76 },
    { t: T.own - 0.3, pos: [0.5, 4.8, 21.5], look: [0.5, 1.5, Z], d: 2.4 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.6, aperture: 0.0016, bloom: 0.42 });
    bd.set(t, { dark: 0.08, glow: 0.15 });
    cant.set(t, { glow: 0.35, laptop: 0 });

    // A: daily temperatures
    const p1 = T.pops, p2 = T.pops + 1.1;   // 72 pops, then 75
    TP.forEach((v, i) => {
      const k = ramp(t, 0.3 + i * 0.08, 0.6, E.outBack), hot = i === 6 && t >= T.hot;
      const done = (i === 5 && t >= p1) || (i === 2 && t >= p2);
      tb[i].set({ x: tx(i), z: Z, h: Math.max(0.05, TH(v) * k), color: hot ? P.coral : done ? P.found : (i < 6 ? P.stoneTop : P.stone), edge: P.stoneEdge, fade: i === 7 && t < T.hot ? 0.35 : 1 });
      pin(W, tl[i], [tx(i), TH(v) * k + 0.35, Z], k, { refDist: 11 });
      text(ans[i], i === 5 ? "waited 1 day" : i === 2 ? "waited 4 days" : "76 arrives");
      pin(W, ans[i], [tx(i), TH(v) + 0.95, Z], (i === 5 ? ramp(t, p1 + 0.3, 0.3) : i === 2 ? ramp(t, p2 + 0.3, 0.3) : i === 6 ? win(t, T.hot, p1 + 0.2, 0.3) : 0) * (1 - ramp(t, T.rect - 0.5, 0.4)), { refDist: 11 });
    });
    const PX = AX + 4.1;
    D.waiting76.forEach((d, j) => {
      const pk = ramp(t, j === 1 ? p1 : p2, 0.7, E.in);
      pile[j].set({ x: PX + pk * 0.6, y: j * 0.56 + pk * 1.4, z: Z, fade: ramp(t, T.temps, 0.4) * (1 - pk), tint: P.found, tintK: pk > 0 ? 0.4 : 0, edge: (j === 1 && t < p1) || (j === 0 && t >= p1) ? P.coral : P.edge, refDist: 11 });
    });
    pin(W, pileL, [PX, 1.55, Z], win(t, T.temps + 0.3, T.hot, 0.3), { refDist: 11 });

    // B: largest rectangle
    const kB = (i) => ramp(t, T.rect - 0.6 + i * 0.1, 0.6, E.outBack);
    HS.forEach((v, i) => {
      const rising = i >= 1 && i <= 3 && t >= T.rising && t < T.shorter, short = i === 4 && t >= T.shorter && t < T.ten;
      hb[i].set({ x: hx(i), z: Z, h: Math.max(0.05, HH(v) * kB(i)), color: short ? P.coral : P.stoneTop, edge: rising ? P.teal : P.stoneEdge });
      pin(W, hl[i], [hx(i), HH(v) * kB(i) + 0.35, Z], kB(i), { refDist: 11 });
    });
    const rk = ramp(t, T.ten - 0.2, 0.6, E.outBack), [a, b] = D.bestSpan;
    rect.visible = rk > 0.01; rect.scale.set((b - a + 1) * 0.9, HH(D.bestH) * rk, 0.9); rect.position.set((hx(a) + hx(b)) / 2, (HH(D.bestH) * rk) / 2, Z); rectMat.opacity = 0.45 * rk;
    text(area, `<div style="text-align:center;background:${P.raised};border:3px solid ${P.found};border-radius:16px;padding:8px 30px"><div style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">best area</div><div style="font-family:'JetBrains Mono',monospace;font-size:88px;font-weight:700;color:${P.foundInk}">${D.best}</div></div>`);
    pin(W, area, [hx(5) + 0.7, HH(5), Z], ramp(t, T.ten, 0.4), { refDist: 11, ax: 0 });

    // which track (top centre)
    const which = t < T.rect - 0.4 ? "Daily Temperatures" : "Largest Rectangle";
    text(title, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:18px;padding:12px 36px;box-shadow:0 18px 50px rgba(0,0,0,.16)"><span style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3};margin-right:20px">track</span><span style="font-size:56px;font-weight:700;color:${P.ink}">${which}</span></div>`);
    hud(title, 960, 120, Math.max(win(t, T.temps - 0.2, T.rect - 0.5, 0.3), win(t, T.rect - 0.3, 1e9, 0.3)), { ax: -50, ay: 0 });
  }
  return { W, frame: frame_ };
}
