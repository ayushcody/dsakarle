// s11 "Everyone has a room": dusk, the 16-room flat with every window lit. Three recap lines and the Array tool card.
// Tara's self-test (code/examples.json selftest): capacity 1, 9 pushes. Five arrays of 1, 2, 4, 8, 16 slots wait as
// ghosts; on the answer the moves play: 1, 2, 4, 8 copies fly to the brick tower = 15, under the 2n = 18 line.
// End card: "Step through it yourself" with the Stage track "Push back".
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, tile, tara as mkTara } from "./lib.js";
import { cinematic, backdrop, sunDisc } from "./cine.js";
import { lift } from "./flats.js";
import { flat, bricks, limitLine, cbox, arc, RW, brickColor } from "./flats.js";
import { toolCard, docked, cardHtml } from "./hudbits.js";
import D from "./data.js";

const LINES = [["l1", "A vector moves when it's full"], ["l2", "Each move doubles and copies once"], ["l3", "So a push is O(1) on average"]];
const QX = 40, BH = 0.16, TWX = QX + 3.6, SW = 0.42; // self-test set, brick height, tower x, slot width
const ROWY = [0.0, 0.0, 0.0, 0.0, 0.0], ROWZ = [-2.4, -1.3, -0.2, 0.9, 2.0];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Dynamic arrays");
  const bd = backdrop(W, { seed: 41 });
  const sun = sunDisc(W);
  const home = flat(W, 16);
  const T = mkTara(W);
  const tool = toolCard(W, theme);
  const lines = LINES.map(([, s], i) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:22px">${i + 1}</span>${s}`, { size: 50, weight: 600, color: P.ink, style: `background:${theme === "dark" ? "rgba(18,17,16,.78)" : "rgba(250,250,249,.88)"};padding:8px 22px;border-radius:14px` }));
  // self-test: five arrays (capacities 1, 2, 4, 8, 16) as rows of slots
  const CAPS = [1, 2, 4, 8, 16];
  const slots = CAPS.map((n) => [...Array(n)].map(() => tile(W, null, { w: SW * 0.9, h: 0.22, d: 0.7 })));
  const capL = CAPS.map((n) => tag(W, String(n), { font: "mono", size: 58, weight: 700, color: P.ink2 }));
  const tower = bricks(W, 20, { w: 1.1, d: 0.8 });
  const line = limitLine(W, { size: 52 });
  const fl = [...Array(8)].map(() => cbox(W));
  const q = docked(W), sumC = docked(W);
  const end = tag(W, "", { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40 });

  const test = c("test", 20), ans = c("ans", 30);
  const MT = [c("m1", ans + 1.5), c("m2", ans + 2.5), c("m3", ans + 3.5), c("m4", ans + 4.5)];
  const RX0 = QX - 4.6, rowX = (r, i) => RX0 + i * SW;

  const cam = camRig([
    { t: 0, pos: [0, 2.6, 12.5], look: [0, 1.6, -3] },
    { t: 0.1, pos: [0, 3.0, 13.6], look: [0, 1.6, -3], d: c("l1", 6) },
    { cut: true, t: test - 0.5, pos: [QX - 0.4, 6.0, 11.2], look: [QX - 0.4, 1.0, 0]},
    { t: c("turn", 50) - 0.6, pos: [QX - 0.4, 8.0, 13.0], look: [QX - 0.4, 0.6, -1], d: 2.4 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0.1, 5, E.inOutSine);
    W.mood({ sun: lerp(0.8, 1, dusk), storm: 0.25 * dusk, aperture: 0.0005, bloom: 0.55 }); lift(W);
    sun.set({ k: 1 - 0.5 * dusk, x: -24, y: lerp(7, 3, dusk), z: -70 }); bd.set(t, { glow: dusk, cloudFade: 0.6, dark: 0.2 * dusk });
    // the family's 16-room flat at dusk, every window lit, one by one
    home.set({ x0: 0, z: 0, occ: [...Array(16)].map((_, i) => ramp(t, 0.2 + i * 0.12, 0.4)), glow: 0.4 + 0.8 * dusk });
    home.group.scale.setScalar(0.62); home.group.position.set(-16 * RW * 0.62 / 2, 0, -3.5);
    // recap
    LINES.forEach(([k], i) => hud(lines[i], 96, 150 + i * 92, win(t, c(k, 1e9), test - 0.4, 0.4)));
    tool(t, -10, { always: true, op: 1 - ramp(t, c("turn", 1e9), 0.4) });
    // Tara asks the self-test
    T.set({ x: QX - 5.8, z: 2.4, face: 1, fade: ramp(t, test - 0.6, 0.4), glow: 1, refDist: 10, nameOp: 1, hop: 0.1 * Math.max(0, Math.sin((t - test) * 6)) * win(t, test, test + 1.4, 0.2) });
    const qk = win(t, test, c("turn", 1e9) - 0.3, 0.4);
    q(cardHtml(P, `<div style="font-size:30px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3}">self-test</div><div style="font-size:56px;font-weight:650;color:${P.ink}">Capacity 1, push 9 times. Copies?</div><div style="font-size:44px;color:${P.coralInk};opacity:${win(t, c("pause", 1e9), ans, 0.3).toFixed(2)}">pause and work it out</div>`, { edge: P.coral }), 960, 110, qk);
    // the five arrays: ghosts until the answer, then each lights as its move plays
    const sk = ramp(t, test + 0.3, 0.6);
    CAPS.forEach((n, r) => {
      const lit = r === 0 ? ans : MT[r - 1];
      slots[r].forEach((s, i) => s.set({ x: rowX(r, i), y: ROWY[r], z: ROWZ[r], fade: sk * (t >= lit ? 1 : 0.45), tint: t >= lit ? P.teal : P.ink3, tintK: t >= lit ? 0.45 : 0.3 }));
      pin(W, capL[r], [RX0 - 0.6, 0.1, ROWZ[r]], sk, { refDist: 9 });
    });
    // copies fly from row r to the tower at each move; the 2n line sits at 18
    let landed = 0;
    D.selftest.moves.forEach((m, r) => { for (let j = 0; j < m; j++) if (t >= MT[r] + j * 0.12 + 0.6) landed++; });
    tower.set({ x: TWX, z: 0, count: landed, bh: BH, color: landed === D.selftest.copies && t >= MT[3] + 2 ? P.found : brickColor(W) });
    fl.forEach((b, j) => {
      const r = MT.findIndex((mt, k) => j < D.selftest.moves[k] && t >= mt + j * 0.12 && t < mt + j * 0.12 + 0.6);
      if (r < 0) return b.set({ fade: 0 });
      const k = (t - (MT[r] + j * 0.12)) / 0.6, before = D.selftest.moves.slice(0, r).reduce((a, v) => a + v, 0);
      const p = arc([rowX(r, j), 0.1, ROWZ[r]], [TWX, (before + j) * BH, 0], E.inOut(k), 1.4);
      b.set({ x: p[0], y: p[1], z: p[2], fade: 1, scale: 0.8 });
    });
    line.set({ x0: TWX - 0.9, x1: TWX + 0.9, y: 2 * D.selftest.pushes * BH, z: 0, fade: sk * (1 - ramp(t, c("turn", 1e9), 0.5)), label: `2n = ${D.selftest.bound}`, refDist: 11, left: true });
    const parts = D.selftest.moves.map((m, r) => `<span style="opacity:${ramp(t, MT[r], 0.3).toFixed(2)}">${r ? " + " : ""}${m}</span>`).join("");
    const done = t >= c("under", MT[3] + 2);
    sumC(cardHtml(P, `<div style="font-size:30px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3}">copies</div><div style="font-family:'JetBrains Mono',monospace;font-size:76px;font-weight:700;color:${done ? P.foundInk : P.amberInk}">${parts}${done ? ` = ${D.selftest.copies}` : ""}</div>`, { edge: done ? P.found : P.rule }), 960, 1010, win(t, ans, c("turn", 1e9) - 0.3, 0.4), { ay: -100 });
    // the end card
    const endK = ramp(t, c("turn", 1e9), 0.7);
    text(end, `<div style="text-align:center;background:${theme === "dark" ? "rgba(18,17,16,.86)" : "rgba(250,250,249,.9)"};padding:40px 90px;border-radius:28px;box-shadow:0 24px 70px rgba(0,0,0,.22)"><div style="font-size:112px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
      <div style="font-size:52px;color:${P.ink};margin-top:10px">Step through it yourself</div>
      <div style="display:inline-block;margin-top:26px;background:${P.raised};border:3px solid ${P.teal};border-radius:16px;padding:12px 34px;font-size:46px;font-weight:650;color:${P.ink}">Stage track: <span style="color:${P.teal}">Push back</span></div></div>`);
    hud(end, 960, 500, endK, { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, c("turn", 1e9), 0.7, E.out)) });
    hud(mark, 1824, 1010, endK, { ax: -100, ay: -100 });
  }
  return { W, frame };
}
