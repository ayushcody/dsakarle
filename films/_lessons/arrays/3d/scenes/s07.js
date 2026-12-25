// s07 "Counting vs jumping": a race to locker 7,342. Arjun counts doors from the start (his counter is the number of
// lockers he has actually passed); Tara's formula is ready after one multiply and one add. Work: counting = 7,342 steps
// (code/examples.json corridor.count), the formula = 1 (corridor.jump). Then the array's price list (template.notes).
import { E, ramp, win, lerp, clamp, v3, studio, eyebrow, tag, hud, pin, text, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic, cloudField } from "./cine.js";
import { corridor, card2, mono, cap, LW } from "./world.js";
import D from "./data.js";

const fmt = (n) => n.toLocaleString("en-US");

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 16, fogFar: 80 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Arrays");
  const cor = corridor(W, { n: 400 });
  const clouds = cloudField(W, 6, 4);
  const tara = mkTara(W), arjun = mkArjun(W);
  const cA = card2(W, { size: 40 }), cT = card2(W, { size: 40 }), chart = card2(W, { size: 40 }), price = card2(W);
  const GOAL = D.corridor.goal, COUNT = D.corridor.count[String(GOAL)], JUMP = D.corridor.jump[String(GOAL)];

  const tGo = c("counts", 2.5), SPEED = 1.7; // lockers per second while he counts
  const ax = (t) => -0.4 + Math.max(0, t - tGo) * SPEED;
  // ---- camera: the view from the yard; a cut in to track Arjun while he counts; a cut out to the price list. (It used to
  // fly in and out through a gap in the pillar row at 24-28 units/s and 230-270°/s: lockers and pillars strobed into
  // "warping lines".)
  const tN = c("near", 11), tP = c("price", 25);
  const YARD = { pos: v3(2.4, 2.3, 9.6), look: v3(2.0, 1.0, 1.0) }, PRICE = { pos: v3(12, 2.0, 11.5), look: v3(12, 0.8, 1.0) };
  const track = (t) => ({ pos: v3(ax(t) - 3.6, 3.1, 3.6), look: v3(ax(t) + 3.0, 0.9, 0.4) }); // follows Arjun
  function cam(t) {
    if (t < tN - 0.5) return { pos: YARD.pos.clone(), look: YARD.look.clone() };
    if (t < tP - 0.4) return track(t);
    const k = ramp(t, tP - 0.4, 6, E.inOutSine); // a slow drift back while the price list builds
    return { pos: PRICE.pos.clone().add(v3(0, 0.15 * k, 0.8 * k)), look: PRICE.look.clone() };
  }

  function frame_(t) {
    const cm = cam(t);
    W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.1, aperture: t > c("price", 25) ? 0.003 : 0.0008, bloom: 0.4 });
    clouds.set(t, { fade: 0.8, y: 11, x0: cm.pos.x - 30, x1: cm.pos.x + 40, z0: -30, z1: -14, wind: 0.25, scale: 1.4 });
    const counting = t >= tGo && t < c("price", 25);
    const passed = Math.max(0, Math.floor(ax(t) + 0.5));
    const lx = Math.round(cm.look.x);
    cor.set(t, { camX: cm.pos.x, clock: 30, labels: { from: Math.max(0, lx - 7), to: lx + 7, refDist: 9, hot: counting ? [passed] : [], hotColor: P.indigo } });
    // Arjun walks and counts each door (a little hop per locker)
    const ph = (ax(t) + 0.4) % 1;
    arjun.set({ x: ax(t), z: 1.7, fade: 1, glow: 0.3, scale: 1.25, refDist: 9, hop: counting ? 0.08 * Math.sin(Math.PI * ph) : 0, nameOp: win(t, 0.3, c("price", 25), 0.3) });
    tara.set({ x: -0.5, z: 2.4, fade: 1, glow: 0.6 * win(t, c("tara", 6), 1e9, 0.3), scale: 1.25, refDist: 9, nameOp: win(t, c("tara", 6) - 0.3, c("near", 11), 0.3), hop: t > c("ready", 9) && t < c("ready", 9) + 0.8 ? 0.15 * Math.sin(Math.PI * (t - c("ready", 9)) / 0.8) : 0 });

    // the two scorecards (right column)
    cA.set(`${cap("Arjun counts", P.indigo)}${mono(fmt(passed), P.ink, 72)}<div style="font-size:40px;color:${P.ink2}">of ${fmt(COUNT)} steps</div>`, 1830, 230, win(t, tGo, c("price", 25) - 0.3, 0.3), { ax: -100, ay: 0, edge: P.indigo });
    const ready = t >= c("ready", 9);
    cT.set(`${cap("Tara's formula", P.teal)}<div style="font-size:46px;font-weight:650;color:${P.ink}">${mono("7,342", P.coralInk, 50)} × width</div><div style="font-size:44px;font-weight:700;color:${ready ? P.foundInk : P.ink3}">${ready ? `✓ ${JUMP} jump` : "…"}</div>`,
      1830, 520, win(t, c("tara", 6), c("price", 25) - 0.3, 0.3), { ax: -100, ay: 0, edge: ready ? P.found : P.teal });
    // the shape of the cost: counting grows with n (linear), the formula stays flat (constant)
    const lin = ramp(t, c("linear", 16), 0.9), con = ramp(t, c("const", 21), 0.9);
    chart.set(`<svg width="560" height="300" viewBox="0 0 560 300"><path d="M50 260 H540 M50 260 V20" stroke="${P.ink3}" stroke-width="4" fill="none"/>
      <text x="300" y="296" font-family="Inter" font-size="30" fill="${P.ink2}" text-anchor="middle">number of lockers</text>
      <path d="M50 255 L520 40" stroke="${P.indigo}" stroke-width="9" fill="none" stroke-dasharray="520" stroke-dashoffset="${(520 * (1 - lin)).toFixed(0)}"/>
      <text x="300" y="95" font-family="JetBrains Mono" font-size="40" font-weight="700" fill="${P.indigo}" opacity="${lin.toFixed(2)}">O(n)</text>
      <path d="M50 232 L520 232" stroke="${P.found}" stroke-width="9" fill="none" stroke-dasharray="470" stroke-dashoffset="${(470 * (1 - con)).toFixed(0)}"/>
      <text x="400" y="215" font-family="JetBrains Mono" font-size="40" font-weight="700" fill="${P.foundInk}" opacity="${con.toFixed(2)}">O(1)</text></svg>`,
      110, 250, win(t, c("linear", 16) - 0.2, c("price", 25) - 0.3, 0.3), { ax: 0, ay: 0, pad: "18px 22px" });
    // the price list
    const row = (k, a, b, col) => `<div style="display:flex;justify-content:space-between;gap:40px;align-items:center;padding:12px 0;border-top:${k ? `2px solid ${P.rule}` : "none"};opacity:${ramp(t, c(["r1", "r2", "r3"][k], 26 + k * 4), 0.4).toFixed(2)}"><span style="font-size:48px;font-weight:600;color:${P.ink};text-align:left">${a}</span>${mono(b, col, 64)}</div>`;
    price.set(`${cap("an array's price list", P.ink3)}<div style="margin-top:8px;min-width:900px">${row(0, "read or write by index", "O(1)", P.foundInk)}${row(1, "insert or delete in the middle", "O(n)", P.coralInk)}${row(2, "find a value by content", "O(n)", P.coralInk)}</div>`,
      960, 560, win(t, c("price", 25), 1e9, 0.4), { pad: "24px 48px" });
  }
  return { W, frame: frame_ };
}
