// s03 "Ask the smaller doll" (the idea, and the SIGNATURE): Tara opens the big doll; the camera dives into doll after
// doll (a self-similar zoom: each top lifts away and the smaller doll inside grows to fill the frame) down to the tiniest,
// solid doll: "just me: 1". Then the camera pulls back out as the answers stack up in the right column: 1 + 1 = 2,
// 1 + 2 = 3, 1 + 3 = 4 (code/examples.json "said"). The dolls step out into a row, tops back on; the click sentence lands.
import { E, ramp, win, lerp, clamp, camRig, keyed, tag, hud, pin, pill, text, v3 } from "./lib.js";
import { setup, stall, doll, paintOf, lantern, cast, box, cap, mono, CH, DOLL_H } from "./fair.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const st = stall(W);
  const N = D.dolls, R = 0.72, DS = 0.5, PX = -0.2, PZ = 0.1;   // four dolls; each one is 0.72 the size of the one around it
  const dolls = [...Array(N)].map((_, k) => doll(W, paintOf(W, k), { solid: k === N - 1 }));
  const { ta } = cast(W); lantern(ta, false);
  const said = D.said;                       // [1, 2, 3, 4], innermost first
  const rows = said.map((v, i) => tag(W, "", { size: 44 }));
  const head = tag(W, "", { size: 44 });
  const solo = pill(W, "", { size: 56, weight: 700, color: P.foundInk, style: `border:3px solid ${P.found}` });
  const qPill = tag(W, box(P, `<span style="font-family:Caveat,cursive;font-size:64px;color:${P.coralInk}">the same question: how many in <i>this</i> one?</span>`, { pad: "4px 34px" }), { size: 44 });
  const valPills = said.map(() => pill(W, "", { font: "mono", size: 60, weight: 700, color: P.foundInk, style: `border:2px solid ${P.found}` }));
  const click = tag(W, "", { size: 44 });

  const T = {
    open0: c("open0", 1.5), in0: c("in0", 3), same: c("same", 5.5), ask: c("ask", 8.5), open1: c("open1", 11), in1: c("in1", 12.5), again1: c("again1", 14.5), again2: c("again2", 16.5),
    tiny: c("tiny", 21), knows: c("knows", 25), me: c("me", 28),
    up: c("up", 31), two: c("two", 33), three: c("three", 36), four: c("four", 39), nobody: c("nobody", 42),
    idea: c("idea", 47), solve: c("solve", 51), trust: c("trust", 53), stops: c("stops", 55),
  };
  // depth of the dive: 0 = the big doll fills the frame, 3 = the tiniest doll does
  const ZK = [[0, 0], [T.in0, 1], [T.in1, 2], [T.again2, 3], [T.up + 0.6, 2], [T.three, 1], [T.four, 0]];
  const depth = (t) => keyed(t, ZK, 1.7, E.inOut);
  const opens = [T.open0, T.open1, T.again1];
  const rowK = (t) => ramp(t, T.nobody - 0.2, 1.8, E.inOut);
  const rowX = [-1.55, -0.3, 0.75, 1.6];

  const base = [PX, CH, PZ];
  const cam = camRig([
    { t: 0, pos: [0.9, 1.75, 3.6], look: [0.2, 1.3, PZ] },
    { t: T.open0 - 0.2, pos: [PX + 0.15, CH + 1.05, PZ + 1.75], look: [PX, CH + 0.38, PZ], d: 1.6 },
    { t: T.four + 0.4, pos: [PX + 0.2, CH + 1.25, PZ + 2.3], look: [PX, CH + 0.5, PZ], d: 1.6 },
    { t: T.nobody - 0.2, pos: [0.2, CH + 1.35, PZ + 4.3], look: [0.1, CH + 0.55, PZ], d: 2 },
  ]);

  function frame(t) {
    const cm = cam(t); const z = depth(t), rk = rowK(t);
    // the dive: push in a little with each level (on top of the dolls growing), and drop toward the open rim
    const dz = Math.sin(Math.PI * (z % 1)) * 0.25;
    cm.pos.z -= dz * (1 - rk); cm.pos.y -= dz * 0.4 * (1 - rk);
    W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.25, aperture: lerp(0.005, 0.002, rk), bloom: 0.42 });
    back.set(t, { glow: dark ? 0.6 : 0 });
    st.set(t, {});
    ta.set({ x: 2.45, z: 1.0, scale: 1.6, face: -1, refDist: 6, nameOp: win(t, 0.3, T.open0 + 1.5, 0.4), fade: 1 - ramp(t, T.in0, 0.6) + ramp(t, T.nobody, 0.8), hop: 0.08 * Math.max(0, Math.sin((t - T.four) * 6)) * win(t, T.four, T.four + 1.5, 0.2) });

    const S = Math.pow(R, -z * (1 - rk));
    dolls.forEach((d, k) => {
      const sk = DS * Math.pow(R, k) * S;
      // the top lifts off when the doll is opened, and fades; it comes back on when the dolls line up
      const op = k < N - 1 ? ramp(t, opens[k] ?? 1e9, 0.9, E.outBack) * (1 - rk) : 0;
      const topF = k < N - 1 ? Math.max(1 - ramp(t, (opens[k] ?? 1e9) + 1.0, 0.6), rk) : 1;
      // an outer doll fades once the dive passes it (its rim leaves the frame)
      const lowF = Math.max(1 - ramp(z, k + 0.42, 0.14, E.linear), rk);
      const hot = Math.abs(z - k) < 0.35 && rk < 0.5;
      const answered = t >= [T.four, T.three, T.two, T.me][k];
      const x = lerp(PX, rowX[k], rk), y = CH + Math.sin(Math.PI * rk) * 0.5 * (k > 0 ? 1 : 0);
      d.set({ x, y, z: PZ, s: sk, open: op, topFade: topF, lowFade: lowF, ry: lerp(-0.25, 0.1, ramp(t, 0, 4)) * (1 - rk), glow: hot ? 0.25 : 0,
        ring: hot ? 1 : rk > 0.9 ? 1 : 0, ringColor: answered ? P.found : P.coral });
      pin(W, valPills[k], [x, CH + DOLL_H * sk + 0.18, PZ], rk > 0.6 ? win(t, T.nobody + 0.9 + (3 - k) * 0.15, T.idea + 1, 0.3) : 0, { refDist: 4 });
      text(valPills[k], String(said[N - 1 - k]));
    });
    // "how many in this one?": the same question, asked of each smaller doll
    hud(qPill, 960, 150, win(t, T.same, T.again2 + 1.4, 0.3), { ax: -50, ay: 0 });
    // the tiniest doll knows its answer without asking anybody
    text(solo, `just me: ${mono("1", P.foundInk, 72)}`);
    pin(W, solo, [PX + 0.42, CH + 0.62, PZ], win(t, T.me, T.up + 0.6, 0.3), { refDist: 2.4, ax: 0 });
    // the answers stack up in the right column, newest on top (the tiniest at the bottom)
    const lines = [`just me: ${mono(said[0], P.foundInk, 72)}`, ...said.slice(1).map((v, i) => `1 + ${said[i]} = ${mono(v, P.foundInk, 72)}`)];
    const when = [T.up, T.two, T.three, T.four];
    lines.forEach((l, i) => {
      text(rows[i], box(P, `<span style="font-size:52px;font-weight:650;color:${P.ink}">${l}</span>`, { edge: i === 3 && t >= T.four ? P.found : P.rule, pad: "4px 30px" }));
      hud(rows[i], 1650, 820 - i * 128, win(t, when[i], T.nobody + 0.4, 0.3), { ax: -50, ay: -50, scale: lerp(0.9, 1, ramp(t, when[i], 0.5, E.outBack)) });
    });
    text(head, cap("each doll says", P.ink2, 32));
    hud(head, 1650, 820 - 4 * 128 + 50, win(t, T.up, T.nobody + 0.4, 0.3), { ax: -50, ay: -50 });
    // the click sentence (mentalModel.click), docked bottom centre
    const parts = [["Solve one step.", T.solve], ["Trust the smaller call.", T.trust], ["Make sure it stops.", T.stops]];
    text(click, box(P, parts.map(([s, k], i) => `<span style="font-size:54px;font-weight:700;color:${i === 2 ? P.foundInk : P.ink};opacity:${t >= k ? 1 : 0.18}">${s}</span>`).join(`<span style="display:inline-block;width:26px"></span>`), { edge: P.coral, bw: 3 }));
    hud(click, 960, 905, win(t, T.solve - 0.3, 1e9, 0.4), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
