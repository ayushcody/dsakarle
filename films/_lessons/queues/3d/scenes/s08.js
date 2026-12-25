// s08 "Three easy mistakes" (beat 8; template.notes, conceptQuiz):
// 1  full vs empty: trace frame 3 (empty) and frame 10 (full) side by side as two belts, both front 1 / back 0;
//    a red "?" until the size counters settle it: 0 and 6.
// 2  forgetting the wrap: back on slot 5 steps to a slot 6 that isn't there (red ghost), then % 6 sends it to 0.
// 3  list.pop(0) shifts everyone (the printer again); collections.deque's popleft() doesn't.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, bar } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { belt, fair, flag, cardCss, cap, mono, K } from "./fair.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Queues");
  const bd = backdrop(W, { z: -12 });
  const fr = fair(W, { stalls: [[-12, -7], [12, -8]] });
  const E3 = D.frames[3], F10 = D.frames[10];
  const BL = belt(W, { cx: -4.3, cz: -0.6, gap: 1.25, pad: 1.12, plate: 0.98 }), BR = belt(W, { cx: 4.3, cz: -0.6, gap: 1.25, pad: 1.12, plate: 0.98 });
  const R = belt(W, { cx: -0.6, cz: 0 });
  const ghost = bar(W, { w: 1.32, d: 1.32 });
  const g6 = tag(W, "6", { font: "mono", size: 46, weight: 600, color: P.error });
  const bk = flag(W, "back", P.indigo);
  const sizeL = tag(W, "", { size: 48 }), sizeR = tag(W, "", { size: 48 });
  const pillS = `background:${P.raised};border:3px solid ${P.ink3};border-radius:14px;padding:2px 20px`;
  const nameL = tag(W, "empty", { size: 48, weight: 700, color: P.ink, style: pillS }), nameR = tag(W, "full", { size: 48, weight: 700, color: P.ink, style: pillS });
  const qm = tag(W, "?", { size: 140, weight: 800, color: P.error });
  const head = tag(W, "", { size: 48 }), verdict = tag(W, "", { size: 48 });

  const t2 = c("second", 16), t3 = c("third", 26);
  const cam = camRig([
    { t: 0, pos: [0, 6.8, 15.0], look: [0, 0.5, 0.4] },
    { t: 0.4, pos: [0, 6.4, 14.4], look: [0, 0.5, 0.4], d: Math.max(2, t2 - 1) },
    { t: t2 - 0.4, pos: [0.8, 4.8, 12.6], look: [0.6, 0.9, 0], d: 1.8 },
    { t: t3 - 0.4, pos: [-0.6, 5.0, 13.2], look: [-0.6, 0.8, 0], d: 1.8 },
  ]);
  const neutral = theme === "dark" ? "#2A2825" : "#E3DED4";

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.7, aperture: 0.0008, bloom: 0.5 }); bd.set(t, { glow: 0.35 }); fr.set(t, { glow: 0.45 });
    // 1: full or empty?
    const in1 = win(t, 0.2, t2 - 0.3, 0.4);
    const settle = ramp(t, c("size", 10), 0.5);
    BL.set(t, { curl: 0, fade: in1, cells: E3.cells, front: E3.front, back: E3.back, frontOp: 1, backOp: 1, refDist: 13, flagH: 1.6, railOp: 0 });
    BR.set(t, { curl: 0, fade: in1, cells: F10.cells, front: F10.front, back: F10.back, frontOp: 1, backOp: 1, refDist: 13, flagH: 1.6, railOp: 0 });
    const lc = { x: -4.3, z: -0.6 }, rc = { x: 4.3, z: -0.6 };
    pin(W, nameL, [lc.x, 0.1, lc.z + 2.0], in1 * ramp(t, c("empty", 4), 0.4), { refDist: 12 });
    pin(W, nameR, [rc.x, 0.1, rc.z + 2.0], in1 * ramp(t, c("full", 5), 0.4), { refDist: 12 });
    pin(W, qm, [0, 1.2, -0.6], in1 * win(t, c("cant", 7), c("size", 10), 0.3), { refDist: 12, scale: 1 + 0.06 * Math.sin(t * 6) });
    const sz = (v, col) => `<div style="${cardCss(P, col, "text-align:center")}">${mono(`size ${v}`, 72, col)}</div>`;
    text(sizeL, sz(E3.size, P.foundInk)); text(sizeR, sz(F10.size, P.foundInk));
    pin(W, sizeL, [lc.x, 0.1, lc.z + 3.1], in1 * settle, { refDist: 13, minPx: 0 });
    pin(W, sizeR, [rc.x, 0.1, rc.z + 3.1], in1 * settle, { refDist: 13, minPx: 0 });

    // 2 and 3: the row
    const in2 = win(t, t2 - 0.2, 1e9, 0.4);
    const stepOut = ramp(t, c("six", t2 + 2) - 0.2, 0.7, E.inOut), wrap = ramp(t, c("mod", t2 + 5), 1.0, E.inOut);
    const in3 = ramp(t, t3 - 0.2, 0.4);
    const shift = ramp(t, c("pop", t3 + 2) + 0.2, 1.2, E.inOut) * (1 - ramp(t, c("deque", t3 + 5), 0.4));
    const cells3 = [3, 7, 2, 9, 5, 8];
    const plate = cells3.map((_, j) => j === 0 ? { op: 1 - shift, lift: shift * 1.2, dx: -shift * 1.2 } : { dx: -shift * R.gap, tint: shift > 0.05 && shift < 0.98 ? P.error : neutral, tintK: shift > 0.05 && shift < 0.98 ? 0.55 : 1 });
    R.set(t, { curl: 0, fade: in2, cells: in3 > 0.5 ? cells3 : D.frames[8].cells, plate: in3 > 0.5 ? plate : undefined, front: 1, back: 0, frontOp: in3 > 0.5 ? ramp(t, c("deque", 1e9), 0.4) : 0, backOp: 0, refDist: 13, labelOp: 0 });
    // the back flag of trap 2: slot 5 → slot "6" (red ghost) → % 6 → slot 0
    const x5 = R.pos(5, 0).x, x6 = x5 + R.gap, x0 = R.pos(0, 0).x;
    const bx = lerp(lerp(x5, x6, stepOut), x0, wrap), by = Math.sin(Math.PI * wrap) * 2.0;
    bk.set({ x: bx, y: by, z: -1.05, fade: in2 * (1 - in3), t, refDist: 13 });
    ghost.set({ x: x6, z: 0, h: 0.16, fade: in2 * (1 - in3) * win(t, c("six", 1e9) - 0.3, c("mod", 1e9) + 0.6, 0.3) * 0.55, color: P.error, edge: P.error });
    pin(W, g6, [x6, 0.05, 1.05], in2 * (1 - in3) * win(t, c("six", 1e9) - 0.3, c("mod", 1e9) + 0.6, 0.3), { refDist: 13 });

    // headlines and verdicts (docked)
    const k = t < t2 ? 1 : t < t3 ? 2 : 3;
    const H = ["full or empty? same markers", "forgetting the wrap", "taking from the front of a list"];
    text(head, `<div style="${cardCss(P, P.rule)}"><span style="font-family:'JetBrains Mono',monospace;font-size:48px;font-weight:700;color:${P.error};margin-right:16px">${k}</span><span style="font-size:52px;font-weight:650;color:${P.ink}">${H[k - 1]}</span></div>`);
    hud(head, 960, 112, win(t, 0.3, 1e9, 0.3) * (k === 1 ? 1 : k === 2 ? ramp(t, t2, 0.3) : ramp(t, t3, 0.3)), { ax: -50, ay: 0 });
    let v = "", vOn = 0;
    if (k === 1) { v = mono("keep a size counter ✓", 58, P.foundInk); vOn = ramp(t, c("size", 1e9), 0.3); }
    else if (k === 2) { const ok = t >= c("mod", 1e9); v = ok ? mono(`back = (5 + 1) % 6 = 0 ✓`, 58, P.foundInk) : mono("back = 5 + 1 = 6 ✕ no slot 6", 58, P.error); vOn = ramp(t, c("six", 1e9), 0.3); }
    else { const ok = t >= c("deque", 1e9); v = ok ? mono("deque.popleft()  O(1) ✓", 58, P.foundInk) : mono("line.pop(0)  shifts all ✕", 58, P.error); vOn = ramp(t, c("pop", 1e9), 0.3); }
    text(verdict, `<div style="${cardCss(P, P.rule)}">${v}</div>`);
    hud(verdict, 960, 960, vOn, { ax: -50, ay: -100 });
  }
  return { W, frame: frame_ };
}
