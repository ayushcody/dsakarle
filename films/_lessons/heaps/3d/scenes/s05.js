// s05 "Watch it run: push": the Stage's push track, all 25 frames (data/push/trace.json via data.js push.frames) on
// 5 3 8 6 2 4, with the tree on the board and the array on the shelf updating together. A new card drops into the next
// free cell (coral); the parent it is compared with is ringed indigo; a swap trades the two cards in both views at once;
// a settled card flashes found green. Predict pause on frame 4 (3 under 5: swap). Done: [2, 3, 4, 6, 5, 8].
import { E, ramp, win, lerp, clamp, camRig, pin, pill, text, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, room, corkboard, shelf, heapView, pcard, counters, docked, cardHtml, cap } from "./clinic.js";
import D from "./data.js";

const F = D.push.frames;

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 23 });
  const rm = room(W), cork = corkboard(W), sh = shelf(W, { w: 8.6 });
  const H = heapView(W, 6);
  const T = mkTara(W, { lantern: false }), A = mkArjun(W, { lantern: false });
  const cnt = counters(W), q = docked(W), why = docked(W);
  const pre = D.push.values.map(() => pcard(W, { w: 1.0, h: 1.0, d: 0.22, size: 80 }));

  const FT = [0.2, c("five", 6), c("root5", 7), c("three", 8), c("under", 14),
    c("swaps", 22), c("climbs", 23), c("eight", 25), c("par3", 26), c("stays8", 27), c("six", 28), c("six", 28) + 0.7, c("same", 29),
    c("two", 34), c("under5", 35), c("swap1", 36), c("par3b", 37), c("swap2", 38), c("root2", 39),
    c("four", 41), c("four", 41) + 0.9, c("past8", 43), c("stops", 44) - 0.5, c("stops", 44), c("array", 46)];
  const fAt = (t) => { let f = 0; FT.forEach((ft, i) => { if (t >= ft) f = i; }); return f; };

  const cam = camRig([
    { t: 0, pos: [0, 3.5, 14.2], look: [0, 3.25, 0] },
    { t: 0.1, pos: [0, 3.4, 13.6], look: [0, 3.25, 0], d: 6 },
    { t: c("under", 14) - 0.4, pos: [-0.8, 3.3, 12.2], look: [-0.8, 3.0, 0], d: 1.8 },
    { t: c("eight", 25) - 0.3, pos: [0, 3.4, 13.6], look: [0, 3.25, 0], d: 1.8 },
    { t: c("ooh", 31) - 0.2, pos: [-0.3, 3.5, 12.8], look: [-0.3, 3.3, 0], d: 1.6 },
    { t: c("four", 41) - 0.2, pos: [0, 3.4, 13.6], look: [0, 3.25, 0], d: 1.8 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.4, aperture: 0.0004, bloom: 0.4 }); bd.set(t, { cloudFade: 0.6 });
    rm.set({ z: -3, glow: 0.3 });
    cork.set({}); sh.set({ z: 0.7, y: 0.25 });
    const f = fAt(t), fr = F[f], pf = f > 0 ? F[f - 1] : fr, since = t - FT[f];
    const n = fr.cells.length;
    // swap: the two cards trade places; append: the new card drops in
    let from = {}, p = 1;
    if (fr.at === "swap") { const a = pf.vars.i, b = fr.vars.i; from = { [a]: b, [b]: a }; p = since / 0.6; }
    const lift = {};
    if (fr.at === "append") lift[n - 1] = 1.6 * (1 - E.out(clamp(since / 0.55)));
    const ashow = {}; if (fr.at === "append") ashow[n - 1] = ramp(t, FT[f] + 0.15, 0.4);
    const ROLE = { focus: P.coral, compare: P.indigo, found: P.found, changed: P.amber };
    const tint = {}; Object.entries(fr.marks).forEach(([i, r]) => (tint[i] = ROLE[r] ?? null));
    if (fr.at === "done") fr.cells.forEach((_, i) => (tint[i] = i === 0 ? P.found : null));
    const cmp = fr.at === "compare";
    const cordTint = {};
    if (cmp) cordTint[fr.vars.i] = P.coral;
    if (fr.at === "swap") cordTint[Math.max(pf.vars.i, fr.vars.i)] = P.coral;
    H.set({ cells: fr.cells, from, p, lift, ashow, tint, cordTint, refDist: 12, show: fr.cells.map(() => ramp(t, 0.05, 0.4)),
      rings: cmp ? [{ i: fr.vars.parent, color: P.indigo }, { i: fr.vars.parent, color: P.indigo, view: "arr" }] : [] });
    // the opening: the six values to push wait in a row on the board, until the first push
    D.push.values.forEach((v, k) => {
      const inK = clamp(ramp(t, c("list", 2) + k * 0.2, 0.45, E.outBack)), out = ramp(t, c("five", 6) - 0.3, 0.4);
      pre[k].set({ x: (k - 2.5) * 1.2 - 0.8, y: 3.5 + 0.06 * Math.sin(t * 1.6 + k), z: 0.3, fade: inK * (1 - out), tint: k === 0 && t > c("five", 6) - 0.8 ? P.coral : null, tintK: 0.55, text: v, refDist: 12 });
    });
    // the values still to push, queued on the right
    const left = D.push.values.slice(F.slice(0, f + 1).filter((x) => x.at === "append").length);
    const pushed = D.push.values.length - left.length; // ticks the moment a value lands in the row
    const rows = [["values pushed", `${pushed} of 6`, fr.at === "done" ? P.foundInk : P.ink]];
    if (left.length && fr.at !== "done") rows.push(["still to push", left.join(" "), P.ink2]);
    cnt(rows, ramp(t, 0.3, 0.4), { y: 200, vsize: 64, minW: 300, edge: fr.at === "done" ? P.found : P.rule });
    // what the step says, docked bottom
    const v = fr.vars.value, pv = fr.vars.parent !== null && fr.vars.parent !== undefined ? fr.cells[fr.vars.parent] : null;
    let line = "";
    if (fr.at === "append") line = `push ${v}: next free slot, index ${fr.vars.i}`;
    else if (cmp) line = `${v} <span style="color:${P.ink3}">vs parent</span> ${pv}`;
    else if (fr.at === "swap") line = `${v} &lt; ${pf.cells[fr.vars.i]}: <span style="color:${P.coralInk}">swap</span>`;
    else if (fr.at === "settle") line = fr.vars.i === 0 ? `${v} is the root: stop` : `${v} stays: parent not bigger`;
    else if (fr.at === "done") line = `heap = [${fr.cells.join(", ")}]`;
    const pk = win(t, c("pause", 17) - 0.1, c("swaps", 22) + 1.6, 0.3), ans = ramp(t, c("swaps", 22), 0.4);
    why(cardHtml(P, `<div style="font-family:'JetBrains Mono',monospace;font-size:52px;font-weight:650;color:${fr.at === "done" ? P.foundInk : P.ink}">${line}</div>`, { edge: fr.at === "done" ? P.found : P.rule, pad: "10px 32px" }), 960, 96, line && pk < 0.05 ? ramp(t, 0.3, 0.3) : 0);
    const opt = (s, good) => `<div style="font-size:46px;font-weight:600;margin-top:6px;color:${ans > 0.5 ? (good ? P.foundInk : P.ink3) : P.ink}">${ans > 0.5 && good ? "answer: " : ""}${s}</div>`;
    q(cardHtml(P, `<div style="font-size:56px;font-weight:700;color:${P.coralInk}">Pause. Swap, or stop?</div>${opt("swap and keep climbing", true)}${opt("stop: it stays here", false)}`, { edge: P.coral, bw: 3 }), 70, 250, pk, { ax: 0 });
    // the cast: Tara at the left, Arjun at the right; Tara hops on her line
    const hop = 0.14 * Math.max(0, Math.sin((t - c("ooh", 1e9)) * 7)) * win(t, c("ooh", 1e9) - 0.3, c("ooh", 1e9) + 1.2, 0.2);
    T.set({ x: -5.2, z: 1.3, face: 1, scale: 1.5, fade: 1, nameOp: 0, refDist: 10, hop });
    A.set({ x: 5.2, z: 1.3, face: -1, scale: 1.5, fade: 1, nameOp: 0, refDist: 10 });
  }
  return { W, frame };
}
