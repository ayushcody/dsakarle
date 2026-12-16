// s07 "Rows and columns" (Stage track paths, data/paths/trace.json, 3 x 4): inside the fort, the courtyard is paved
// in a 3 x 4 grid of flagstones, the gate at the top-left and the well past the bottom-right. Arjun may only walk right
// or down. The top row and left column fill with 1 (straight along the edge); then row by row each stone = the stone
// above + the stone to its left: 2, 3, 4, then 3, 6, and the last stone reads 4 and 6: 10 (code/examples.json "paths").
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, pill, text, line } from "./lib.js";
import { setup, courtyard, cast, lantern, box, cap, mono, CT, ctX, ctZ } from "./fort.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const C = courtyard(W);
  const { ta, ar } = cast(W); lantern(ta, dark); lantern(ar, dark);
  const PA = D.paths, G = PA.grid;
  const form = tag(W, "", { size: 44 }), dims = tag(W, "", { size: 44 });
  const rt = pill(W, "right →", { size: 48, weight: 700, color: P.ink }), dn = pill(W, "down ↓", { size: 48, weight: 700, color: P.ink });
  const ab = pill(W, "above", { size: 44, weight: 650, color: P.amberInk, style: `border:3px solid ${P.amber}` }), lf = pill(W, "left", { size: 44, weight: 650, color: P.amberInk, style: `border:3px solid ${P.amber}` });
  const arc = (r0, c0, r1, c1) => { const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push([lerp(ctX(c0), ctX(c1), u), 0.35 + Math.sin(Math.PI * u) * 0.6, lerp(ctZ(r0), ctZ(r1), u)]); } return pts; };
  // arcs into each inner cell, from above and from the left
  const inner = PA.order.map(([r, cc]) => ({ r, c: cc, up: line(W, arc(r - 1, cc, r, cc), { color: P.amber, r: 0.05 }), left: line(W, arc(r, cc - 1, r, cc), { color: P.amber, r: 0.05 }) }));
  const T = { rd: c("rd", 1.5), how: c("how", 4), two: c("two", 7.5), grid: c("grid", 10), edge: c("edge", 13), straight: c("straight", 17), other: c("other", 20), left: c("left", 23), row: c("row", 26),
    r2a: c("r2a", 29), r2b: c("r2b", 30), last: c("last", 33), six: c("six", 35), ten: c("ten", 37), well: c("well", 38.5), once: c("once", 40.5) };
  // fill times of the six inner stones (trace order): 2, 3, 4 on "Row by row", then 3, 6; the last one on "So it holds ten"
  const fillT = [T.row + 0.7, T.row + 1.3, T.row + 1.9, T.r2a + 0.1, T.r2b + 0.1, T.ten];
  const lookT = fillT.map((_, k) => (k === 0 ? T.other : k === fillT.length - 1 ? T.last : fillT[k - 1] + 0.2));
  const cam = camRig([
    { t: 0, pos: [ctX(0) - 1.0, 3.4, ctZ(0) + 4.2], look: [ctX(0), 0.6, ctZ(0) - 0.6] },
    { t: 0.05, pos: [ctX(0) - 0.6, 3.8, ctZ(0) + 4.8], look: [ctX(0) + 0.2, 0.6, ctZ(0) - 0.4], d: 3 },
    { t: T.two - 0.4, pos: [0.3, 10.4, 9.0], look: [0.3, 0, -0.6], d: 2.6 },
    { t: T.last - 0.4, pos: [ctX(2.2), 8.6, ctZ(2) + 6.8], look: [ctX(2), 0, ctZ(0.6)], d: 2.0 },
    { t: T.well, pos: [0.8, 10.2, 9.2], look: [0.6, 0, -0.6], d: 2.2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.55, dusk: 0.3, aperture: 0.0008, bloom: 0.4 });
    back.set(t, { glow: dark ? 0.6 : 0.05, cloudFade: 0.6 });
    // which inner stone is being worked on now
    let cur = -1, filled = -1;
    for (let k = 0; k < inner.length; k++) { if (t >= lookT[k]) cur = k; if (t >= fillT[k]) filled = k; }
    if (t >= T.well) cur = -1;
    const vals = [], tint = [], tintK = [], edge = [], col = [], lit = [];
    for (let r = 0; r < CT.rows; r++) {
      vals.push([]); tint.push([]); tintK.push([]); edge.push([]); col.push([]); lit.push([]);
      for (let cc = 0; cc < CT.cols; cc++) {
        const isEdge = r === 0 || cc === 0;
        const ek = isEdge ? (t >= T.edge + 0.25 * (r + cc)) : false;
        const k = PA.order.findIndex(([rr, c2]) => rr === r && c2 === cc);
        const on = isEdge ? ek : k <= filled;
        vals[r].push(on ? G[r][cc] : null);
        let role = null;
        if (isEdge && t >= T.edge && t < T.other) role = "found";
        if (cur >= 0) { const [fr, fc] = PA.order[cur]; if (r === fr && cc === fc) role = "focus"; else if ((r === fr - 1 && cc === fc) || (r === fr && cc === fc - 1)) role = "compare"; }
        if (t >= T.well && r === CT.rows - 1 && cc === CT.cols - 1) role = "found";
        const rc = role === "focus" ? P.coral : role === "compare" ? P.amber : role === "found" ? P.found : null;
        tint[r].push(rc); tintK[r].push(rc ? 0.42 : 0); edge[r].push(rc ?? P.edge); col[r].push(role === "focus" ? P.coralInk : role === "compare" ? P.amberInk : role === "found" ? P.foundInk : P.ink);
        lit[r].push(role === "found" && t >= T.well ? 1 : 0);
      }
    }
    C.set(t, { vals, tint, tintK, plaqueEdge: edge, plaqueColor: col, lit, refDist: 9.5 });
    inner.forEach((q, k) => { const on = k === cur; const kk = on ? ramp(t, lookT[k], 0.4) : 0; q.up.draw(kk, on ? 1 : 0); q.left.draw(kk, on ? 1 : 0); });
    if (cur >= 0) {
      const [fr, fc] = PA.order[cur];
      pin(W, ab, [ctX(fc) + 0.55, 0.9, ctZ(fr - 1) + 0.45], win(t, T.other, T.row, 0.3) + win(t, T.last, T.ten, 0.3), { refDist: 9.5, ax: 0 });
      pin(W, lf, [ctX(fc - 1), 0.9, ctZ(fr) - 0.55], win(t, T.left - 0.4, T.row, 0.3) + win(t, T.six - 0.2, T.ten, 0.3), { refDist: 9.5 });
    } else { ab.style.opacity = 0; lf.style.opacity = 0; }
    // Arjun at the gate stone; Tara by the well
    const arHop = 0.1 * Math.max(0, Math.sin((t - T.rd) * 6)) * win(t, T.rd, T.how + 1, 0.2);
    ar.set({ x: ctX(0), y: 0.16, z: ctZ(0) - 0.35, scale: 1.45, face: 1, hop: arHop, refDist: 6, nameOp: win(t, 0.3, T.two, 0.4), fade: 1 - ramp(t, T.two - 0.7, 0.5) });
    ta.set({ x: ctX(3) + 2.05, y: 0, z: ctZ(2) - 0.9, scale: 1.45, face: -1, refDist: 8, nameOp: 0 });
    pin(W, rt, [ctX(0) + 1.1, 1.7, ctZ(0) - 0.2], win(t, T.rd, T.two, 0.3), { refDist: 6, ax: 0 });
    pin(W, dn, [ctX(0) + 0.75, 0.5, ctZ(0) + 1.05], win(t, T.rd + 0.7, T.two, 0.3), { refDist: 6, ax: 0 });
    text(dims, box(P, `<span style="font-size:52px;font-weight:650;color:${P.ink}">${mono(PA.m, P.ink, 64)} rows × ${mono(PA.n, P.ink, 64)} columns</span>`));
    hud(dims, 960, 140, win(t, T.grid, T.other - 0.2, 0.3), { ax: -50, ay: 0 });
    let fm = `<span style="font-size:52px;font-weight:650;color:${P.ink}">stone <span style="color:${P.ink2}">=</span> <span style="color:${P.amberInk}">above</span> <span style="color:${P.ink2}">+</span> <span style="color:${P.amberInk}">left</span></span>`;
    if (cur >= 0 && t >= T.row) {
      const [fr, fc, up, left, v] = PA.order[cur];
      fm = `${mono(up, P.amberInk, 72)} ${mono("+", P.ink2, 64)} ${mono(left, P.amberInk, 72)} ${mono("=", P.ink2, 64)} ${t >= fillT[cur] ? mono(v, cur === inner.length - 1 ? P.foundInk : P.ink, 80) : mono("?", P.coralInk, 72)}`;
    }
    if (t >= T.well) fm = `${mono(PA.result, P.foundInk, 88)} <span style="font-size:52px;font-weight:650;color:${P.ink}">routes to the well</span>`;
    text(form, box(P, fm, { edge: t >= T.well ? P.found : P.coral, bw: 3 }));
    hud(form, 960, 140, win(t, T.other, 1e9, 0.3), { ax: -50, ay: 0 });
  }
  return { W, frame };
}
