// s11 "Back in the village": evening, windows and lanterns lit, the friendship threads glowing with their hours.
// Three recap lines and the three tool cards from the satchel. Self-test (data.js selftest, trace frames 21-22): the
// Stage grid with 1,2 = 3 (coral, popped) and its new neighbour 2,2 blank with '?'; after the held pause, 2,2 stamps 4
// (found green), '3 + 1 = 4'. End card: 'Step through it yourself', Stage track 'BFS on a grid'.
import { E, ramp, win, lerp, clamp, camRig, tag, hud, text } from "./lib.js";
import { setup, meadow, villageMap, stageGrid, tools, docked, cardHtml, dark } from "./valley.js";
import D from "./data.js";

const LINES = [["l1", "Next off the to-do pile, never twice"], ["l2", "Queue: rings, fewest steps"], ["l3", "Stack: dive deep, then back up"]];
const ST = D.selftest, F21 = D.bfs.frames[21], F22 = D.bfs.frames[22];

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 58 });
  const theme = ctx.theme;
  const mw = meadow(W, { laneZ: 4.4 });
  const V = villageMap(W, D.rumour, { lantern: true });
  const G = stageGrid(W, D.bfs.rows, { cs: 1.25, cx: -0.6, cz: 6.4, size: 60 });
  const tl = tools(W);
  const lines = LINES.map(([, s], i) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:22px">${i + 1}</span>${s}`, { size: 50, weight: 600, color: P.ink, style: `background:${theme === "dark" ? "rgba(18,17,16,.82)" : "rgba(250,250,249,.92)"};padding:8px 22px;border-radius:14px` }));
  const q = docked(W), eq = docked(W);
  const end = tag(W, "", { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40 });

  const test = c("test", 16), ans = c("ans", 24), turn = c("turn", 28);
  const cam = camRig([
    { t: 0, pos: [-0.8, 9.0, 16.4], look: [-0.8, 0.4, -1.0] },
    { t: 0.1, pos: [-0.8, 8.6, 15.4], look: [-0.8, 0.4, -1.0], d: test },
    { t: test - 0.6, pos: [-0.6, 8.4, 13.4], look: [-0.6, 0, 5.2], d: 2.0 },
    { t: turn - 0.5, pos: [-0.8, 9.4, 17.0], look: [-0.8, 0.4, 0.0], d: 2.4 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const eve = ramp(t, 0.1, 5, E.inOutSine);
    W.mood({ sun: lerp(0.8, 1, eve), storm: 0.25 * eve, aperture: 0.0005, bloom: 0.55 }); bd.set(t, { cloudFade: 0.5, dark: 0.2 * eve, glow: 0.6 + 0.4 * eve });
    mw.set({});
    const all = D.rumour.hour.map(() => 1);
    V.set({ heard: all, badges: all.map(() => 1 - ramp(t, test - 1, 0.4)), hour: D.rumour.hour, starter: 0, lit: Object.fromEntries(D.rumour.edges.map((_, e) => [e, 0.6])), glow: 0.4 + 0.6 * eve, refDist: 14, halo: 0.5,
      hop: D.rumour.hour.map((_, i) => (i === D.rumour.tara ? 0.13 * Math.max(0, Math.sin((t - test) * 7)) * win(t, test, test + 1.4, 0.2) : 0)) });
    LINES.forEach(([k], i) => hud(lines[i], 96, 150 + i * 92, win(t, c(k, 1e9), test - 0.6, 0.4)));
    tl(t, [-10, -10, -10], { always: true, op: 1 - ramp(t, turn, 0.4) });
    // self-test
    const done = t >= ans;
    const vals = (done ? F22 : F21).rows.map((r) => r.map((v) => v));
    if (!done) vals[2][2] = "?";
    const tint = { [ST.cell]: P.coral }; if (done) tint[ST.next] = P.found;
    G.set({ vals, tint, fade: win(t, test - 0.8, turn - 0.2, 0.5), refDist: 12, digits: 0, rings: [{ key: ST.cell, color: P.coral }, { key: ST.next, color: done ? P.found : P.indigo }],
      labelColor: { [ST.next]: dark(W) ? "#FFFFFF" : done ? P.foundInk : P.indigo }, lift: { [ST.next]: 0.35 * Math.sin(Math.PI * clamp((t - ans) / 0.5)) } });
    q(cardHtml(P, `<div style="font-size:30px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3}">self-test</div><div style="font-size:54px;font-weight:650;color:${P.ink}">Popped at <span style="color:${P.coralInk}">${ST.d}</span>: its new neighbour gets?</div><div style="font-size:44px;color:${done ? P.foundInk : P.coralInk}">${done ? `${ST.answer}: one step further` : `<span style="opacity:${win(t, c("q", test + 1.5) + 1.0, ans, 0.3).toFixed(2)}">pause and work it out</span>`}</div>`, { edge: done ? P.found : P.coral }), 960, 128, win(t, test, turn - 0.3, 0.4));
    eq(cardHtml(P, `<div style="font-family:'JetBrains Mono',monospace;font-size:60px;font-weight:700;color:${P.ink}">${ST.d} + 1 = <span style="color:${P.foundInk}">${ST.answer}</span></div>`, { edge: P.found }), 1560, 560, win(t, c("plus", ans + 1), turn - 0.3, 0.4));
    // end card
    const endK = ramp(t, turn, 0.7);
    text(end, `<div style="text-align:center;background:${theme === "dark" ? "rgba(18,17,16,.86)" : "rgba(250,250,249,.92)"};padding:40px 90px;border-radius:28px;box-shadow:0 24px 70px rgba(0,0,0,.22)"><div style="font-size:112px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
      <div style="font-size:52px;color:${P.ink};margin-top:10px">Step through it yourself</div>
      <div style="display:inline-block;margin-top:26px;background:${P.raised};border:3px solid ${P.teal};border-radius:16px;padding:12px 34px;font-size:46px;font-weight:650;color:${P.ink}">Stage track: <span style="color:${P.teal}">BFS on a grid</span></div></div>`);
    hud(end, 960, 520, endK, { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, turn, 0.7, E.out)) });
    hud(mark, 1824, 1010, endK, { ax: -100, ay: -100 });
  }
  return { W, frame };
}
