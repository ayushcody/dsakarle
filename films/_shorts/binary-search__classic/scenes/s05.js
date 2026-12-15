// s05 "Three looks" (frames 7-9), the SIGNATURE: lo and hi both on 5; mid lands on 5 (7); 23 = 23 (8); the tile rises
// found-green and the board flips to FOUND (9). Then the camera glides down to eye level, square on to the row: the
// three looks replay as three coral hops arcing over the tiles (the trace's mids 4 -> 6 -> 5), each landing with its
// look number, the dropped halves grey on either side. Cost from the lesson template; on Arjun's line the one-by-one
// count (the found index + 1) beside the 3 looks. (The canopy roof hides a top-down view, so the glide goes to eye
// level straight in front of the row, pulled back, where the arcs read tall against the hills.)
import { camRig, line, pill, pin } from "./lib.js";
import { setup, rig, fposAt, F, RZ, ruleCard, counter, line1, mono, talk, win, ramp, clamp, lerp, tag, hud, text, E } from "./bs.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const X = r.X;
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const K = [[0, 6], [c("f7"), 7], [c("f8"), 8], [c("f9"), 9]];
  const tHalf = c("halves", 10), tCost = c("time", 12), tArj = c("arjun", 14);
  // the three hops: from lo's end to the first middle, then middle to middle (the trace's mids)
  const TOP = 1.25, pts = [X(0) - 0.9, ...D.mids.map((m) => X(m))];
  const hops = D.mids.map((_, j) => {
    const a = pts[j], b = pts[j + 1], hgt = 0.9 + 0.25 * Math.abs(b - a);
    return line(W, [0, 0.25, 0.5, 0.75, 1].map((u) => [lerp(a, b, u), TOP + 0.1 + Math.sin(Math.PI * u) * hgt, RZ]), { color: P.coral, r: 0.06 });
  });
  const nums = D.mids.map((_, j) => pill(W, `<span style="font-family:'JetBrains Mono',monospace">${j + 1}</span>`, { size: 48, weight: 700, color: "#fff", style: `background:${P.coral};border:3px solid ${P.coral}` }));
  const cx = X(D.found);
  const cam = camRig([
    { t: 0, pos: [0.9, 5.6, 14.4], look: [0.8, 0.3, 2.6] },
    { t: 0.2, pos: [1.4, 5.4, 13.6], look: [1.2, 0.3, 2.6], d: c("f9", 5) },
    { t: c("f9", 5) + 0.5, pos: [cx - 0.6, 2.1, RZ + 11.8], look: [cx - 0.6, 1.55, RZ], d: Math.max(3.6, tHalf - c("f9", 5) + 0.3), e: E.inOut },
    { t: tArj - 0.4, pos: [cx - 0.2, 2.5, RZ + 12.6], look: [cx - 0.2, 1.45, RZ], d: 3.2 },
  ]);
  const hopT = (j) => tHalf + 0.15 + j * 0.75;
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const done = t >= c("f9") + 1.6; // the board flips once the camera is low enough to see all of it
    world(t, 0.55 + 0.1 * ramp(t, c("f9"), 2), done ? { top: "FOUND", big: String(D.target), bigColor: "#86E3A0" } : { top: `FIND ${D.target}`, big: "" });
    const fp = fposAt(t, K, 0.7);
    r.set(t, fp, { nameOp: 0, winOp: 1 - ramp(t, c("f9"), 0.5), ptrOp: 1 - ramp(t, tHalf - 0.6, 0.5), taraAt: { fade: 1 - ramp(t, c("f9") + 0.6, 0.8) }, arjunAt: { y: talk(t, tArj) } });
    const k = Math.min(9, Math.round(fp)), f = F[k];
    // the hops, drawn on one after another, each landing with its look number
    hops.forEach((h, j) => h.draw(ramp(t, hopT(j), 0.6, E.inOut), win(t, hopT(j), 1e9, 0.2)));
    nums.forEach((el, j) => pin(W, el, [pts[j + 1], TOP + 0.35, RZ], ramp(t, hopT(j) + 0.5, 0.3), { refDist: 12, minPx: 44 }));
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 110, win(t, 0, tCost - 0.4, 0.3), { ax: -50 });
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 56 }));
    hud(cost, 960, 110, win(t, tCost - 0.1, 1e9, 0.35), { ax: -50 });
    const arj = t >= tArj - 0.1;
    text(cnt, counter(P, arj ? [["halving", String(D.looks), P.foundInk], ["one by one", String(D.scan), P.ink]] : [["target", String(D.target), P.coralInk], [D.gaugeLabel.toLowerCase(), String(f.gauge)]], { edge: arj ? P.found : P.rule }));
    hud(cnt, 1860, 150, 1, { ax: -100, scale: 1 + 0.06 * Math.sin(Math.PI * clamp((t - tArj) / 0.4)) });
    text(res, line1(P, `found at index ${mono(String(D.result), P.foundInk)} <span style="color:${P.ink3}">·</span> ${mono(String(D.looks), P.foundInk)} looks`, { size: 64, weight: 700, edge: P.found, bw: 3 }));
    hud(res, 960, 950, win(t, c("f9") + 0.1, 1e9, 0.35), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
