// s07 "Two Sum": the library's bookmark sale. The Stage's two-sum preset (data/two-sum/trace.json, 17 frames):
// nums 8 3 2 4 6, target 9. Arjun walks i; "need = 9 − nums[i]" docks at the top; the seen map (number:index)
// fills the bucket case; at i = 4, need 3 is found in bucket 3 from index 1 → [1, 4].
// Then the cost card: 1,000 prices → 499,500 pairs vs 1,000 lookups (code/examples.json).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, text, stepped, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { shelfField, bucketCase, numRow, statCard } from "./library.js";
import TR from "./traces.js";
import D from "./data.js";

const F = TR["two-sum"].frames;
const fmt = (n) => n.toLocaleString("en-US");

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 26, fogFar: 120 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Hash maps");
  const field = shelfField(W, { seed: 17, rows: 14, z0: -10, c0: 50 });
  const bd = backdrop(W, { village: false, clouds: 5 });
  const nums = F[0].scene.parts[0].scene.cells;
  const row = numRow(W, nums, { gap: 1.4 });
  const RX = -7.6, RZ = 1.4;
  const bc = bucketCase(W, { tileW: 1.45, width: 5.4, tileSize: 50 });
  const BX = 0.6;
  const tara = mkTara(W), arjun = mkArjun(W);
  const need = tag(W, "", { size: 40 }), ans = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const title = tag(W, "", { size: 40 });

  const q = c("q", 1), tw = c("twosum", q + 5);
  const FT = [0, c("f1", 12), c("f2", 13.5), c("f3", 14.5), c("f4", 16), c("f5", 17), c("f6", 18), c("f7", 19.5), 0, 0, c("f10", 21.5), 0, c("f12", 23.5), c("f13", 30), c("f14", 32), c("f15", 35), c("f16", 38)];
  FT[8] = FT[7] + 0.7; FT[9] = FT[7] + 1.4; FT[11] = FT[10] + 0.7;
  FT[0] = tw;
  const appear = {};
  F.forEach((f, i) => f.scene.parts[1].scene.buckets.forEach((ch, b) => ch.forEach((_, k) => { const id = `${b}:${k}`; if (!(id in appear)) appear[id] = FT[i]; })));
  const costT = c("thousand", 1e9);

  const cam = camRig([
    { t: 0, pos: [RX + 1.0, 1.9, 8.8], look: [RX + 1.6, 0.8, RZ] },
    { t: tw - 0.4, pos: [-2.6, 3.4, 19.6], look: [-2.6, 2.3, 0.3], d: 2.4 },
    { t: FT[13] - 0.3, pos: [-2.6, 3.3, 18.6], look: [-2.5, 2.3, 0.3], d: 2.0 },
    { t: costT - 0.4, pos: [-2.6, 2.6, 20.5], look: [-2.6, 3.4, 0.3], d: 2.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, aperture: 0.0006, bloom: 0.45 });
    bd.set(t, { cloudFade: 0.75 }); field.set({ dim: 0.35 });
    const fi = t < tw ? 0 : stepped(t, FT.map((x, i) => [x, i]));
    const f = F[fi], arr = f.scene.parts[0].scene, map = f.scene.parts[1].scene, v = f.vars;
    const roles = nums.map((_, i) => (arr.marks ?? []).find((m) => m.index === i)?.role ?? null);
    row.set(t, { x0: RX, z: RZ, roles, rise: nums.map((_, i) => ramp(t, 0.3 + i * 0.12, 0.6, E.outBack)), refDist: 11 });
    bc.set(t, { x: BX, z: 0, view: map, appear, roleK: ramp(t, FT[fi], 0.3), fade: ramp(t, tw - 0.6, 0.8), refDist: 13, tileRef: 12, from: [row.X(v.i ?? 0, RX), 1.2, RZ] });
    // Arjun walks i; Tara asks, then watches from the left
    const ai = v.i ?? 0, ax = row.X(ai, RX);
    const ax2 = keyedX(t);
    arjun.set({ x: ax2, z: RZ - 1.0, scale: 1.7, face: 1, fade: ramp(t, tw - 0.8, 0.6), refDist: 9, nameOp: 0, hop: Math.abs(Math.sin(t * 8)) * 0.06 * (Math.abs(ax2 - ax) > 0.05 ? 1 : 0) });
    tara.set({ x: RX - 1.9, z: RZ + 1.2, scale: 1.7, face: 1, fade: 1, refDist: 9, nameOp: win(t, 0.2, tw, 0.3), hop: 0.08 * Math.max(0, Math.sin((t - q) * 6)) * win(t, q, q + 1.6, 0.2) });
    // the question card, then "need"
    text(title, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:18px;padding:12px 34px;font-size:52px;font-weight:650;color:${P.ink}">two prices that add up to <span style="font-family:'JetBrains Mono',monospace;color:${P.coral}">9</span></div>`);
    hud(title, 620, 120, win(t, q + 0.5, FT[1] - 0.2, 0.3), { ax: -50, ay: 0 });
    if (v.need !== null && v.i !== null) text(need, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:18px;padding:12px 34px;font-family:'JetBrains Mono',monospace;font-size:56px;font-weight:600;color:${P.ink}"><span style="color:${P.ink3}">need =</span> 9 − ${nums[v.i]} = <span style="color:${P.coral}">${v.need}</span>${fi === 2 || fi === 5 || fi === 8 || fi === 11 ? `<span style="color:${P.ink3}">  ·  </span><span style="color:${P.error}">not seen</span>` : fi === 14 ? `<span style="color:${P.ink3}">  ·  </span><span style="color:${P.foundInk}">seen at index 1</span>` : ""}</div>`);
    hud(need, 620, 120, win(t, FT[1], FT[15] - 0.1, 0.3), { ax: -50, ay: 0 });
    const a = v.answer;
    text(ans, statCard(P, "answer", a ? `[${a[0]}, ${a[1]}]` : "", { color: P.foundInk, edge: P.found, size: 80 }));
    hud(ans, 620, 120, win(t, FT[15], costT - 0.2, 0.3), { ax: -50, ay: 0, scale: lerp(0.9, 1, ramp(t, FT[15], 0.5, E.outBack)) });
    text(cost, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:18px;padding:16px 34px;text-align:center"><div style="font-size:32px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">${fmt(D.nBig)} prices</div>
      <div style="font-size:50px;font-weight:600;color:${P.error};margin-top:6px">every pair: <span style="font-family:'JetBrains Mono',monospace;font-weight:700">${fmt(D.pairsBig)}</span></div>
      <div style="font-size:50px;font-weight:600;color:${P.foundInk};opacity:${ramp(t, c("map", costT + 3), 0.4).toFixed(2)}">the map: <span style="font-family:'JetBrains Mono',monospace;font-weight:700">${fmt(D.looksBig)}</span> lookups</div></div>`);
    hud(cost, 620, 110, win(t, costT, 1e9, 0.3), { ax: -50, ay: 0 });
  }
  // Arjun's x eases from index to index as i changes
  const iKeys = [[0, 0]]; F.forEach((f, i) => { if (f.vars.i !== null && i > 0) iKeys.push([FT[i] - 0.5, f.vars.i]); });
  function keyedX(t) {
    let x = row.X(0, RX);
    for (let k = 1; k < iKeys.length; k++) { const p = ramp(t, iKeys[k][0], 0.6, E.inOut); if (p <= 0) break; x = lerp(x, row.X(iKeys[k][1], RX), p); }
    return x;
  }
  return { W, frame: frame_ };
}
