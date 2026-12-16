// s05 "Read index 3": the Stage's access track (data/access/trace.json), frame by frame.
// init: base 1000, 4 bytes per box, want index 3 -> check: 0 <= 3 <= 4 -> PREDICT (1003 / 1012 / 1016, held 2.5 s)
// -> address: 1000 + 3 x 4 = 1012 -> read: the box holds 4. Then the phone puzzle is answered.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, pointer, tara as mkTara } from "./lib.js";
import { cinematic } from "./cine.js";
import { corridor, arrayRow, tape, card2, mono, cap, LW } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 16, fogFar: 70 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Arrays");
  const cor = corridor(W, { n: 60 });
  const RZ = 5.4, row = arrayRow(W, { cx: 2 * LW, z: RZ, name: "nums" });
  const N = D.nums.length, I = D.i;
  const ptr = pointer(W, "i = 3", P.coral, { flat: true, size: 44 });
  const tm = tape(W);
  const tara = mkTara(W);
  const status = card2(W), predict = card2(W), formula = card2(W), readout = card2(W, { size: 40 }), phone = card2(W, { size: 40 });
  const bytes = pill(W, "4 bytes", { color: P.ink2, size: 44 });
  const bx = (i) => row.X(i, N);

  const tAns = c("ans", 30);
  const cam = camRig([
    { t: 0, pos: [2.0, 3.0, 12.4], look: [2.0, 0.45, RZ] },
    { t: c("bytes", 6) - 0.3, pos: [0.9, 2.6, 11.0], look: [0.9, 1.0, RZ], d: 1.8 },
    { t: c("check", 9) - 0.3, pos: [2.2, 3.0, 12.2], look: [2.1, 0.35, RZ], d: 2.0 },
    { t: tAns + 1.2, pos: [2.0, 3.0, 12.6], look: [2.0, 0.5, RZ], d: 2.0 },
    { t: c("holds", 36) - 0.3, pos: [3.0, 2.7, 11.6], look: [2.8, 0.5, RZ], d: 1.6 },
    { t: c("phone", 42) - 0.3, pos: [2.0, 3.1, 12.8], look: [2.0, 0.45, RZ], d: 2.4 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.12, aperture: 0.0018, bloom: 0.3 });
    cor.set(t, { camX: 2, clock: 10, heroes: [] });
    const answered = t >= tAns, read = t >= c("holds", 36);
    const lift = (i) => (i === I ? 0.35 * ramp(t, c("holds", 36), 0.6, E.outBack) : 0);
    row.set(t, {
      n: N, refDist: 8, idxOp: 1, nameOp: 1,
      vals: D.nums.map((v, i) => ({ v, x: i, lift: lift(i), tint: i === I && read ? P.found : undefined, tintK: 0.5, color: i === I && read ? P.foundInk : undefined })),
      addrs: D.addrs, addrOp: 1, addrOf: (i) => (i === 0 ? ramp(t, c("start", 3), 0.4) : i === I ? ramp(t, tAns, 0.4) : 0),
      addrHot: answered ? I : undefined,
      hot: t >= c("read", 1) ? I : undefined,
    });
    ptr.set({ x: bx(I), z: RZ + 1.75, fade: ramp(t, c("read", 1), 0.5, E.outBack) * (1 - win(t, c("skip", 32), c("phone", 42) - 0.3, 0.3)), refDist: 8 });
    pin(W, bytes, [bx(1), 1.62, RZ], win(t, c("bytes", 6), c("check", 9) - 0.2, 0.3), { refDist: 8 });
    // Tara stands at the start of the row with her slip
    tara.set({ x: bx(0) - 1.6, z: RZ + 0.6, fade: 1, glow: 0.3, scale: 1.25, refDist: 8, nameOp: win(t, 0.3, 4, 0.3) });

    // the check (top status)
    const ok = t >= c("yes", 12);
    status.set(`<div style="font-size:48px;font-weight:650;color:${P.ink}">Is ${mono("3", P.coralInk, 56)} between ${mono("0", P.ink, 56)} and ${mono("4", P.ink, 56)}? ${ok ? `<span style="color:${P.foundInk}">✓ yes</span>` : ""}</div>`,
      960, 175, win(t, c("check", 9), c("pause", 15) - 0.3, 0.3), { edge: ok ? P.found : P.rule });

    // PREDICT: held while the narrator is silent; then the answer turns green
    const opts = D.predict.options;
    const optHtml = opts.map((o) => {
      const right = o === D.predict.answer, on = answered;
      const bg = on && right ? P.found : P.sunken, col = on && right ? "#fff" : P.ink, op = on && !right ? 0.3 : 1;
      return `<span style="display:inline-block;margin:0 12px;padding:8px 26px;border-radius:14px;background:${bg};opacity:${op}">${mono(o, col, 64)}</span>`;
    }).join("");
    const hold = clamp((t - (c("pauseEnd", 22))) / Math.max(0.5, tAns - c("pauseEnd", 22)));
    const ring = `<svg width="56" height="56" viewBox="0 0 56 56" style="vertical-align:middle;margin-right:14px"><circle cx="28" cy="28" r="22" stroke="${P.rule}" stroke-width="6" fill="none"/><circle cx="28" cy="28" r="22" stroke="${P.coral}" stroke-width="6" fill="none" stroke-dasharray="138.2" stroke-dashoffset="${(138.2 * (1 - hold)).toFixed(1)}" transform="rotate(-90 28 28)"/></svg>`;
    predict.set(`<div style="font-size:52px;font-weight:700;color:${P.ink}">${answered ? "" : ring}${answered ? "" : "Pause. "}Where does index ${mono("3", P.coralInk, 60)} live?</div><div style="margin-top:14px">${optHtml}</div>`,
      960, 200, win(t, c("pause", 15), c("skip", 32) - 0.2, 0.3), { edge: answered ? P.found : P.coral, pad: "18px 36px" });

    // the address, built in front of the viewer: 1000 + 3 x 4 = 1012, with the tape measuring three boxes
    const sk = ramp(t, c("skip", 32), 1.0, E.inOutSine);
    tm.set({ x0: bx(0) - 0.5, x1: lerp(bx(0) - 0.5, bx(I) - 0.5, sk), z: RZ + 0.62, fade: win(t, c("skip", 32), c("phone", 42) - 0.3, 0.3), tick0: bx(0) - 0.5 });
    const eq = t >= c("equals", 34);
    formula.set(`<div style="font-size:72px">${mono("1000", P.ink, 72)} ${mono("+", P.ink3, 72)} ${mono("3", P.coralInk, 72)} ${mono("×", P.ink3, 72)} ${mono("4", P.ink, 72)} ${eq ? mono("= " + D.address, P.foundInk, 72) : ""}</div>`,
      960, 880, win(t, c("skip", 32), c("phone", 42) - 0.3, 0.4), { edge: eq ? P.found : P.amber });
    readout.set(`${cap("value read", P.ink3)}${mono(String(D.value), P.foundInk, 96)}<div style="font-size:40px;color:${P.ink2}">one jump</div>`,
      1830, 300, win(t, c("holds", 36) + 0.3, c("phone", 42) - 0.3, 0.3), { ax: -100, ay: 0, edge: P.found });
    // the phone puzzle, answered
    phone.set(`${cap("the phone puzzle", P.ink3)}<div style="font-size:48px;font-weight:650;color:${P.ink};margin-top:6px">song ${mono("7,342", P.coralInk, 56)}</div><div style="font-size:44px;color:${P.ink2}">= start + 7,342 × size</div><div style="font-size:44px;font-weight:700;color:${P.foundInk}">one jump</div>`,
      110, 1000, win(t, c("phone", 42), 1e9, 0.4), { ax: 0, ay: -100, edge: P.found, style: "border-radius:32px" });
  }
  return { W, frame: frame_ };
}
