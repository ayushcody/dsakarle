// s05 "Watch it run": the Stage's converging track (data/converging/trace.json, via code/examples.json steps), look by look.
// 1+15=16 -> left; 2+15=17 -> left; 4+15=19 -> PREDICT (trace frame 5, held 2.5 s) -> right; 4+10=14 -> left;
// 6+10=16 -> left; 8+10=18 found -> indexes 4, 5 -> [5, 6]. Tara walks with left, Arjun with right.
import { E, ramp, win, lerp, clamp, bump, camRig, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, stall, numRow, marker, X, CH, CZ, hudCard, counters, mono, giftCard, SIDE } from "./market.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, dark } = setup(ctx);
  const st = stall(W), row = numRow(W, D.nums, { name: "nums" });
  const L = marker(W, "left", P.teal), R = marker(W, "right", P.indigo);
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const sumC = hudCard(W), pred = hudCard(W), ans = hudCard(W), gc = giftCard(W), cnt = counters(W);
  const S = D.steps;                                       // 6 looks: {l, r, sum, move}
  // when each look is said, and when its move happens
  const tLook = ["k1", "k2", "k3", "k4", "k5", "k6"].map((k, i) => c(k, 3 + i * 4));
  const tMove = ["m1", "m2", "m3", "m4", "m5"].map((k, i) => c(k, 5 + i * 4));
  const tPause = c("pause", 14), tPauseEnd = c("pauseEnd", 16), tAns = c("answer", 19), tFound = c("tara", 40);
  // pointer positions over time (eased walks between indexes)
  const pos = (which) => {
    let v = which === "l" ? S[0].l : S[0].r;
    S.slice(0, 5).forEach((s, i) => { const to = i + 1 < S.length ? S[i + 1][which] : v; v = lerp(v, to, ramp(t_, tMove[i], 0.8, E.inOut)); });
    return v;
  };
  let t_ = 0;
  const gone = (i) => {                                    // when index i is ruled out (its move time)
    const k = S.findIndex((s) => (s.move === "left" && s.l === i) || (s.move === "right" && s.r === i));
    return k < 0 ? 1e9 : tMove[k];
  };
  const cam = camRig([
    { t: 0, pos: [0, 3.3, 13.0], look: [0, 1.4, 0] },
    { t: tLook[2] - 0.3, pos: [0.4, 3.0, 12.2], look: [0.4, 1.4, 0], d: 1.8 },
    { t: tAns + 0.4, pos: [1.0, 3.0, 11.6], look: [1.0, 1.3, 0], d: 2.2 },
    { t: tLook[5] - 0.3, pos: [1.6, 2.7, 10.2], look: [1.6, 1.3, 0], d: 1.8 },
    { t: c("indexes", 46) - 0.3, pos: [0.4, 3.2, 12.6], look: [0.4, 1.4, 0], d: 2.0 },
  ]);

  function frame(t) {
    t_ = t;
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.1, aperture: 0.0005, bloom: 0.3 });
    back.set(t, {}); st.set(t);
    const look = tLook.filter((x) => t >= x).length;          // looks made so far
    const cur = S[Math.max(0, look - 1)];
    const found = t >= tFound;
    const lx = pos("l"), rx = pos("r");
    row.set({
      each: (i) => {
        const g = ramp(t, gone(i), 0.6, E.inOut);
        const isPair = found && (i === D.answer[0] || i === D.answer[1]);
        const hot = look > 0 && !found && (i === cur.l || i === cur.r) && t < (tMove[look - 1] ?? 1e9);
        const pulse = 0.3 * (i === 0 ? bump(t, c("lOn", 3), 0.6) : i === 6 ? bump(t, c("rOn", 4), 0.6) : 0);
        return { y: pulse, z: -0.45 * g, tint: isPair ? P.found : hot ? P.coral : g > 0 ? (dark ? "#3A3633" : "#8F8984") : undefined, tintK: isPair ? 0.8 : hot ? 0.7 : 0.75 * g, edge: hot ? P.coral : undefined, color: isPair ? "#fff" : g > 0.5 ? P.ink3 : P.ink, lift: isPair ? 0.25 * ramp(t, tFound, 0.5, E.outBack) : 0, labelOp: lerp(1, 0.55, g) };
      },
      idxOp: 1, nameOp: 1,
    });
    const Xf = (v) => lerp(X(Math.floor(v)), X(Math.ceil(v)), v - Math.floor(v));
    L.set({ x: Xf(lx), y: CH + 1.12, fade: 1, t });
    R.set({ x: Xf(rx), y: CH + 1.12, fade: 1, t });
    const lw = tMove.some((m) => t > m && t < m + 0.8), hopF = (on) => (on ? Math.abs(Math.sin(t * 9)) * 0.08 : 0);
    tara.set({ x: Xf(lx) - SIDE, z: 1.35, scale: 1.45, fade: 1, refDist: 9, nameOp: 1, hop: hopF(lw) + 0.25 * bump(t, c("tara", 38), 0.6) + 0.18 * bump(t, tFound + 0.4, 0.5) });
    arjun.set({ x: Xf(rx) + SIDE, z: 1.35, scale: 1.45, face: -1, fade: 1, refDist: 9, nameOp: 1, hop: hopF(lw) + 0.18 * bump(t, tFound + 0.5, 0.5) });
    gc("$18", 1, { caption: "target", vsize: 76, y: 120, scale: found ? 1 + 0.06 * bump(t, tFound, 0.5) : 1 });
    cnt([["looks", String(look), found ? P.foundInk : P.ink]], win(t, tLook[0], 1e9, 0.3) * (1 - win(t, tPause - 0.2, tAns + 0.6, 0.3)), { y: 345, vsize: 76 });

    // the current sum and its verdict (bottom formula zone)
    if (look > 0) {
      const s = cur, v = s.sum, done = found || s.move === "found";
      const said = t >= (s.move === "found" ? tFound : (look === 3 ? c("nineteen", tLook[2] + 1.5) : tLook[look - 1] + 0.9));
      const verdict = !said ? "" : done ? `<span style="color:${P.foundInk}">= 18 ✓</span>` : v < 18 ? `<span style="color:${P.ink2}">&lt; 18, too small</span>` : `<span style="color:${P.error}">&gt; 18, too big</span>`;
      sumC.set(`<div style="font-size:72px;font-weight:700">${mono(D.nums[s.l], P.teal, 76)} ${mono("+", P.ink3, 70)} ${mono(D.nums[s.r], P.indigo, 76)} ${mono("=", P.ink3, 70)} ${said ? mono(String(v), done ? P.foundInk : P.coralInk, 76) : mono("?", P.ink3, 76)} <span style="font-size:52px;margin-left:14px">${verdict}</span></div>`,
        960, 900, win(t, tLook[0], c("indexes", 46) - 0.3, 0.3), { edge: done && said ? P.found : said && v > 18 ? P.error : P.rule });
    }
    // PREDICT (the trace's frame 5): held while the narrator is silent; then the answer turns green
    const answered = t >= tAns;
    const opts = D.predict.options.map((o) => {
      const right = o === D.predict.answer;
      const bg = answered && right ? P.found : P.sunken, col = answered && right ? "#fff" : P.ink, op = answered && !right ? 0.3 : 1;
      return `<span style="display:inline-block;margin:0 12px;padding:8px 26px;border-radius:14px;background:${bg};opacity:${op};font-size:52px;font-weight:700;color:${col}">${o}</span>`;
    }).join("");
    const hold = clamp((t - tPauseEnd) / Math.max(0.5, tAns - tPauseEnd));
    const ring = `<svg width="56" height="56" viewBox="0 0 56 56" style="vertical-align:middle;margin-right:14px"><circle cx="28" cy="28" r="22" stroke="${P.rule}" stroke-width="6" fill="none"/><circle cx="28" cy="28" r="22" stroke="${P.coral}" stroke-width="6" fill="none" stroke-dasharray="138.2" stroke-dashoffset="${(138.2 * (1 - hold)).toFixed(1)}" transform="rotate(-90 28 28)"/></svg>`;
    pred.set(`<div style="font-size:54px;font-weight:700;color:${P.ink}">${answered ? "" : ring}${answered ? "" : "Pause. "}Which pointer moves?</div><div style="margin-top:14px">${opts}</div>`,
      960, 210, win(t, tPause, c("m3", tAns + 4) + 0.4, 0.3), { edge: answered ? P.found : P.coral, pad: "18px 36px" });
    // the answer, counted from 1
    ans.set(`<div style="font-size:56px;font-weight:650;color:${P.ink}">indexes ${mono("4, 5", P.foundInk, 64)} <span style="color:${P.ink3}">→</span> answer ${mono(t >= c("one", 49) ? "[5, 6]" : "…", P.foundInk, 64)}</div><div style="font-size:44px;color:${P.ink2};opacity:${ramp(t, c("one", 49), 0.3).toFixed(3)}">counting from 1, like LeetCode</div>`,
      960, 900, win(t, c("indexes", 46), 1e9, 0.35), { edge: P.found });
  }
  return { W, frame };
}
