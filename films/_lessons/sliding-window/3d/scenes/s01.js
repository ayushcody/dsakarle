// s01 "Busiest three hours": the hook (24 hourly bars, 22 stretches × 3 = 66 additions, shared hours),
// the idea (move the stretch: − the hour that left, + the hour that arrived; 3 or 3,000 wide), and two real uses.
// Bar heights are illustrative (the lesson names no values); every number spoken comes from lesson.json hook.
import { THREE, E, ramp, bump, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, bar, frame, note, line, tile } from "./lib.js";

const N = 24, BX = (i) => (i - 11.5) * 0.66;
// a day of orders: quiet night, lunch and dinner peaks (shape only)
const HEIGHT = [...Array(N)].map((_, h) => 0.45 + 2.3 * Math.exp(-((h - 12.5) ** 2) / 5) + 2.9 * Math.exp(-((h - 19.5) ** 2) / 4) + 0.5 * Math.exp(-((h - 8) ** 2) / 3) + 0.12 * Math.sin(h * 1.7));

export default function create({ canvas, overlay, theme, info }) {
  const W = studio({ canvas, overlay, theme }, { fogNear: 22, fogFar: 60 });
  const P = W.P, cue = info.cues, D = info.dur, B = info.beats;
  const brow = eyebrow(W, info.index, info.title);

  const bars = HEIGHT.map(() => bar(W, { w: 0.5, d: 0.5 }));
  const hours = [0, 3, 6, 9, 12, 15, 18, 21].map((h) => ({ h, el: tag(W, `${h}h`, { font: "mono", size: 28, color: P.ink3 }) }));
  const stamp = frame(W), second = frame(W, { color: P.indigo });
  const counter = tag(W, "", { size: 40 });
  const shared = note(W, "shared: added twice", { size: 60, color: P.amberInk });
  const plus = tag(W, "+", { font: "mono", size: 84, weight: 700, color: P.found }), minus = tag(W, "−", { font: "mono", size: 84, weight: 700, color: P.error });
  const nk = tag(W, "", { font: "hand", size: 96, color: P.coralInk });
  const wide = note(W, "3,000 wide: still one −, one +", { size: 56, color: P.ink2 });

  // uses: moving average (price line + averaged line) and TCP (packets, a window in flight)
  const UX = 40; // the uses live further along the floor; the camera travels there
  const price = [...Array(40)].map((_, i) => [UX - 13 + i * 0.42, 1.2 + 0.9 * Math.sin(i * 0.55) + 0.45 * Math.sin(i * 1.9 + 1) + i * 0.035, 0]);
  const avg = price.map((p, i) => { const a = Math.max(0, i - 5), seg = price.slice(a, i + 1); return [p[0], seg.reduce((s, q) => s + q[1], 0) / seg.length, 0.05]; });
  const priceL = line(W, price, { color: P.ink3, r: 0.035 }), avgL = line(W, avg.slice(5), { color: P.coral, r: 0.06 });
  const maWin = frame(W, { r: 0.05 });
  const maCap = tag(W, `<b>Moving average</b>`, { size: 44, color: P.ink2 }), maNote = note(W, "add the newest, drop the oldest", { size: 50, color: P.coralInk });
  const PK = 14, PX = (i) => UX + 7 + i * 0.72;
  const pkts = [...Array(PK)].map((_, i) => tile(W, String(i + 1), { w: 0.5, h: 0.5, d: 0.5, size: 30 }));
  const tcpWin = frame(W, { color: P.indigo, r: 0.05 });
  const tcpCap = tag(W, `<b>TCP</b> &nbsp;data in flight`, { size: 44, color: P.ink2 });
  const same = tag(W, "Same picture, different jobs.", { size: 52, weight: 600, color: P.ink });

  const cam = camRig([
    { t: 0, pos: [-13, 3.2, 9.5], look: [-6, 1.2, 0] },
    { t: 0.3, pos: [-3, 5.2, 15.5], look: [0, 1.6, 0], d: 6 },
    { t: cue.shared - 1, pos: [-3.6, 4.6, 13.5], look: [-3.6, 1.3, 0], d: 2.4 },
    { t: cue.idea - 0.3, pos: [-2.4, 4.4, 12.5], look: [-2.4, 1.2, 0], d: 2 },
    { t: cue.wide - 0.8, pos: [1.2, 6.4, 19.5], look: [1.2, 1.6, 0], d: 2.4 },
    { t: cue.uses - 0.5, pos: [UX - 4.8, 6.2, 19.5], look: [UX - 4.8, 1.5, 0], d: 3.2 },
    { t: cue.tcp - 0.6, pos: [UX + 11.7, 4.2, 11], look: [UX + 11.7, 0.6, 0], d: 2.6 },
  ]);

  // the slow way: the frame stamps 22 stretches between cue.slow and cue.sixty6
  const STRETCHES = 22;
  function frame_(t) {
    const c = cam(t); W.look(c.pos, c.look);
    brow(t, D);
    const usesK = ramp(t, cue.uses ?? 1e9, 1.2);
    const barFade = 1 - usesK;
    const sharedK = ramp(t, cue.shared ?? 1e9, 0.6);
    const ideaT = cue.idea ?? 1e9;

    // bars rise in a wave
    HEIGHT.forEach((h, i) => {
      const k = ramp(t, 0.2 + i * 0.05, 0.9, E.outBack);
      let color = P.raised;
      const isShared = (i === 4 || i === 5) && t < ideaT;
      if (isShared) color = new THREE.Color(P.raised).lerp(new THREE.Color(P.amber), 0.55 * sharedK).getStyle();
      // the idea: hour 3 leaves (dims), hour 6 arrives (green)
      const leave = i === 3 ? ramp(t, cue.subtract ?? 1e9, 0.5) : 0, arrive = i === 6 ? ramp(t, cue.add ?? 1e9, 0.5) : 0;
      if (arrive) color = new THREE.Color(P.raised).lerp(new THREE.Color(P.found), 0.4 * arrive).getStyle();
      bars[i].set({ x: BX(i), h: Math.max(0.02, h * k), color, fade: barFade * (1 - 0.6 * leave) * (k > 0.01 ? 1 : 0) });
    });
    hours.forEach(({ h, el }) => pin(W, el, [BX(h), -0.02, 0.75], win(t, 0.8, 1e9) * barFade, { refDist: 15 }));

    // stretch frames
    const slowK = clamp((t - (cue.slow ?? 1e9)) / Math.max(0.5, (cue.sixty6 ?? 1e9) - (cue.slow ?? 1e9)));
    let s0;
    if (t < (cue.busiest ?? 1e9)) s0 = null;
    else if (t < (cue.slow ?? 1e9)) s0 = 9 + 3 * ramp(t, cue.busiest, 2.2, E.inOutSine); // a 3-hour frame drifts across the day
    else if (t < (cue.shared ?? 1e9)) s0 = Math.min(STRETCHES - 1, Math.floor(slowK * STRETCHES));
    else s0 = 3;
    // the idea: the frame glides from hours 3–5 to 4–6, then stretches wide
    if (t >= ideaT) s0 = 3 + ramp(t, cue.move ?? 1e9, 0.8);
    const wideK = ramp(t, cue.wide ?? 1e9, 1.2);
    const span = lerp(3, 17, wideK);
    if (s0 !== null) {
      const x0 = BX(s0) - 0.33, x1 = BX(s0 + span - 1) + 0.33;
      let top = 0; for (let i = Math.floor(s0); i <= Math.min(N - 1, Math.ceil(s0 + span - 1)); i++) top = Math.max(top, HEIGHT[i]);
      stamp.set({ x0, x1, h: top + 0.45, d: 0.85, fade: win(t, cue.busiest ?? 1e9, cue.uses ?? 1e9, 0.4) });
    } else stamp.set({ x0: 0, x1: 0.1, fade: 0 });
    second.set({ x0: BX(4) - 0.38, x1: BX(6) + 0.38, z: 0.25, h: Math.max(HEIGHT[4], HEIGHT[5], HEIGHT[6]) + 0.65, d: 1.05, fade: win(t, cue.second ?? 1e9, ideaT, 0.4) });

    // addition counter (HUD): 3 per stretch, 66 at the end; then "about n"
    const adds = t < (cue.slow ?? 1e9) ? 0 : Math.min(66, 3 * (Math.min(STRETCHES - 1, Math.floor(slowK * STRETCHES)) + 1));
    text(counter, `<div style="text-align:right"><div style="font-size:26px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">The slow way</div><div style="font-family:'JetBrains Mono',monospace;font-size:96px;font-weight:700;color:${adds >= 66 ? P.coralInk : P.ink}">${adds}</div><div style="font-size:32px;color:${P.ink2}">additions · ${t < (cue.slow ?? 1e9) ? 0 : Math.min(STRETCHES, Math.floor(slowK * STRETCHES) + 1)} of 22 stretches</div></div>`);
    hud(counter, 1824, 150, win(t, cue.slow ?? 1e9, ideaT, 0.4), { ax: -100 });
    pin(W, shared, [BX(4.5), 2.7, 0.4], win(t, (cue.shared ?? 1e9) + 0.6, ideaT, 0.4), { refDist: 11 });

    // − and + during the move
    pin(W, minus, [BX(3), HEIGHT[3] + 0.9, 0.3], win(t, cue.subtract ?? 1e9, cue.wide ?? 1e9, 0.3), { refDist: 11 });
    pin(W, plus, [BX(6), HEIGHT[6] + 0.9, 0.3], win(t, cue.add ?? 1e9, cue.wide ?? 1e9, 0.3), { refDist: 11 });
    hud(wide, 960, 960, win(t, (cue.wide ?? 1e9) + 0.6, cue.nk ?? 1e9, 0.4), { ax: -50, ay: -50 });
    text(nk, `n × k &nbsp;→&nbsp; n`);
    hud(nk, 960, 950, win(t, cue.nk ?? 1e9, cue.uses ?? 1e9, 0.4), { ax: -50, ay: -50, scale: lerp(0.9, 1, ramp(t, cue.nk ?? 1e9, 0.5, E.outBack)) });

    // uses
    // the moving-average chart starts drawing as the bars leave (cue.uses), so the screen is never empty
    const mk = ramp(t, (cue.uses ?? 1e9) + 0.5, 0.6);
    const head = clamp((t - (cue.uses ?? 1e9) - 0.3) / 6);
    priceL.draw(usesK > 0 ? Math.max(head, 0.001) * 1 : 0, usesK);
    avgL.draw(head, mk);
    const wi = Math.floor(lerp(5, 39, head));
    maWin.set({ x0: price[Math.max(0, wi - 5)][0] - 0.2, x1: price[wi][0] + 0.2, y: 0, h: 3.1, d: 0.6, fade: mk * usesK });
    pin(W, maCap, [UX - 4.6, 4.3, 0], mk * usesK, { refDist: 15 });
    pin(W, maNote, [UX - 4.6, -0.6, 1.4], win(t, (cue.ma ?? 1e9) + 1.5, 1e9) * usesK, { refDist: 15 });
    const tk = ramp(t, cue.tcp ?? 1e9, 0.5);
    const flight = clamp((t - (cue.tcp ?? 1e9)) / 5) * 7; // the window of 4 moves 7 packets along
    pkts.forEach((p, i) => {
      const acked = i < Math.floor(flight);
      p.set({ x: PX(i), y: lerp(-0.8, 0, tk), fade: tk * usesK, tint: acked ? P.found : P.indigo, tintK: acked ? 0.25 : i < Math.floor(flight) + 4 ? 0.14 : 0, refDist: 15 });
    });
    tcpWin.set({ x0: PX(flight) - 0.31, x1: PX(flight + 3) + 0.31, h: 0.8, d: 0.75, fade: tk * usesK });
    pin(W, tcpCap, [PX(6.5), 1.7, 0], tk * usesK, { refDist: 15 });
    hud(same, 960, 975, win(t, cue.same ?? 1e9, 1e9, 0.4), { ax: -50, ay: -50 });
  }
  return { W, frame: frame_ };
}
