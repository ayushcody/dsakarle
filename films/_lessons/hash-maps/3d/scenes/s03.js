// s03 "The library rule" (signature): Arjun drops "The Monsoon Map" into the hash machine; the gears turn and the
// window rolls through the real running sums (x31 + letter, keep the remainder after 10,000: D.steps) to 6404.
// A shaft of light falls from the sky onto shelf 6404 of 10,000 and every other shelf dims. Then Lantern Songs and
// Festival Poems both come out as 2388 and sit side by side on one shelf. The click sentence lands.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, pill, text, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { shelfField, bookcase, hashMachine, lightBeam, book, ticket, statCard } from "./library.js";
import D from "./data.js";

const fmt = (n) => n.toLocaleString("en-US");

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 30, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Hash maps");
  const field = shelfField(W, { seed: 5 });
  const bd = backdrop(W, { village: false, clouds: 6 });
  const S = D.target, tx = field.X(S), tz = field.Z(S), ax = field.aisleX(Math.floor(S / 100));
  const MX = ax + 2.6, MZ = 3.4;
  const mach = hashMachine(W);
  const tara = mkTara(W), arjun = mkArjun(W);
  const bk = book(W, D.book, { color: P.teal });
  const tk = ticket(W);
  const beam = lightBeam(W, { top: 2.6, bottom: 1.2 });
  const lit = bookcase(W, { seed: 31 });
  const plaque = pill(W, "", { size: 56, weight: 700, color: P.coralInk, font: "mono" });
  const oneOf = tag(W, "", { size: 40 });
  // the collision: a stand-alone shelf 2388 to the left of the machine
  const CX = ax - 4.2, CZ = 3.0;
  const shelf2 = bookcase(W, { seed: 47, w: 2.2 });
  const b1 = book(W, D.pair[0], { color: P.indigo, size: 46 }), b2 = book(W, D.pair[1], { color: P.amber, size: 46 });
  const plaque2 = pill(W, "", { size: 56, weight: 700, color: P.coralInk, font: "mono" });
  const clickA = tag(W, "", { size: 40 }), clickB = tag(W, "", { size: 40 });

  const drop = c("drop", 2), gears = c("gears", drop + 1.5), num = c("num", gears + 2), jump = c("jump", num + 3);
  const q = c("q", 25), p1 = c("pair", q + 5), side = c("side", p1 + 5), idea = c("idea", side + 4);
  const p2 = p1 + 1.6;
  const cam = camRig([
    { t: 0, pos: [MX - 1.5, 2.4, 11.5], look: [MX, 1.3, MZ] },
    { t: gears - 0.4, pos: [MX + 0.6, 1.9, 8.6], look: [MX + 0.2, 1.2, MZ], d: 1.6 },
    { t: jump - 0.2, pos: [ax - 7, 15, 17], look: [tx - 1, 0, tz - 6], d: 2.6 },
    { t: jump + 4.2, pos: [tx - 3.2, 3.6, tz + 9], look: [tx, 1.3, tz], d: 3.2 },
    // back to the machine by a cut: the flight between the bookcases moved the near shelves up to 56 px a frame
    { cut: true, t: q - 0.6, pos: [MX + 2.0, 1.6, 8.2], look: [MX + 1.2, 1.0, MZ] },
    { t: p1 - 0.5, pos: [CX + 1.0, 2.0, CZ + 6.2], look: [CX + 1.1, 1.5, CZ - 0.5], d: 5.48 },
    { t: idea - 0.4, pos: [CX + 1.6, 2.6, CZ + 8.5], look: [CX + 1.3, 1.5, CZ - 0.5], d: 3 },
  ]);
  const roll = (t0, steps, dur) => steps[Math.min(steps.length - 1, Math.max(0, Math.floor(((t - 0) - t0) / dur * steps.length)))];

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const sig = win(t, jump, q - 0.8, 0.8);
    W.mood({ storm: 0.55 * sig, sun: 0.15 * (1 - sig), aperture: t < jump || t > q - 0.8 ? 0.0012 : 0.0004, bloom: 0.4 + (theme === "dark" ? 0.08 : 0.12) * sig });
    bd.set(t, { cloudFade: 0.8 });

    // the machine: gears turn while it works (for both runs)
    const work1 = ramp(t, gears - 0.2, num - gears + 0.2, E.inOutSine), work2 = ramp(t, p1 + 0.5, 2.4, E.inOutSine);
    const spin = 3.5 * work1 + 2.5 * work2 + 0.03 * t;
    let disp = "";
    if (t >= gears - 0.2 && t < num) { const k = clamp((t - (gears - 0.2)) / Math.max(0.6, num - gears)); disp = fmt(D.steps[Math.min(D.steps.length - 1, Math.floor(k * D.steps.length))]); }
    else if (t >= num && t < p1 + 0.5) disp = fmt(D.target);
    else if (t >= p1 + 0.5) disp = t < p1 + 1.6 ? "…" : fmt(D.pairShelf);
    mach.set(t, { x: MX, z: MZ, spin, display: disp, dispOp: disp ? 1 : 0, glow: Math.max(work1 * (1 - ramp(t, num + 0.5, 1)), win(t, p1 + 0.5, p1 + 3, 0.3)), refDist: 9 });

    tara.set({ x: MX + 2.1, z: MZ + 0.4, face: -1, fade: 1, refDist: 9, nameOp: win(t, q - 0.4, p1, 0.3), hop: 0.1 * Math.max(0, Math.sin((t - q) * 6)) * win(t, q, q + 1.5, 0.2) });
    arjun.set({ x: MX - 1.7, z: MZ + 0.5, face: 1, fade: 1, refDist: 9, nameOp: win(t, 0.2, gears, 0.3) });

    // the title arcs into the hopper
    const hp = mach.hopper(), dk = ramp(t, drop, 1.0, E.inOut);
    const sx = MX - 1.4, sy = 1.3, sz = MZ + 0.6;
    bk.set({ x: lerp(sx, hp[0], dk), y: lerp(sy, hp[1], dk) + Math.sin(Math.PI * dk) * 0.9 - ramp(t, drop + 1.0, 0.4) * 0.8, z: lerp(sz, hp[2], dk), rz: dk * 1.2, s: 0.55, fade: (t < drop - 0.4 ? ramp(t, 0.2, 0.4) : 1) * (1 - ramp(t, drop + 1.0, 0.35)), titleOp: 1 - ramp(t, drop + 0.6, 0.3), refDist: 8, labelDy: 1.05 });

    // the ticket pops out with the shelf number
    const sl = mach.slot(), pk = ramp(t, num, 0.6, E.outBack);
    tk.set({ x: sl[0] + 0.5 * pk, y: sl[1] + 0.9 * pk, z: sl[2] + 0.2, ry: -0.3, value: fmt(D.target), fade: win(t, num, q - 0.5, 0.3), labelOp: win(t, num + 0.1, q - 0.5, 0.3), refDist: 8, scale: 1 + 0.12 * Math.sin(Math.PI * clamp((t - num) / 0.6)) });

    // signature: the shaft of light falls onto exactly one shelf; the rest dim
    const bk2 = ramp(t, jump + 0.3, 1.3, E.in);
    beam.set({ x: tx, z: tz + 0.1, k: win(t, jump + 0.3, q, 0.4), drop: bk2 });
    field.set({ dim: 0.92 * win(t, jump + 1.0, q, 0.8), hi: S });
    lit.set({ x: tx, z: tz, fade: 1, glow: 0.45 * win(t, jump + 1.5, q, 0.5) });
    text(plaque, `shelf ${fmt(S)}`);
    pin(W, plaque, [tx, 2.55, tz + 0.3], win(t, jump + 1.6, q - 0.2, 0.4), { refDist: 10 });
    text(oneOf, statCard(P, "shelves searched", `1 <span style="color:${P.ink3};font-size:52px">of ${fmt(D.shelves)}</span>`, { color: P.foundInk, edge: P.found, size: 80 }));
    hud(oneOf, 1620, 300, win(t, c("one", jump + 3), q - 0.4, 0.4), { ax: -50, ay: -50 });

    // the collision: two titles, one shelf number, side by side
    shelf2.set({ x: CX + 1.2, z: CZ - 0.6, fade: 1, glow: win(t, p2 + 1.6, 1e9, 0.5) * 0.25 });
    text(plaque2, `shelf ${fmt(D.pairShelf)}`);
    pin(W, plaque2, [CX + 1.2, 2.55, CZ - 0.3], win(t, p2 + 1.4, c("idea", 1e9) - 0.2, 0.4), { refDist: 10 });
    const ta = p1 - 0.2, tb = p2;
    const slotY = 1.45;
    [[b1, ta, -0.38], [b2, tb, 0.38]].forEach(([b, t0, dx]) => {
      const k = ramp(t, t0, 1.1, E.inOutSine), land = ramp(t, side - 0.3 + (dx > 0 ? 0.35 : 0), 0.9, E.outBack);
      const x = lerp(CX + 1.2 + dx * 3, CX + 1.2 + dx, land), y = lerp(lerp(3.2, 2.5, k), slotY, land), z = lerp(CZ + 0.6, CZ - 0.25, land);
      const nm = b === b1 ? D.pair[0] : D.pair[1], arrow = t > t0 + 0.9 ? ` <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">→ ${fmt(D.pairShelf)}</span>` : "";
      b.set({ title: nm + arrow, x, y, z, s: lerp(0.6, 0.55, land), fade: ramp(t, t0, 0.4), titleOp: ramp(t, t0, 0.4) * (1 - 0.25 * ramp(t, idea, 0.5)), refDist: 9, labelDy: dx < 0 ? 1.2 : -0.75 });
    });

    // the click sentence, split into two short docked lines
    text(clickA, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:18px;padding:14px 34px;font-size:52px;font-weight:650;color:${P.ink}">key <span style="color:${P.coral}">→</span> hash function <span style="color:${P.coral}">→</span> bucket number</div>`);
    text(clickB, `<div style="background:${P.raised};border:2px solid ${P.found};border-radius:18px;padding:14px 34px;font-size:48px;font-weight:600;color:${P.foundInk}">search one small bucket, never the whole collection</div>`);
    hud(clickA, 960, 140, win(t, idea + 0.6, 1e9, 0.5), { ax: -50, ay: 0 });
    hud(clickB, 960, 860, win(t, c("never", idea + 4), 1e9, 0.5), { ax: -50, ay: 0 });
  }
  return { W, frame: frame_ };
}
