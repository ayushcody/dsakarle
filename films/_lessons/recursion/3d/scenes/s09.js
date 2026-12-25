// s09 "Three traps" (dusk, lanterns on). 1: no base case: dolls inside dolls forever (an endless dive, no tiniest doll),
// the note tower grows and topples: stack overflow (Python stops at about 1,000 calls by default: RecursionError); fix:
// a base case, checked first. 2: a base case never reached: the doll opens on a doll just as big; fix: a smaller doll.
// 3: no unchoose: the path keeps 3, so the answer after [1, 2, 3] comes out [1, 2, 3] again instead of [1, 2]
// (code/examples.json "dirty"); fix: unchoose takes 3 back off.
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, pill, text, tile } from "./lib.js";
import { setup, stall, doll, paintOf, lantern, cast, box, cap, mono, note, CH, DOLL_H } from "./fair.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const st = stall(W);
  const { ta, ar } = cast(W); lantern(ta, true); lantern(ar, true);
  const R = 0.72, DS = 0.5, PX = -0.6, PZ = 0.1;
  const ring8 = [...Array(8)].map((_, k) => doll(W, paintOf(W, k)));          // the endless set: every doll opens
  const twin = [doll(W, paintOf(W, 0)), doll(W, paintOf(W, 0)), doll(W, paintOf(W, 1))];
  const NT = 16, TXx = 0.75, TZ = 0.15, tower = [...Array(NT)].map((_, i) => note(W, "", { w: 0.9, h: 0.12, d: 0.55 }));
  const path = D.nums.map((v) => tile(W, String(v), { w: 0.62, h: 0.62, d: 0.45, size: 64 }));
  const trap = tag(W, "", { size: 44 }), fix = tag(W, "", { size: 44 }), side = tag(W, "", { size: 44 });
  const so = pill(W, "stack overflow", { size: 56, weight: 700, color: P.error, style: `border:3px solid ${P.error}` });

  const T = { tara: c("tara", 2), nobase: c("nobase", 6), grows: c("grows", 9), crash: c("crash", 11), so: c("so", 13), py: c("py", 15), fix1: c("fix1", 19),
    t2: c("t2", 23), same: c("same", 27), nothing: c("nothing", 29), fix2: c("fix2", 32),
    t3: c("t3", 37), never: c("never", 40), should: c("should", 42), got: c("got", 44), fix3: c("fix3", 47) };
  const part = (t) => (t < T.t2 - 0.4 ? 0 : t < T.t3 - 0.4 ? 1 : 2);
  const cam = camRig([
    { t: 0, pos: [-0.3, 2.2, 5.6], look: [-0.3, 1.6, 0.3] },
    { t: T.t2 - 0.6, pos: [-0.3, 1.95, 3.9], look: [-0.3, 1.45, PZ], d: 1.6 },
    { t: T.t3 - 0.6, pos: [0.0, 2.05, 4.6], look: [0.0, 1.35, PZ], d: 1.6 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 1, dusk: 1, aperture: 0.0024, bloom: 0.45, fillAt: [0, 4, 5] });
    back.set(t, { glow: 0.9, dark: 0.1 });
    st.set(t, { lamps: 1 });
    const p = part(t);
    ta.set({ x: -2.3, z: 1.3, scale: 1.6, face: 1, refDist: 5, nameOp: win(t, 0.2, T.nobase + 1, 0.4), fade: p === 0 ? 1 : 0, glow: 0.8, hop: 0.08 * Math.max(0, Math.sin((t - T.tara) * 6)) * win(t, T.tara, T.tara + 2, 0.2) });
    ar.set({ x: 3.6, z: -0.9, y: 0.45, scale: 1.8, face: -1, refDist: 5, nameOp: 0, fade: 1, glow: 0.8 });

    // trap 1: the endless dive (no tiniest doll). Depth runs on until the crash, then holds.
    const zz = p === 0 ? Math.max(0, Math.min(t, T.crash + 0.5) - 0.4) * 0.55 : 0, base = Math.floor(zz), fr = zz - base;
    ring8.forEach((d, k) => {
      const j = (((k - base) % 8) + 8) % 8;                     // slot 0 = the outer doll in view
      const on = p === 0 && j < 4;
      const s = DS * Math.pow(R, j - fr);
      d.set({ x: PX, y: CH, z: PZ, s, fade: on ? 1 : 0, open: j === 0 ? 1 : j === 1 ? clamp(fr * 2) : 0, topFade: j === 0 ? 0 : j === 1 ? 1 - clamp(fr * 2 - 1) : 1,
        lowFade: j === 0 ? 1 - clamp((fr - 0.42) / 0.16) : 1, ring: j === 1 && on ? 1 : 0, ringColor: t >= T.crash ? P.error : P.coral, ry: 0.2 });
    });
    // the note tower: one note per call; it sways, turns red and topples at the crash
    const nOn = Math.min(NT, Math.floor(zz * 3) + 1), fall = ramp(t, T.crash, 1.2, E.in), red = clamp((nOn - 8) / 8);
    tower.forEach((n, i) => {
      const sway = Math.sin(t * 3 + i * 0.3) * 0.015 * i * red;
      const h = 0.135 * i;
      const x = TXx + sway + Math.sin(fall * 1.3) * h * 1.0 + fall * i * 0.04, y = CH + 0.01 + Math.cos(fall * 1.3) * h;
      n.set({ x, y: Math.max(fall > 0.5 ? 0 : CH, y), z: TZ, rz: -fall * 1.3 + sway, fade: (i < nOn ? 1 : 0) * (p === 0 ? 1 : 0), tint: P.error, tintK: red * 0.6, strip: red > 0.5 ? P.error : P.ink3, refDist: 5 });
    });
    pin(W, so, [TXx, CH + 2.4, TZ], win(t, T.so - 0.1, T.t2 - 0.5, 0.3), { refDist: 5 });
    // trap 2: the doll opens on a doll just as big (nothing shrinks); fix: the smaller doll
    const o2 = ramp(t, T.same - 0.4, 0.9, E.outBack), fixed2 = ramp(t, T.fix2, 0.8, E.inOut);
    twin[0].set({ x: PX + 0.2, y: CH, z: PZ, s: DS, fade: p === 1 ? 1 : 0, open: o2, topFade: 1 - ramp(t, T.same + 0.8, 0.5), ring: win(t, T.same, 1e9, 0.3), ringColor: fixed2 > 0.5 ? P.found : P.error });
    twin[1].set({ x: PX + 0.2 + o2 * 0.95, y: CH, z: PZ + 0.1, s: DS, fade: p === 1 ? o2 * (1 - fixed2) : 0, ring: o2, ringColor: P.error });
    twin[2].set({ x: PX + 0.2 + 0.95, y: CH, z: PZ + 0.1, s: DS * R, fade: p === 1 ? fixed2 : 0, ring: fixed2, ringColor: P.found });
    // trap 3: the path keeps 3
    const back3 = ramp(t, T.fix3 + 0.3, 0.8, E.inOut);
    path.forEach((tl, i) => {
      const k = ramp(t, T.t3 - 0.2 + i * 0.25, 0.5, E.outBack);
      const stuck = i === 2 && t >= T.got && back3 < 0.5;
      tl.set({ x: -0.75 + i * 0.75 + (i === 2 ? back3 * 0.9 : 0), y: CH, z: PZ, lift: i === 2 ? Math.sin(Math.PI * back3) * 0.5 : 0, fade: (p === 2 ? 1 : 0) * clamp(k * 1.4) * (i === 2 ? 1 - ramp(t, T.fix3 + 1.1, 0.4) : 1), scale: lerp(0.5, 1, k),
        tint: stuck ? P.error : (dark ? "#8C7A62" : "#C9B79A"), tintK: stuck ? 0.4 : 0.6, edge: stuck ? P.error : undefined, color: stuck ? P.error : P.ink, refDist: 3.8 });
    });

    // docked text: the trap's name (top), the fix (bottom), a detail (right column)
    const names = [["1", "no base case"], ["2", "nothing gets smaller"], ["3", "no unchoose"]];
    text(trap, box(P, `<span style="font-size:30px;font-weight:650;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3};margin-right:16px">trap ${names[p][0]}</span><span style="font-size:54px;font-weight:700;color:${P.error}">${names[p][1]}</span>`, { edge: P.error }));
    hud(trap, 960, 132, win(t, T.nobase - 0.2, 1e9, 0.3) * (1 - win(t, T.t2 - 0.45, T.t2 - 0.35, 0.05)) * (1 - win(t, T.t3 - 0.45, T.t3 - 0.35, 0.05)), { ax: -50, ay: 0 });
    const fixes = [[T.fix1, `fix: a ${mono("base case", P.foundInk, 56)}, checked first`], [T.fix2, `fix: call it on ${mono("something smaller", P.foundInk, 56)}`], [T.fix3, `fix: ${mono("unchoose", P.foundInk, 56)} takes ${mono("3", P.foundInk, 72)} back off`]];
    text(fix, box(P, `<span style="font-size:52px;font-weight:650;color:${P.ink}">${fixes[p][1]}</span>`, { edge: P.found, bw: 3 }));
    hud(fix, 960, 940, win(t, fixes[p][0], [T.t2, T.t3, 1e9][p] - 0.45, 0.3), { ax: -50, ay: -50 });
    const calls = Math.min(D.pythonLimit, Math.round(Math.pow(clamp((t - T.grows) / Math.max(1, T.py - T.grows)), 2) * D.pythonLimit));
    const sideHtml = p === 0 ? `${cap("calls on the stack", P.ink3, 30)}${mono(t >= T.py ? "≈ 1,000" : calls.toLocaleString("en-US"), t >= T.py ? P.error : P.ink, 80)}<div style="font-size:44px;color:${P.error};opacity:${t >= T.py ? 1 : 0}">Python: RecursionError</div>`
      : p === 1 ? `${mono("count(doll)", P.ink, 56)}<div style="font-size:44px;color:${P.ink2}">asks</div>${mono(t >= T.fix2 ? "count(inner)" : "count(doll)", t >= T.fix2 ? P.foundInk : P.error, 56)}`
      : `${cap("next answer", P.ink3, 30)}<div style="font-size:44px;color:${P.ink2}">should be ${mono("[1, 2]", P.foundInk, 60)}</div><div style="font-size:44px;color:${P.ink2};opacity:${t >= T.got ? 1 : 0}">got ${mono("[1, 2, 3]", P.error, 60)}</div>`;
    text(side, box(P, sideHtml, { edge: p === 0 && t >= T.py ? P.error : P.rule, pad: "12px 34px" }));
    const sideOn = p === 0 ? win(t, T.grows, T.t2 - 0.5, 0.3) : p === 1 ? win(t, T.same, T.t3 - 0.5, 0.3) : win(t, T.should, 1e9, 0.3);
    hud(side, 1640, 460, sideOn, { ax: -50, ay: -50 });
  }
  return { W, frame };
}
