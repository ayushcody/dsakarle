// s05 "Read it back" (frames 34-39), the SIGNATURE: the corner says 3 (34). The camera glides from low at the bottom-right
// corner up the board's diagonal while the walk-back cells turn found-green (35-38: diagonal, left, diagonal, diagonal);
// on each match the two header letters flash green and a copy of the letter rises out of the cell and flies into the
// bottom line, building the LCS from the right: B, C B, B C B (the trace's vars.lcs). Arjun reads it (39). Cost card:
// 16 letter pairs (code/examples.json), one cell each; time and space from the lesson template.
import { camRig, tag, hud, text } from "./lib.js";
import { setup, rig, hudRun, fposAt, cueKeys, view, cellP, screenOf, cx, cy, ramp, win, lerp, clamp, E, mono, line1 } from "./table.js";
import { WIDE } from "./s02.js";
import { speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world, ta, ar } = setup(ctx);
  const r = rig(W, { ta, ar }), h = hudRun(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  // the matches of the walk-back: when vars.lcs grows from frame k-1 to k, the cell left behind (frame k-1's i, j) matched
  const FL = [];
  for (let k = 35; k < D.frames.length; k++) {
    const a = D.frames[k - 1], b = D.frames[k];
    if ((b.lcs ?? "").length > (a.lcs ?? "").length) FL.push({ k, cell: [a.vi, a.vj], ch: b.lcs[0] });
  }
  const N = D.frames.at(-1).lcs.length;
  const flyEl = FL.map((q) => tag(W, `<span style="display:inline-block;min-width:84px;text-align:center;background:#FFFFFF;border:4px solid ${P.found};border-radius:16px;font-family:'JetBrains Mono',monospace;font-weight:800;font-size:80px;color:${P.foundInk}">${q.ch}</span>`, { size: 80 }));
  const slotX = (s) => 960 + 120 + (s - (N - 1) / 2) * 112;
  const low = view(-1, -1, D.R - 1, D.C - 1, { fill: 0.6, up: 0, dx: 4.2, dy: -2.2 });
  const high = view(-1, -1, D.R - 1, D.C - 1, { fill: 0.6, up: 0, dx: -3.6, dy: 2.6 });
  const cam = camRig([
    { t: 0, ...WIDE },
    { t: 0.2, ...low, d: Math.max(2.4, c("f35", 3) - 0.1) },
    { t: c("f35", 3) + 0.2, ...high, d: Math.max(3, c("f38", 8) - c("f35", 3) + 0.6) },
    { t: c("f39", 10) - 0.8, ...WIDE, d: 2.6 },
  ]);
  const K = [[0, 33], [c("f34"), 34], ...cueKeys(c, 35, 39).slice(1)];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.5, dusk: 0.2 });
    const fp = fposAt(t, K, 0.5);
    const lit = (q) => ramp(t, c("f" + q.k) - 0.2, 0.5);
    r.set(t, fp, { refDist: 14,
      hdrHi: (kind, k) => (FL.some((q) => lit(q) > 0.5 && (kind === "row" ? q.cell[0] === k : q.cell[1] === k)) ? P.found : null),
      ta: { face: 1, nameOp: 1, fade: 1 - win(t, 0.1, c("f39") - 0.6, 0.4) }, ar: { face: -1, hop: speakHop(t, c("f39")), nameOp: 1 } });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, c("f34") - 0.3, c("f35") - 0.5, 0.3), cntOp: win(t, 0, c("cost") - 0.3, 0.3) });
    // the letters fly from their cell into the result line: top centre during the glide, bottom centre under the cost card
    const mv = ramp(t, c("cost") - 0.3, 0.6), SLOTY = lerp(163, 967, mv);
    FL.forEach((q, n) => {
      const u = E.inOut(ramp(t, c("f" + q.k) + 0.1, 1.0, E.linear));
      const a = screenOf(W, cellP(q.cell[0], q.cell[1], 0.3)), slot = N - 1 - n;
      const x = lerp(a[0], slotX(slot), u), y = lerp(a[1], SLOTY, u) - Math.sin(Math.PI * u) * 90;
      hud(flyEl[n], x, y, clamp(ramp(t, c("f" + q.k), 0.3) * 1), { ax: -50, ay: -50, scale: lerp(1.15, 1, u) });
    });
    text(res, line1(P, `<span style="display:inline-block;width:240px;text-align:left;color:${P.ink2}">one LCS</span><span style="display:inline-block;width:${N * 112}px"></span>`, { size: 50, edge: P.found, bw: 3 }));
    hud(res, 960, SLOTY, win(t, c("f35") - 0.4, 1e9, 0.35), { ax: -50, ay: -50 });
    text(cost, line1(P, `${mono(D.ex.pairs, P.ink)} letter pairs <span style="color:${P.ink3}">→</span> ${mono(D.ex.pairs, P.ink)} cells<span style="color:${P.ink3}">&nbsp;·&nbsp;</span>time ${mono(D.time, P.coralInk)}<span style="color:${P.ink3}">&nbsp;·&nbsp;</span>space ${mono(D.space, P.coralInk)}`, { size: 48 }));
    hud(cost, 960, 118, win(t, c("cost") - 0.1, 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
