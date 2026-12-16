// s07 "Stretches that sum to k" (Stage track subarray-sum-k, data/subarray-sum-k/trace.json, code/examples.json k):
// nums 2, -3, 4, 1, -2, 3 and k = 3. Tara walks behind the row with her lantern showing the running sum
// 2, -1, 3, 4, 2, 5; the "seen" card collects running sums (starting with 0). At index 2, need = 3 - 3 = 0 is in the
// map: the stretch 0..2 glows green. Then 2..4, 1..5 and 5..5: four stretches in one pass, negatives and all.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, tara, frame as winFrame } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { road, paperTile, cardHTML, mono } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Prefix sum");
  const bd = backdrop(W, { z: -9 });
  const rd = road(W);
  const K = D.k, N = K.nums.length, PITCH = 1.2, X = -1.6, sx = (i) => X + (i - (N - 1) / 2) * PITCH, SZ = 0.9;
  const tiles = K.nums.map((v) => paperTile(W, String(v), { w: 1.04, h: 0.55, d: 0.9, size: 72 }));
  const idx = [...Array(N)].map((_, i) => tag(W, String(i), { font: "mono", size: 44, weight: 600, color: P.ink3 }));
  const ta = tara(W);
  const runP = pill(W, "", { font: "mono", size: 72, weight: 700, color: P.ink, style: `border:3px solid ${P.amber};padding:2px 22px` });
  const frm = winFrame(W, { color: P.found });
  const kC = tag(W, "", { size: 40 }), seenC = tag(W, "", { size: 40 }), countC = tag(W, "", { size: 40 }), ownP = tag(W, "", { size: 40 });
  const T = { turns: c("turns", 1), nums: c("nums", 4), exactly: c("exactly", 9), walk: c("walk", 11.5), seen: c("seen", 13.5), rule: c("rule", 15.5),
    idx2: c("idx2", 23), zero: c("zero", 26), start: c("start", 28.5), keep: c("keep", 31), four: c("four", 33), own: c("own", 37) };
  // Tara's steps: index 0, 1, 2 by "At index two"; 3, 4, 5 during "Keep walking ... four stretches"
  const stepAt = [T.idx2 - 1.6, T.idx2 - 0.8, T.idx2, T.keep + 0.1, T.keep + 0.9, T.keep + 1.7];
  // each found stretch: [a, b, time]
  const found = [[...K.stretches[0], T.zero + 0.3], [...K.stretches[1], stepAt[4] + 0.3], [...K.stretches[2], stepAt[5] + 0.3], [...K.stretches[3], stepAt[5] + 1.0]];
  const cam = camRig([
    { t: 0, pos: [X + 1.0, 3.8, 12.2], look: [X + 1.0, 0.9, 0.6] },
    { t: 0.1, pos: [X + 1.0, 3.9, 11.6], look: [X + 1.0, 0.9, 0.6], d: Math.max(2, T.idx2) },
    { t: T.keep - 0.3, pos: [X + 1.6, 4.0, 11.6], look: [X + 1.6, 0.9, 0.6], d: 2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.35, aperture: 0.0012, bloom: 0.42 });
    bd.set(t, { dark: 0, glow: 0 });
    rd.set({});
    const at = stepAt.filter((s) => t >= s).length - 1;            // index Tara has reached (-1 = not started)
    const cur = found.filter((f) => t >= f[2]);
    const last = cur[cur.length - 1];
    tiles.forEach((s, i) => {
      const up = ramp(t, T.nums - 0.2 + i * 0.3, 0.45, E.outBack);
      const inF = last && i >= last[0] && i <= last[1] && t < last[2] + 2.6;
      s.set({ x: sx(i), z: SZ, fade: Math.min(1, up * 2), scale: lerp(0.6, 1, clamp(up)), tint: inF ? P.found : P.amber, tintK: inF ? 0.35 : i === at ? 0.3 : 0, edge: inF ? P.found : i === at ? P.amber : P.edge, refDist: 10 });
      pin(W, idx[i], [sx(i), 0.02, SZ + 0.75], up, { refDist: 10 });
    });
    frm.set({ x0: last ? sx(last[0]) - 0.6 : 0, x1: last ? sx(last[1]) + 0.6 : 0.1, z: SZ, h: 0.9, d: 1.1, fade: last ? win(t, last[2], last[2] + 2.6, 0.25) * (last === found[3] || t < (found[found.indexOf(last) + 1]?.[2] ?? 1e9) ? 1 : 0) : 0 });
    // Tara with her lantern (the running sum), walking behind the row
    const tx = at < 0 ? sx(0) - 0.9 : sx(at);
    const prevX = at <= 0 ? sx(0) - 0.9 : sx(at - 1), mv = at < 0 ? 0 : ramp(t, stepAt[at] - 0.35, 0.35, E.inOut);
    const x = at < 0 ? tx : lerp(prevX, tx, mv);
    ta.set({ x, z: -0.4, scale: 1.5, glow: 0.7, refDist: 9, nameOp: 0, fade: ramp(t, T.walk - 0.4, 0.5) });
    const run = at >= 0 ? K.runs[at] : 0;
    text(runP, `<span style="font-size:40px;font-family:Inter;letter-spacing:.08em;color:${P.ink3}">RUNNING </span>${run}`);
    pin(W, runP, [x + 0.5, 2.25, -0.4], win(t, T.walk, 1e9, 0.3), { refDist: 14 });
    // top: k, then the rule need = running - k
    const need = at >= 0 ? run - K.k : null;
    text(kC, cardHTML(W, t < T.rule ? `stretches that sum to ${mono("k = " + K.k, 60, P.coralInk)}` : `need = running − 3${need !== null && t >= T.idx2 - 1.6 ? ` = ${mono(need, 60, P.coralInk)}` : ""}`, { size: 50, edge: P.coral }));
    hud(kC, 960, 130, win(t, T.exactly, T.own, 0.3), { ax: -50, ay: 0 });
    // right: the running sums seen so far (the map), the matching one lights green
    const seenVals = [0, ...K.runs.slice(0, Math.max(0, at))];
    const hit = (v) => need !== null && v === need && cur.length && t < (last?.[2] ?? 0) + 2.6;
    text(seenC, cardHTML(W, `<div style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">seen</div><div style="font-family:'JetBrains Mono',monospace;font-size:58px;font-weight:700;line-height:1.25">${seenVals.map((v) => `<span style="color:${hit(v) ? P.foundInk : P.ink};${hit(v) ? `border-bottom:5px solid ${P.found}` : ""}">${v}</span>`).join(`<span style="color:${P.ink3}">, </span>`)}</div>`, { pad: "8px 28px" }));
    hud(seenC, 1610, 470, win(t, T.seen, 1e9, 0.3), { ax: -50, ay: -50 });
    text(countC, cardHTML(W, `<div style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">stretches</div>${mono(cur.length, 88, P.foundInk)}`, { edge: P.found, pad: "8px 40px" }));
    hud(countC, 1610, 760, cur.length ? win(t, found[0][2], 1e9, 0.3) : 0, { ax: -50, ay: -50, scale: 1 + 0.06 * Math.sin(Math.PI * clamp((t - (last?.[2] ?? 0)) / 0.4)) });
    text(ownP, cardHTML(W, `Stage track: <b>Subarrays that sum to k</b>`, { size: 46, edge: P.coral }));
    hud(ownP, 760, 930, win(t, T.own, 1e9, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame: frame_ };
}
