// s05 "Tool 4: two walkers": teal walker at the left end, indigo at the right; one steps inward at a time until
// they meet. The order of moves is the real two-pointer run from code/examples.json (L R L L R R R L L L L).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, tile, walker, keyed, stepped } from "./lib.js";
import D from "./data.js";
import { cinematic, backdrop, cloud, splashes, sunDisc, water2 } from "./cine.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur;
  const brow = eyebrow(W, info.index, info.title, "Trapping rain water");
  const N = D.n, X = (i) => (i - (N - 1) / 2) * 1.05;
  const cells = [...Array(N)].map(() => tile(W, null, { w: 0.98, h: 0.14, d: 1.2 }));
  const L = walker(W, P.teal, { name: "Tara" }), R = walker(W, P.indigo, { name: "Arjun" });
  const bd = backdrop(W);
  const steps = tag(W, "", { size: 40 });
  const meet = tag(W, "they meet", { font: "hand", size: 60, color: P.ink2 });

  // positions after each move
  const seq = D.twoPtr.map((s) => s.side);
  const lp = [0], rp = [N - 1];
  seq.forEach((sd) => { lp.push(lp.at(-1) + (sd === "L" ? 1 : 0)); rp.push(rp.at(-1) - (sd === "R" ? 1 : 0)); });

  const cam = camRig([
    { t: 0, pos: [0, 5.5, 13], look: [0, 0.5, 0] },
    { t: 0.5, pos: [1.5, 6.0, 12], look: [0.4, 0.4, 0], d: 14 },
  ]);

  function frame_(t) {
    const c = cam(t); W.look(c.pos, c.look, t);
    brow(t, DUR);
    W.mood({ storm: 0.1, aperture: 0.0009, bloom: 0.55 }); bd.set(t, { dark: 0.1 });
    const a = cue.step ?? 4, b = (cue.meet ?? a + 6) - 0.1;
    const at = (k) => a + (k / seq.length) * (b - a);
    const keysL = lp.map((v, k) => [k === 0 ? 0 : at(k - 1), v]), keysR = rp.map((v, k) => [k === 0 ? 0 : at(k - 1), v]);
    const l = keyed(t, keysL, 0.3), r = keyed(t, keysR, 0.3);
    const done = Math.round(stepped(t, [[0, 0], ...seq.map((_, k) => [at(k), k + 1])]));
    for (let i = 0; i < N; i++) {
      const k = ramp(t, 0.15 + i * 0.05, 0.5, E.outBack);
      const visited = i < Math.floor(l + 1e-6) || i > Math.ceil(r - 1e-6);
      cells[i].set({ x: X(i), y: lerp(-0.5, 0, k), fade: k * (visited ? 0.45 : 1), tint: visited ? (i <= l ? P.teal : P.indigo) : P.stone, tintK: visited ? 0.55 : 1 });
    }
    const lx = lerp(X(0), X(N - 1), l / (N - 1)), rx = lerp(X(0), X(N - 1), r / (N - 1));
    const hopL = Math.abs(Math.sin(Math.PI * (l % 1))) * 0.3, hopR = Math.abs(Math.sin(Math.PI * (r % 1))) * 0.3;
    const wf = ramp(t, cue.left ?? 0.6, 0.5), wr = ramp(t, cue.right ?? 0.9, 0.5);
    L.set({ x: lx - (done === seq.length ? 0.42 : 0), y: 0.14, z: 0, hop: hopL, fade: wf, glow: 0.3 });
    R.set({ x: rx + (done === seq.length ? 0.42 : 0), y: 0.14, z: 0, face: -1, hop: hopR, fade: wr, glow: 0.3 });
    text(steps, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:14px;padding:12px 30px;font-family:'JetBrains Mono',monospace;font-size:56px;font-weight:700;color:${P.ink}">moves = ${done}${t >= (cue.n ?? 1e9) ? ` <span style="color:${P.coralInk}">≈ n</span>` : ""}</div>
      <div style="font-size:30px;color:${P.ink2};margin-top:8px;text-align:center">${N} positions, each visited once</div>`);
    hud(steps, 960, 190, win(t, a - 0.3, 1e9, 0.4), { ax: -50, ay: 0 });
    pin(W, meet, [(lx + rx) / 2, 0.05, 2.0], win(t, cue.meet ?? 1e9, 1e9, 0.4), { refDist: 12 });
  }
  return { W, frame: frame_ };
}
