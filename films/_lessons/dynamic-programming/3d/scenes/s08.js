// s08 "Slow vs smart": on a slate board propped against the fort wall, the work for n stairs is drawn as three lines
// (code/examples.json "series"): plain recursion (error red) shoots off the top of the board, the memo (amber) and the
// table (found green) grow in straight lines. The counter card docks at the top: 10 stairs -> 177 calls / 19 calls /
// 11 cells; then 40 stairs -> 331,160,281 / 79 / 41. Big O lands in plain words at the bottom.
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, pill, text, line } from "./lib.js";
import { THREE } from "./lib.js";
import { setup, fort, cast, lantern, box, cap, mono, isDark } from "./fort.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const F = fort(W);
  const { ar } = cast(W); lantern(ar, dark);
  // the board: a dark slate in a wooden frame, on two legs
  const BX = -0.6, BY = 2.75, BZ = 1.6, BW = 9.6, BH = 4.6;
  const slate = new THREE.Mesh(new THREE.BoxGeometry(BW, BH, 0.12), new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#3E4B47" : "#56675F"), roughness: 0.95 }));
  slate.position.set(BX, BY, BZ); slate.castShadow = slate.receiveShadow = true; W.scene.add(slate);
  const wood = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#7A5A40" : "#8C6646"), roughness: 0.8 });
  [[0, BH / 2 + 0.08, BW + 0.3, 0.18], [0, -BH / 2 - 0.08, BW + 0.3, 0.18], [-BW / 2 - 0.08, 0, 0.18, BH + 0.3], [BW / 2 + 0.08, 0, 0.18, BH + 0.3]].forEach(([x, y, w, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.2), wood); m.position.set(BX + x, BY + y, BZ); m.castShadow = true; W.scene.add(m); });
  [-1, 1].forEach((s) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, BY - BH / 2, 0.16), wood); m.position.set(BX + s * (BW / 2 - 0.6), (BY - BH / 2) / 2, BZ); W.scene.add(m); });
  // the plot: n 0..40 across, work 0..200 up (anything above flies off the board)
  const X0 = BX - BW / 2 + 0.7, X1 = BX + BW / 2 - 0.5, Y0 = BY - BH / 2 + 0.55, Y1 = BY + BH / 2 - 0.35, VMAX = 200, ZP = BZ + 0.08;
  const px = (n) => lerp(X0, X1, n / 40), py = (v) => lerp(Y0, Y1, v / VMAX);
  const chalk = dark ? "#D8D2C6" : "#E8E2D6";
  const axY = line(W, [[X0, Y1 + 0.1, ZP], [X0, (Y0 + Y1) / 2, ZP], [X0, Y0, ZP]], { color: chalk, r: 0.025, seg: 40 }), axX = line(W, [[X0, Y0, ZP], [(X0 + X1) / 2, Y0, ZP], [X1 + 0.15, Y0, ZP]], { color: chalk, r: 0.025, seg: 40 });
  const S = D.series;
  const plainPts = S.n.filter((n) => n <= 11).map((n) => [px(n), py(S.plain[n]), ZP + 0.02]);
  const memoPts = S.n.map((n) => [px(n), py(S.memo[n]), ZP + 0.02]), cellPts = S.n.map((n) => [px(n), py(S.cells[n]), ZP + 0.03]);
  const Lp = line(W, plainPts, { color: P.error, r: 0.05, seg: 200 }), Lm = line(W, memoPts, { color: P.amber, r: 0.045, seg: 200 }), Lc = line(W, cellPts, { color: P.found, r: 0.05, seg: 200 });
  const t10 = pill(W, `<span style="font-family:'JetBrains Mono',monospace">10</span>`, { size: 44, weight: 700, color: P.ink }), t40 = pill(W, `<span style="font-family:'JetBrains Mono',monospace">40</span>`, { size: 44, weight: 700, color: P.ink });
  const xl = pill(W, "stairs →", { size: 44, weight: 650, color: P.ink2 });
  const boom = pill(W, "explodes ↑", { size: 48, weight: 700, color: P.error, style: `border:3px solid ${P.error}` });
  const cnt = tag(W, "", { size: 44 }), bigo = tag(W, "", { size: 44 });
  const T = { how: c("how", 1), plain: c("plain", 3), memo: c("memo", 7), n19: c("n19", 10.5), table: c("table", 12), forty: c("forty", 17.5), p40: c("p40", 19.5), m40: c("m40", 23), t40: c("t40", 25), exp: c("exp", 27.5), line: c("line", 30), bigo: c("bigo", 31.5), cell: c("cell", 33.5) };
  const cam = camRig([
    { t: 0, pos: [BX - 1.2, BY + 0.4, BZ + 9.6], look: [BX - 0.8, BY - 0.3, BZ] },
    { t: 0.05, pos: [BX - 0.2, BY + 0.2, BZ + 11.2], look: [BX - 0.1, BY - 0.45, BZ], d: 3 },
  ]);
  const at10 = (k) => 10 * clamp(k), at40 = (k) => lerp(10, 40, clamp(k));

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.65, dusk: 0.45, aperture: 0.0008, bloom: 0.4 });
    back.set(t, { glow: dark ? 0.7 : 0.1, cloudFade: 0.6 });
    F.set(t, { torches: dark ? 1 : 0.35 });
    ar.set({ x: BX + BW / 2 + 1.0, y: 0, z: BZ + 0.6, scale: 1.5, face: -1, refDist: 8, nameOp: 0 });
    axY.draw(ramp(t, 0.1, 0.6), 1); axX.draw(ramp(t, 0.4, 0.6), 1);
    // lines draw to n = 10 on their words, then on to n = 40
    const nP = at10(ramp(t, T.plain, 1.2)) + (t >= T.p40 ? ramp(t, T.p40, 1.0) * 1.2 : 0);
    const nM = t < T.forty ? at10(ramp(t, T.memo, 1.2)) : at40(ramp(t, T.m40, 1.4));
    const nC = t < T.forty ? at10(ramp(t, T.table, 1.2)) : at40(ramp(t, T.t40, 1.4));
    Lp.draw(clamp(nP / 11), t >= T.plain ? 1 : 0); Lm.draw(nM / 40, t >= T.memo ? 1 : 0); Lc.draw(nC / 40, t >= T.table ? 1 : 0);
    pin(W, t10, [px(10), Y0 - 0.32, ZP], ramp(t, T.plain, 0.4), { refDist: 10 });
    pin(W, t40, [px(40), Y0 - 0.32, ZP], ramp(t, T.forty, 0.4), { refDist: 10 });
    pin(W, xl, [px(25), Y0 - 0.32, ZP], ramp(t, T.plain, 0.4), { refDist: 10 });
    pin(W, boom, [px(11) + 0.5, Y1 - 0.25, ZP + 0.2], win(t, T.p40 + 0.6, 1e9, 0.3), { refDist: 10, ax: 0 });
    // the counter card: three columns, coloured like the lines
    const big = t >= T.forty, n = big ? 40 : 10, C = big ? D.calls.n40 : D.calls.n10;
    const col = (head, v, unit, color, on) => `<div style="text-align:center;opacity:${on ? 1 : 0}">${cap(head, color, 30)}${mono(Number(v).toLocaleString("en-US"), color, 72)}<div style="font-size:44px;color:${P.ink2}">${unit}</div></div>`;
    const onP = big ? t >= T.p40 : t >= T.plain + 0.8, onM = big ? t >= T.m40 : t >= T.n19, onC = big ? t >= T.t40 : t >= T.table + 0.6;
    text(cnt, box(P, `<div style="font-size:48px;font-weight:700;color:${P.ink};margin-bottom:6px">${mono(n, P.coralInk, 60)} stairs</div><div style="display:flex;gap:56px;justify-content:center">${col("plain recursion", C.plain, "calls", P.error, onP)}${col("with a memo", C.memo, "calls", P.amberInk, onM)}${col("the table", C.cells, "cells", P.foundInk, onC)}</div>`, { pad: "12px 44px" }));
    hud(cnt, 1150, 112, win(t, T.how, 1e9, 0.3), { ax: -50, ay: 0 });
    text(bigo, box(P, `<span style="font-size:52px;font-weight:650;color:${P.error}">plain: explodes</span><span style="display:inline-block;width:40px"></span><span style="font-size:52px;font-weight:650;color:${P.foundInk};opacity:${t >= T.line ? 1 : 0}">table: ${mono("O(n)", P.foundInk, 60)} time</span>`, { edge: P.coral, bw: 3 }));
    hud(bigo, 960, 990, win(t, T.exp, 1e9, 0.3), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
