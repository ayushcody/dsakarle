// s07 "Slow, smart, elegant" (code/examples.json):
//  slow    beams sweep both ways from every column: 12 × 13 = 156 looks (bruteSteps)
//  smart   leftMax 0 1 1 2 2 2 2 3 3 3 3 3 (teal shelf) and rightMax 3 3 3 3 3 3 3 3 2 2 2 1 (indigo shelf);
//          the lower shelf is the water line; O(n) time, O(n) space
//  elegant two walkers, move the lower side; the real 11-step run (twoPtr) adds 1, 1, 1, 2, 1 → 6; O(1) space
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, keyed, stepped, beam, shelf, walker, plate, bar } from "./lib.js";
import { skyline } from "./sky.js";
import { cinematic, backdrop, cloud, splashes, sunDisc, water2 } from "./cine.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur;
  const brow = eyebrow(W, info.index, info.title, "Trapping rain water");
  const sky = skyline(W, D.H), U = sky.U, N = D.n;
  const door = tag(W, "", { size: 40 });
  // slow
  const bL = beam(W, P.teal, { r: 0.05 }), bR = beam(W, P.indigo, { r: 0.05 });
  const looks = tag(W, "", { size: 40 });
  const curve = tag(W, "", { size: 40 });
  // smart
  const shL = shelf(W, N, { color: P.teal, z: 0.3, d: 0.6 }), shR = shelf(W, N, { color: P.indigo, z: -0.3, d: 0.6 });
  const strips = tag(W, "", { size: 40 });
  const cost = tag(W, "", { size: 40 });
  // elegant
  const wL = walker(W, P.teal, { name: "Tara" }), wR = walker(W, P.indigo, { name: "Arjun" });
  const bd = backdrop(W);
  const spl = splashes(W, 26, 41);
  const tara = walker(W, P.teal, { name: "Tara" });
  const ghost = bar(W, { w: 0.7, d: 0.9 });
  const ghostT = tag(W, "at least this tall", { font: "hand", size: 50, color: P.indigo });
  const rule = tag(W, "move the lower side", { font: "hand", size: 64, color: P.coralInk });
  const total = plate(W, "total water", { valueSize: 80 });

  const cam = camRig([
    { t: 0, pos: [0, 3.6, 12.2], look: [0, 1.1, 0] },
    { t: 1, pos: [0.8, 3.9, 12.4], look: [0.3, 1.1, 0], d: 14 },
    { t: (cue.smart ?? 20) - 0.4, pos: [-0.6, 3.8, 13.8], look: [0, 1.5, 0], d: 3 },
    { t: (cue.elegant ?? 50) - 0.3, pos: [0, 5.4, 14.5], look: [0, 1.4, 0], d: 3 },
    { t: (cue.run ?? 70) - 0.3, pos: [-1.2, 4.6, 13.2], look: [-0.6, 1.3, 0], d: 6 },
  ]);

  // two-pointer step times, keyed to the narration
  const run = cue.run ?? 70, i2 = cue.idx2 ?? run + 3, i9 = cue.idx9 ?? i2 + 3, val = cue.valley ?? i9 + 3;
  const ST = [lerp(run + 0.5, i2 - 0.4, 0), lerp(run + 0.5, i2 - 0.4, 0.5), i2 - 0.4, i2 + 0.2, (i2 + i9) / 2, i9 + 0.2, lerp(i9 + 1.4, val - 0.2, 0.3), lerp(i9 + 1.4, val - 0.2, 0.8), cue.add1 ?? val + 1, cue.add2 ?? val + 2, cue.add3 ?? val + 3];
  const LOG = D.twoPtr;

  function frame_(t) {
    const c = cam(t); W.look(c.pos, c.look, t);
    brow(t, DUR);
    W.mood({ storm: 0.12, aperture: 0.0008, bloom: 0.6 }); bd.set(t, { dark: 0.12, glow: 0.25 });
    // Tara's question between the slow and the smart way: she lifts her lantern
    const tq = win(t, (cue.tara ?? 1e9) - 0.3, (cue.smart ?? 1e9) + 0.6, 0.5);
    tara.set({ x: sky.X(0) - 1.3, z: 1.6, hop: 0.12 * Math.max(0, Math.sin((t - (cue.tara ?? 0)) * 5)) * tq, fade: tq, glow: 1, refDist: 12 });
    const phase = t < (cue.smart ?? 1e9) ? 1 : t < (cue.skip ?? 1e9) ? 2 : 3;
    const label = ["slow", "smart", "elegant"][phase - 1];
    text(door, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};font-size:44px;font-weight:700;margin-right:16px">${phase}</span><span style="font-family:Caveat,cursive;font-size:72px;color:${P.coralInk}">the ${label} way</span>`);
    const doorOp = phase === 1 ? win(t, cue.slow ?? 0.4, (cue.smart ?? 1e9) - 0.3, 0.3) : phase === 2 ? win(t, cue.smart, (cue.skip ?? 1e9) - 0.3, 0.3) : win(t, (cue.elegant ?? cue.skip) - 0.1, 1e9, 0.3);
    hud(door, 96, 118, doorOp);

    // ------------------------------------------------ slow: sweep every column
    const sa = (cue.lookAll ?? 1) , sb = (cue.looks ?? sa + 8) - 0.2;
    const ct = (i) => sa + (sb - sa) * Math.pow(i / N, 0.8);
    const cur = Math.min(N - 1, Math.floor(stepped(t, [[0, -1], ...[...Array(N)].map((_, i) => [ct(i), i])])));
    const slowOn = win(t, sa, (cue.smart ?? 1e9) - 0.3, 0.2);
    if (cur >= 0 && phase === 1) {
      const d = Math.max(0.15, (ct(Math.min(N, cur + 1)) - ct(cur)) * 0.85), k = ramp(t, ct(cur), d, E.out);
      bL.set({ x0: sky.X(cur), x1: lerp(sky.X(cur), sky.X(0) - 0.5, k), y: 0.6 + 0.15 * (cur % 3), z: 0.8, fade: slowOn });
      bR.set({ x0: sky.X(cur), x1: lerp(sky.X(cur), sky.X(N - 1) + 0.5, k), y: 0.6 + 0.15 * (cur % 3), z: 0.8, fade: slowOn });
    } else { bL.set({ x0: 0, x1: 0, fade: 0 }); bR.set({ x0: 0, x1: 0, fade: 0 }); }
    const nLooks = t >= (cue.looks ?? 1e9) ? D.bruteSteps : cur < 0 ? 0 : Math.min(D.bruteSteps, Math.round(13 * (cur + ramp(t, ct(cur), 0.4))));
    text(looks, `<div style="background:${P.raised};border:2px solid ${t >= (cue.looks ?? 1e9) ? P.error : P.rule};border-radius:14px;padding:12px 30px;text-align:center"><div style="font-size:24px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">looks</div><div style="font-family:'JetBrains Mono',monospace;font-size:72px;font-weight:700;color:${t >= (cue.looks ?? 1e9) ? P.error : P.ink}">${nLooks}</div></div>`);
    hud(looks, 1730, 250, win(t, sa - 0.2, (cue.smart ?? 1e9) - 0.3, 0.3), { ax: -50, ay: -50 });
    text(curve, `<svg width="300" height="190" viewBox="0 0 300 190"><path d="M20 170 H290 M20 170 V10" stroke="${P.ink3}" stroke-width="3" fill="none"/><path d="M20 170 Q170 165 280 20" stroke="${P.error}" stroke-width="6" fill="none" stroke-dasharray="400" stroke-dashoffset="${(400 * (1 - ramp(t, cue.squared ?? 1e9, 1))).toFixed(0)}"/><text x="210" y="70" font-family="JetBrains Mono" font-size="34" font-weight="700" fill="${P.error}">n²</text></svg>`);
    hud(curve, 1420, 250, win(t, cue.squared ?? 1e9, (cue.smart ?? 1e9) - 0.3, 0.3), { ax: -50, ay: -50 });

    // ------------------------------------------------ smart: two shelves, the lower one is the water line
    const smartOut = 1 - ramp(t, cue.skip ?? 1e9, 0.6);
    const la = cue.leftWalk ?? 1e9, ra = cue.rightWalk ?? 1e9;
    const minK = ramp(t, cue.smaller ?? 1e9, 0.6), fill = ramp(t, cue.subtracts ?? 1e9, 1.4, E.inOutSine);
    D.H.forEach((_, i) => {
      const kL = ramp(t, la + 0.3 + i * 0.22, 0.35, E.outBack), kR = ramp(t, ra + 0.3 + (N - 1 - i) * 0.22, 0.35, E.outBack);
      const lowL = D.leftMax[i] <= D.rightMax[i];
      shL.set(i, { x: sky.X(i), y: D.leftMax[i] * U + 0.05, w: 0.98, fade: kL * smartOut * (minK > 0 && !lowL ? lerp(1, 0.25, minK) : 1), op: 0.85, color: lowL && minK > 0.5 ? P.coral : P.teal });
      shR.set(i, { x: sky.X(i), y: D.rightMax[i] * U + 0.05, w: 0.98, fade: kR * smartOut * (minK > 0 && lowL ? lerp(1, 0.25, minK) : 1), op: 0.85, color: !lowL && minK > 0.5 ? P.coral : P.indigo });
    });
    const row = (name, col, arr, k0) => `<div style="display:flex;align-items:center;gap:4px;margin-top:6px"><span style="width:200px;font-family:'JetBrains Mono',monospace;font-size:34px;font-weight:700;color:${col}">${name}</span>${arr.map((v, i) => `<span style="display:inline-block;width:54px;text-align:center;font-family:'JetBrains Mono',monospace;font-size:38px;font-weight:700;color:${P.ink};opacity:${ramp(t, k0(i), 0.3).toFixed(2)}">${v}</span>`).join("")}</div>`;
    text(strips, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:14px;padding:10px 24px">${row("maxLeft", P.teal, D.leftMax, (i) => la + 0.3 + i * 0.22)}${row("maxRight", P.indigo, D.rightMax, (i) => ra + 0.3 + (N - 1 - i) * 0.22)}${row("water", P.waterInk, D.water, () => cue.subtracts ?? 1e9)}</div>`);
    hud(strips, 960, 885, win(t, la, cue.skip ?? 1e9, 0.4), { ax: -50, ay: 0 });
    text(cost, `<div style="display:flex;gap:18px">${[["O(n)", "time", cue.timeT], [`O(n)`, "space · two arrays", cue.spaceT]].map(([a, b, k]) => `<div style="opacity:${ramp(t, k ?? 1e9, 0.4).toFixed(2)};background:${P.raised};border:2px solid ${P.rule};border-radius:14px;padding:10px 24px"><span style="font-family:'JetBrains Mono',monospace;font-size:52px;font-weight:700;color:${P.coralInk}">${a}</span> <span style="font-size:32px;color:${P.ink2}">${b}</span></div>`).join("")}</div>`);
    hud(cost, 1824, 170, win(t, cue.timeT ?? 1e9, cue.skip ?? 1e9, 0.4), { ax: -100, ay: 0 });

    // ------------------------------------------------ elegant: two walkers, the real run
    const stepAt = (k) => ST[k];
    const lSteps = LOG.map((s, k) => [s, k]).filter(([s]) => s.side === "L"), rSteps = LOG.map((s, k) => [s, k]).filter(([s]) => s.side === "R");
    const meet = cue.meet ?? 1e9;
    const posL = keyed(t, [[0, 0], ...lSteps.map(([s, k]) => [stepAt(k) - 0.35, s.i]), [meet - 0.3, 7]], 0.32);
    const posR = keyed(t, [[0, N - 1], ...rSteps.map(([s, k]) => [stepAt(k) - 0.35, s.i]), [meet - 0.3, 7]], 0.32);
    const yAt = (p) => { const a = Math.floor(p), b = Math.min(N - 1, a + 1), f = p - a; return lerp(D.H[a] * U, D.H[b] * U, f) + Math.sin(Math.PI * f) * 0.45; };
    const valL = stepped(t, [[0, "–"], ...lSteps.map(([s, k]) => [stepAt(k), s.lm])]), valR = stepped(t, [[0, "–"], ...rSteps.map(([s, k]) => [stepAt(k), s.rm])]);
    const wk = ramp(t, cue.ends ?? 1e9, 0.6);
    const off = ramp(t, meet - 0.3, 0.4) * 0.6;
    wL.set({ x: sky.X(0) + posL * 1.0 - off, y: yAt(posL), z: 0.2, fade: wk, value: valL, glow: 1, refDist: 13 });
    wR.set({ x: sky.X(0) + posR * 1.0 + off, y: yAt(posR), z: 0.2, face: -1, fade: wk, value: valR, glow: 1, refDist: 13 });
    pin(W, rule, [0, 3.5, 0], win(t, cue.always ?? 1e9, cue.run ?? 1e9, 0.4), { refDist: 13 });
    // ghost wall: the other side already has something at least as tall
    const gk = win(t, cue.safe ?? 1e9, cue.run ?? 1e9, 0.5);
    ghost.set({ x: sky.X(N - 1) + 1.2, h: 3 * U * ramp(t, cue.safe ?? 1e9, 0.8, E.outBack), fade: gk * 0.45, color: P.indigo });
    pin(W, ghostT, [sky.X(N - 1) + 1.0, 3 * U + 0.6, 0], gk, { refDist: 13, ax: -80 });

    // water: smart fills all at once; elegant pours each settled column at its step
    let wv;
    if (phase < 3 || t < (cue.run ?? 1e9)) wv = D.water.map((w) => w * fill * smartOut);
    else { wv = D.water.map(() => 0); LOG.forEach((s, k) => { wv[s.i] += s.add * ramp(t, stepAt(k), 0.6, E.inOutSine); }); }
    sky.set(t, { rise: 1, water: wv, idxOp: phase === 3 ? 0.8 : 0.6 , wave: 1.4 });
    // a splash in the column that was just settled
    let lastK = -1; ST.forEach((tt, k) => { if (t >= tt) lastK = k; });
    if (phase === 3 && lastK >= 0 && LOG[lastK].add > 0) { const ci = LOG[lastK].i; spl.set(t, { fade: win(t, ST[lastK], ST[lastK] + 1.2, 0.2), x0: sky.X(ci) - 0.4, x1: sky.X(ci) + 0.4, z0: -0.4, z1: 0.4, surf: (x) => sky.surf(x, wv) }); } else spl.set(t, { fade: 0 });
    const sum = wv.reduce((a, b) => a + b, 0), six = t >= (cue.six ?? 1e9);
    total.set({ x: 4.6, y: 3.7, z: -1.5, value: six ? 6 : Math.floor(sum + 1e-6), valueColor: six ? P.foundInk : P.waterInk, accent: six ? P.found : undefined, fade: win(t, cue.run ?? 1e9, 1e9, 0.4), refDist: 14 });
    if (phase === 3) {
      const tt = cue.timeE ?? 1e9, ss = cue.spaceE ?? 1e9;
      text(looks, `<div style="display:flex;gap:18px">${[["O(n)", "time", tt], ["O(1)", "space", ss]].map(([a, b, k]) => `<div style="opacity:${ramp(t, k, 0.4).toFixed(2)};background:${P.raised};border:2px solid ${b === "space" ? P.found : P.rule};border-radius:14px;padding:10px 24px"><span style="font-family:'JetBrains Mono',monospace;font-size:52px;font-weight:700;color:${b === "space" ? P.foundInk : P.coralInk}">${a}</span> <span style="font-size:32px;color:${P.ink2}">${b}</span></div>`).join("")}</div>`);
      hud(looks, 1824, 170, win(t, tt, 1e9, 0.4), { ax: -100, ay: 0 });
    }
  }
  return { W, frame: frame_ };
}
