// s08 "The other moves" (the Stage's other presets, data/<track>/trace.json via code/examples.json):
//   delete 30 from 10 20 30 40 → 20's arrow bypasses to 40 → 10 20 40
//   reverse 1 2 3 4 → every arrow turns around → 4 3 2 1
//   merge 1 3 5 and 2 4 6 → 1 2 3 4 5 6
import { tag, hud, pin, text, camRig, E, ramp, win, lerp, clamp } from "./lib.js";
import { node, arrow, nullStop, fair, line1, mono, NY, NH } from "./fair.js";
import { setup } from "./film.js";
import D from "./data.js";

const SPC = 2.9;
export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const O = D.others, DX = 0, RX = 30, MX = 60;
  const fr = fair(W, { z: -8, cx: 30, width: 45, tents: 9, spread: 10 });
  // delete
  const dV = O.delete.preset.values, dN = dV.map(() => node(W)), dA = dV.map(() => arrow(W)), dNul = nullStop(W);
  const dX = (i) => DX + (i - 1.5) * SPC - 0.8;
  // reverse
  const rV = O.reverse.preset.values, rN = rV.map(() => node(W)), rA = rV.map(() => arrow(W)), rNul = nullStop(W), rNul0 = nullStop(W);
  const rX = (i) => RX + (i - 1.5) * SPC;
  // merge
  const mA = O.merge.preset.a, mB = O.merge.preset.b, mR = O.merge.result;
  const mN = mR.map(() => node(W)), mL = mR.map(() => arrow(W));
  const mX = (k) => MX + (k - 2.5) * 2.7;
  const title = tag(W, "", { size: 40 }), res = tag(W, "", { size: 40 }), gone = tag(W, "removed", { font: "hand", size: 56, color: P.error });

  const cam = camRig([
    { t: 0, pos: [DX - 1.2, 5.2, 15.5], look: [DX + 0.35, 0.9, 0] },
    { t: 0.2, pos: [DX + 0.35, 4.6, 14.2], look: [DX + 0.35, 0.9, 0], d: 3 },
    { cut: true, t: c("rev", 8) - 0.5, pos: [RX, 4.4, 13.5], look: [RX, 0.9, 0]},
    { cut: true, t: c("merge", 15) - 0.5, pos: [MX, 6.0, 15.5], look: [MX, 0.8, 0]},
    { t: c("track", 22) - 0.3, pos: [MX, 6.4, 16.5], look: [MX, 0.8, 0], d: 2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ aperture: 0.0005, bloom: 0.42, sun: W.theme === "dark" ? 0 : 0.3 }); fr.set(t, {});
    const phase = t < c("rev", 1e9) - 0.4 ? 0 : t < c("merge", 1e9) - 0.4 ? 1 : 2;
    // ---- delete: 20's arrow lifts over 30 and lands on 40; 30 drops away
    const by = ramp(t, c("past", 1e9), 1.0, E.inOut), out = ramp(t, c("forty", 1e9), 0.8, E.in);
    dNul.set({ x: dX(4) - 0.6 });
    dV.forEach((v, i) => dN[i].set({ x: dX(i), y: i === 2 ? -1.2 * out : 0, value: v, fade: i === 2 ? 1 - out : 1, tint: i === 2 ? P.error : P.raised, tintK: i === 2 ? 0.35 * ramp(t, c("past", 1e9) - 0.3, 0.3) : 0, edge: i === 2 && t > c("past", 1e9) ? P.error : undefined }));
    dV.forEach((_, i) => {
      if (i === 1) { const b = dN[2].in().map((v, k) => lerp(v, dN[3].in()[k], by)); dA[i].set({ a: dN[1].out(), b, bend: 0.2 + Math.sin(Math.PI * by) * 1.2 + (by >= 1 ? 0.9 : 0), color: by > 0 ? P.coral : P.ink2 }); }
      else dA[i].set({ a: dN[i].out(), b: i === 3 ? dNul.in() : dN[i + 1].in(), bend: 0.2, fade: i === 2 ? 1 - out : 1 });
    });
    pin(W, gone, [dX(2), NY + NH + 0.6, 0.4], win(t, c("forty", 1e9), c("rev", 1e9) - 0.5, 0.3), { refDist: 12 });
    // ---- reverse: each arrow turns around in turn; 1's next becomes null, 4 is the new head
    const fl = rV.map((_, i) => ramp(t, c("turn", 1e9) + 0.45 * i, 0.6, E.inOut));
    rNul.set({ x: rX(4) - 0.6, fade: 1 - fl[3] }); rNul0.set({ x: rX(-1) + 0.6, fade: fl[0] });
    rV.forEach((v, i) => rN[i].set({ x: rX(i), value: v, tint: P.coral, tintK: 0.3 * win(t, c("turn", 1e9) + 0.45 * i, c("turn", 1e9) + 0.45 * i + 0.6, 0.15) }));
    rV.forEach((_, i) => {
      const f = fl[i];
      // forward arrow (i → i+1 or null) fades out as the reversed one (i → i-1 or null) draws on below
      const fwdB = i === 3 ? rNul.in() : rN[i + 1].in();
      rA[i].set({ a: f < 0.5 ? rN[i].out() : [rN[i].in()[0] + 0.02, rN[i].in()[1], 0], b: f < 0.5 ? fwdB : i === 0 ? [rNul0.in()[0] + 1.0, rN[0].in()[1], 0] : [rN[i - 1].out()[0], rN[i - 1].out()[1], 0], bend: f < 0.5 ? 0.2 : -0.35, k: f < 0.5 ? 1 - f * 2 : (f - 0.5) * 2, color: f > 0 && f < 1 ? P.coral : P.ink2 });
    });
    // ---- merge: row a (teal) and row b (indigo) zip into one row in sorted order
    const zk = mR.map((_, k) => ramp(t, c("zip", 1e9) + 0.6 + 0.35 * k, 0.6, E.inOut));
    mR.forEach((v, k) => {
      const inA = mA.indexOf(v) >= 0, j = inA ? mA.indexOf(v) : mB.indexOf(v);
      const x0 = MX + (j - 1) * 2.6 + (inA ? -0.6 : 0.6), z0 = inA ? -1.4 : 1.6;
      mN[k].set({ x: lerp(x0, mX(k), zk[k]), z: lerp(z0, 0, zk[k]), value: v, edge: inA ? P.teal : P.indigo, tint: inA ? P.teal : P.indigo, tintK: 0.12 });
    });
    mR.forEach((v, k) => {
      if (k === mR.length - 1) { mL[k].set({ a: [0, 0, 0], b: [1, 0, 0], fade: 0 }); return; }
      // before: links inside each list; after: the merged order
      const merged = Math.min(zk[k], zk[k + 1]);
      const inA = mA.indexOf(v) >= 0, arr = inA ? mA : mB, j = arr.indexOf(v), nxt = arr[j + 1];
      const src = merged > 0.5 ? mN[k + 1] : nxt !== undefined ? mN[mR.indexOf(nxt)] : null;
      mL[k].set({ a: mN[k].out(), b: src ? src.in() : mN[k].out(), bend: 0.15, fade: src ? (merged > 0.5 ? 1 : 1 - 2 * merged) : 0, color: merged > 0.5 ? P.found : P.ink2 });
    });
    // title (the Stage track names) and the result
    text(title, line1(P, ["Delete", "Reverse", "Merge two sorted lists"][phase], { size: 52 }));
    hud(title, 960, 150, win(t, 0.2, 1e9, 0.3), { ax: -50 });
    const r = phase === 0 ? (t >= c("forty", 1e9) ? O.delete.result : null) : phase === 1 ? (t >= c("becomes", 1e9) ? O.reverse.result : null) : t >= c("into", 1e9) ? O.merge.result : null;
    if (r) text(res, line1(P, mono(r.join(" → ")), { size: 56, edge: P.found }));
    hud(res, 960, 880, r ? 1 : 0, { ax: -50, ay: -50 });
  }
  return { W, frame };
}
