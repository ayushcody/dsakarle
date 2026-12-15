// run.js (knapsack short): the fort store room's upright sandstone shelf of 4 x 6 cubbies as the Stage's dp[i][w]
// table (rows: the first i items; columns: capacity w), the three crates and Tara's satchel; drawn from the real trace
// (data.js). shelf.set(t, f, since, s) shows trace frame f: skip (too heavy: the cell above copies down), look (the
// cell coral; skip reads the cell above, take reads the cell up and back by the item's weight, both amber with arcs),
// pick (the larger flashes in), base and done (found-green).
import { THREE, E, ramp, win, lerp, clamp, pin, pill, tag, text, line } from "./lib.js";
import { mono, plaque, isDark } from "./fort.js";
import D from "./data.js";

export const CW = 1.12, CH = 0.98, GAP = 0.1, TOP = 4.55, Z0 = 0;
export const cx = (w) => (w - 2.5) * (CW + GAP) + 0.6;
export const cy = (i) => TOP - i * (CH + GAP);
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: o.r ?? 0.85, transparent: true, emissive: new THREE.Color(o.e ?? "#000000"), emissiveIntensity: 0 });

export function shelf(W) {
  const P = W.P, g = new THREE.Group(); W.scene.add(g);
  const sand = isDark(W) ? "#9C7A55" : "#D0A271";
  const R = D.rowLabels.length, C = D.colLabels.length;
  // the frame of the shelf (dark wood) and one sandstone cubby face per cell
  const frame = new THREE.Mesh(new THREE.BoxGeometry(C * (CW + GAP) + 0.3, R * (CH + GAP) + 0.3, 0.5), std("#6B4A2E"));
  frame.position.set(cx(2.5), cy(1.5), Z0 - 0.3); frame.castShadow = frame.receiveShadow = true; g.add(frame);
  const cells = [];
  for (let i = 0; i < R; i++) for (let w = 0; w < C; w++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(CW, CH, 0.4), std(sand, { e: P.amber })); m.position.set(cx(w), cy(i), Z0); m.castShadow = m.receiveShadow = true; g.add(m); cells.push(m);
  }
  const legs = [-1, 1].map((sx) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.25, cy(R - 1) - CH / 2, 0.4), std("#5A3E26")); m.position.set(cx(2.5) + sx * (C * (CW + GAP) / 2 - 0.1), (cy(R - 1) - CH / 2) / 2, Z0 - 0.3); g.add(m); return m; });
  const tags = cells.map(() => tag(W, "", { size: 72 }));
  const colL = D.colLabels.map((s) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;font-size:46px;font-weight:700;color:${P.ink2}">${s}</span>`, { size: 46 }));
  const rowL = D.rowLabels.map((s) => pill(W, `<span style="font-family:'JetBrains Mono',monospace">${s}</span>`, { size: 44, weight: 700, color: P.ink2 }));
  const capL = pill(W, "capacity w →", { size: 44, weight: 650, color: P.ink3 });
  // arcs: for each look frame, skip (from above) and take (from up-and-back)
  const arcPts = (i0, w0, i1, w1, h) => { const pts = []; for (let k = 0; k <= 14; k++) { const u = k / 14; pts.push([lerp(cx(w0), cx(w1), u) + (w0 === w1 ? 0.3 : 0), lerp(cy(i0), cy(i1), u) + (w0 === w1 ? 0 : Math.sin(Math.PI * u) * h * 0.35), Z0 + 0.45 + Math.sin(Math.PI * u) * h]); } return pts; };
  const arcs = {};
  D.frames.forEach((fr) => { if (fr.at === "look") { const [i, w] = fr.cell, wt = fr.vars.wt; arcs[`${i},${w}`] = [line(W, arcPts(i - 1, w, i, w, 0.5), { color: P.amber, r: 0.05 }), line(W, arcPts(i - 1, w - wt, i, w, 0.9), { color: P.amber, r: 0.05 })]; } });
  const skipP = pill(W, "", { size: 36, weight: 650, color: P.amberInk, style: `border:3px solid ${P.amber}` }), takeP = pill(W, "", { size: 36, weight: 650, color: P.amberInk, style: `border:3px solid ${P.amber}` });
  const mats = [frame.material, ...cells.map((m) => m.material), ...legs.map((m) => m.material)];
  const base = new THREE.Color(sand), tmp = new THREE.Color();
  return {
    arcPts, cells,
    /** s: { fade, idxOp, plaqueOp, found: [[i, w]] extra found cells, pillOp, refDist } */
    set(t, f, since, s = {}) {
      const fr = D.frames[Math.max(0, f)], at = fr.at, rows = fr.rows, fade = s.fade ?? 1;
      mats.forEach((m) => (m.opacity = fade)); g.visible = fade > 0.01;
      const is = (list, i, w) => list.some(([a, b]) => a === i && b === w);
      const cell = fr.cell;
      for (let i = 0; i < R; i++) for (let w = 0; w < C; w++) {
        const k = i * C + w;
        let r = null;
        if (at === "base" && is(fr.changed, i, w)) r = P.found;
        if (["look", "pick", "skip"].includes(at) && cell && cell[0] === i && cell[1] === w) r = P.coral;
        if ((at === "look" || at === "skip") && is(fr.compare, i, w)) r = P.amber;
        if (is(fr.found, i, w) || is(s.found ?? [], i, w)) r = P.found;
        tmp.copy(base); if (r) tmp.lerp(new THREE.Color(r), 0.42); cells[k].material.color.copy(tmp);
        const fresh = (at === "pick" || at === "skip") && is(fr.changed, i, w);
        cells[k].material.emissiveIntensity = 0.4 * Math.max(fresh ? 1 - ramp(since, 0.15, 0.7) : 0, r === P.found ? 0.5 : 0);
        const v = rows[i][w], has = v !== null && v !== undefined;
        if (has) text(tags[k], plaque(P, v, { edge: r ?? P.edge, color: r === P.coral ? P.coralInk : r === P.amber ? P.amberInk : r === P.found ? P.foundInk : P.ink, px: 72, w: 88 }));
        pin(W, tags[k], [cx(w), cy(i), Z0 + 0.25], has ? fade * (s.plaqueOp ?? 1) : 0, { refDist: s.refDist ?? 11, scale: fresh ? lerp(0.6, 1, ramp(since, 0, 0.45, E.outBack)) : 1, minPx: 44 });
      }
      const io = fade * (s.idxOp ?? 1);
      colL.forEach((el, w) => pin(W, el, [cx(w), cy(0) + CH / 2 + 0.38, Z0], io, { refDist: s.refDist ?? 11 }));
      rowL.forEach((el, i) => pin(W, el, [cx(0) - CW / 2 - 0.25, cy(i), Z0 + 0.2], io, { refDist: s.refDist ?? 11, ax: -100 }));
      pin(W, capL, [cx(5) + CW / 2 + 0.3, cy(0) + CH / 2 + 0.38, Z0], io * (s.capOp ?? 1), { refDist: s.refDist ?? 11, ax: 0 });
      Object.entries(arcs).forEach(([key, [a1, a2]]) => {
        const [i, w] = key.split(",").map(Number);
        const mine = cell && cell[0] === i && cell[1] === w && (at === "look" || at === "pick");
        const k = mine ? (at === "look" ? ramp(since, 0.1, 0.45) : 1) : 0, op = mine ? (at === "pick" ? 1 - ramp(since, 0.4, 0.5) : 1) : 0;
        a1.draw(k, op); a2.draw(k, op);
      });
      // skip / take pills on the two cells a look frame reads (values from the frame's vars)
      if (at === "look") {
        const [i, w] = cell, v = fr.vars;
        text(skipP, "skip"); text(takeP, `take ${mono("+" + v.val, P.amberInk, 44)}`);
        pin(W, skipP, [cx(w), cy(i - 1) - CH / 2 + 0.06, Z0 + 0.5], ramp(since, 0.3, 0.3) * (s.pillOp ?? 1), { refDist: s.refDist ?? 11, ax: -50, ay: -15 });
        pin(W, takeP, [cx(w - v.wt), cy(i - 1) - CH / 2 + 0.06, Z0 + 0.5], ramp(since, 0.5, 0.3) * (s.pillOp ?? 1), { refDist: s.refDist ?? 11, ax: -50, ay: -15 });
      } else { skipP.style.opacity = 0; takeP.style.opacity = 0; }
    },
  };
}
/** The formula line for a frame, from its vars (bottom card). */
export function formula(P, fr) {
  const v = fr.vars, M = (s, c, px = 64) => mono(s, c, px);
  if (fr.at === "skip") return `too heavy <span style="color:${P.ink3}">·</span> copy ${M(v.skip, P.amberInk, 72)}`;
  if (fr.at === "look") return `${M("max(", P.ink2, 56)}skip ${M(v.skip, P.amberInk, 72)}${M(", ", P.ink2, 56)}take ${M(v.take, P.amberInk, 72)}${M(")", P.ink2, 56)} ${M("=", P.ink3, 56)} ${M("?", P.coralInk, 72)}`;
  if (fr.at === "pick") return `${M("max(", P.ink2, 56)}${M(v.skip, P.ink, 64)}${M(", ", P.ink2, 56)}${M(v.take, P.ink, 64)}${M(")", P.ink2, 56)} ${M("=", P.ink3, 56)} ${M(v.best, P.coralInk, 80)}`;
  return "";
}

/** The three crates (one per item, sized by weight) and Tara's satchel. crates.set(i, {x, y, z, fade}) */
export function crates(W) {
  const P = W.P;
  const cs = D.wt.map((wt, k) => {
    const g = new THREE.Group(); W.scene.add(g);
    const s = 0.45 + wt * 0.13;
    const m = new THREE.Mesh(new THREE.BoxGeometry(s * 1.2, s, s), std("#A0703F")); m.position.y = s / 2; m.castShadow = true; g.add(m);
    const band = new THREE.Mesh(new THREE.BoxGeometry(s * 1.22, 0.08, s * 1.02), std("#5A3E26")); band.position.y = s * 0.7; g.add(band);
    const el = pill(W, `<span style="font-family:'JetBrains Mono',monospace">${D.rowLabels[k + 1]}</span>`, { size: 44, weight: 700, color: P.ink });
    return { g, m, band, el, s };
  });
  return {
    cs,
    set(k, s) {
      const c = cs[k], fade = s.fade ?? 1;
      c.g.visible = fade > 0.01; c.g.position.set(s.x, s.y ?? 0, s.z ?? 0); c.g.scale.setScalar(s.scale ?? 1);
      c.m.material.opacity = c.band.material.opacity = fade;
      pin(W, c.el, [s.x, (s.y ?? 0) + c.s * (s.scale ?? 1) + 0.35, s.z ?? 0], fade * (s.labelOp ?? 1), { refDist: s.refDist ?? 10 });
    },
  };
}
export { E, ramp, win, lerp, clamp };
