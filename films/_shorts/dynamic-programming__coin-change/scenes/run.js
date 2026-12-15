// run.js (coin-change short): the Stage's dp row for amounts 0..6 as seven sandstone blocks before the fort wall, the
// gate's toll box at the right, and gold coin tokens; drawn from the real trace (data.js). row.set(t, f, since, s)
// shows trace frame f: try (the amount coral, the cell the coin reads amber, an arc with the coin on it), keep (a better
// value flashes in, or the cell stays), skip (the coin is too big: stop), base and done (found-green).
import { THREE, E, ramp, win, lerp, clamp, pin, pill, tag, text, line } from "./lib.js";
import { mono, plaque, isDark } from "./fort.js";
import D from "./data.js";

export const SP = 1.22, BW = 1.1, BH = 1.25, BD = 1.3;
export const ax = (a) => (a - 3) * SP;
export const BOX = [5.7, 0, 0.5];
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: o.r ?? 0.85, transparent: true, ...(o.e ? { emissive: new THREE.Color(o.e), emissiveIntensity: 0 } : {}) });
export const coinHtml = (v, o = {}) => `<div style="width:${o.s ?? 88}px;height:${o.s ?? 88}px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FBE7A6,#E9BE52 60%,#C9962F);border:4px solid #A87A1E;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 20px rgba(0,0,0,.25);opacity:${o.op ?? 1}"><span style="font-family:'JetBrains Mono',monospace;font-size:${o.px ?? 52}px;font-weight:800;color:#4A3305">${v}</span></div>`;

export function row(W) {
  const P = W.P, g = new THREE.Group(); W.scene.add(g);
  const sand = isDark(W) ? "#9C7A55" : "#D0A271";
  const blocks = D.colLabels.map((_, a) => { const m = new THREE.Mesh(new THREE.BoxGeometry(BW, BH, BD), std(sand, { e: P.amber })); m.position.set(ax(a), BH / 2, 0); m.castShadow = m.receiveShadow = true; g.add(m); return m; });
  const tops = D.colLabels.map((_, a) => { const m = new THREE.Mesh(new THREE.BoxGeometry(BW + 0.04, 0.06, BD + 0.04), std("#E6C495")); m.position.set(ax(a), BH + 0.03, 0); m.castShadow = true; g.add(m); return m; });
  // the toll box: a little wooden box with a coral lid and a slot, the amount on its front
  const box = new THREE.Group(); g.add(box); box.position.set(...BOX);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.1, 0.8), std("#8A5A33")); body.position.y = 0.55; body.castShadow = true; box.add(body);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.9), std(P.coral)); lid.position.y = 1.17; lid.castShadow = true; box.add(lid);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.08), std("#1C1917")); slot.position.set(0, 1.25, 0); box.add(slot);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.8, 10), std("#5A4636")); post.position.set(0, -0.0, 0); box.add(post);
  const tags = D.colLabels.map(() => tag(W, "", { size: 76 }));
  const idx = D.colLabels.map((s) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;font-size:46px;font-weight:700;color:${P.ink2}">${s}</span>`, { size: 46 }));
  const dpLab = pill(W, `<span style="font-family:'JetBrains Mono',monospace">dp</span>`, { size: 52, weight: 700, color: P.ink });
  const boxTag = tag(W, plaque(P, D.amount, { edge: P.coral, color: P.coralInk, px: 64, w: 80 }), { size: 64 });
  const coin = tag(W, "", { size: 52 }), note = pill(W, "", { size: 46, weight: 650, color: P.ink2 });
  // one arc per (from, to) pair the trace reads
  const arcH = (d) => 0.35 + 0.12 * d;
  const arcPts = (a, b) => { const h = arcH(Math.abs(b - a)); const pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push([lerp(ax(a) + 0.15, ax(b) - 0.15, u), BH + 0.62 + Math.sin(Math.PI * u) * h, BD / 2 - 0.2]); } return pts; };
  const arcs = {};
  D.frames.forEach((fr) => { if (fr.at === "try") { const a = fr.vars.a, b = a - fr.vars.coin; if (!arcs[`${b},${a}`]) arcs[`${b},${a}`] = line(W, arcPts(b, a), { color: P.amber, r: 0.05 }); } });
  const mats = [...blocks.map((b) => b.material), ...tops.map((b) => b.material)];
  const base = new THREE.Color(sand), tmp = new THREE.Color();
  return {
    arcPts, arcH, box,
    /** s: { fade, idxOp, dpOp, boxOp, arcOp, coinOp, vals (override), found: [a..] extra found cells, trail: a -> 0..1 coral, hotArc: "b,a" } */
    set(t, f, since, s = {}) {
      const fr = D.frames[Math.max(0, f)], at = fr.at, vals = fr.rows[0], fade = s.fade ?? 1;
      mats.forEach((m) => (m.opacity = fade)); [...blocks, ...tops].forEach((m) => (m.visible = fade > 0.01));
      const a = fr.cell ? fr.cell[1] : null, cmp = fr.compare.map((x) => x[1]), chg = fr.changed.map((x) => x[1]), fnd = fr.found.map((x) => x[1]);
      const fresh = (at === "keep" || at === "base") && chg.length;
      D.colLabels.forEach((_, i) => {
        let r = null;
        if (at === "base" && chg.includes(i)) r = P.found;
        if (["try", "keep", "skip"].includes(at) && i === a) r = P.coral;
        if (at === "try" && cmp.includes(i)) r = P.amber;
        if (fnd.includes(i) || (s.found ?? []).includes(i)) r = P.found;
        tmp.copy(base); if (r) tmp.lerp(new THREE.Color(r), 0.42);
        blocks[i].material.color.copy(tmp);
        const flash = fresh && chg.includes(i) ? 1 - ramp(since, 0.15, 0.7) : 0;
        blocks[i].material.emissiveIntensity = 0.4 * Math.max(flash, r === P.found ? 0.5 : 0);
        const v = vals[i], col = r === P.coral ? P.coralInk : r === P.amber ? P.amberInk : r === P.found ? P.foundInk : v === "∞" ? P.ink3 : P.ink;
        text(tags[i], plaque(P, v, { edge: r ?? P.edge, color: col, px: 80, w: 100 }));
        const pop = fresh && chg.includes(i) ? lerp(0.6, 1, ramp(since, 0, 0.45, E.outBack)) : 1;
        pin(W, tags[i], [ax(i), BH * 0.5, BD / 2 + 0.05], fade * (s.plaqueOp ?? 1), { refDist: s.refDist ?? 10.5, scale: pop, minPx: 44 });
        pin(W, idx[i], [ax(i), BH + 0.36, BD / 2 - 0.25], fade * (s.idxOp ?? 1), { refDist: s.refDist ?? 10.5 });
      });
      pin(W, dpLab, [ax(0) - 1.1, BH * 0.5, BD / 2], fade * (s.dpOp ?? 1), { refDist: 10.5 });
      pin(W, boxTag, [BOX[0], 0.62, BOX[2] + 0.42], s.boxOp ?? 1, { refDist: 10.5 });
      // arcs: the cell a coin reads, into the amount being solved
      Object.entries(arcs).forEach(([k, l]) => {
        const [b, aa] = k.split(",").map(Number);
        const mine = at === "try" && aa === a && b === a - fr.vars.coin;
        const hot = s.hotArc === k;
        l.draw(mine ? ramp(since, 0.05, 0.4) : hot ? 1 : 0, (mine ? 1 : hot ? s.hotOp ?? 1 : 0) * (s.arcOp ?? 1));
      });
      // the coin on trial rides the arc's top (try) or sits over the amount (skip, too big)
      const cv = fr.vars.coin;
      if (at === "try" && cv) {
        const b = a - cv, h = arcH(cv);
        text(coin, coinHtml(cv));
        pin(W, coin, [(ax(a) + ax(b)) / 2, BH + 0.62 + h + 0.15, BD / 2 - 0.2], ramp(since, 0.05, 0.3) * (s.coinOp ?? 1), { refDist: 10.5 });
        note.style.opacity = 0;
      } else if (at === "skip" && cv) {
        text(coin, coinHtml(cv, { op: 0.55 }));
        pin(W, coin, [ax(a), BH + 1.5, BD / 2 - 0.2], ramp(since, 0.05, 0.3) * (s.coinOp ?? 1), { refDist: 10.5 });
        text(note, `too big`);
        pin(W, note, [ax(a) + 0.95, BH + 1.5, BD / 2 - 0.2], ramp(since, 0.1, 0.3) * (s.coinOp ?? 1), { refDist: 10.5, ax: 0 });
      } else { coin.style.opacity = 0; note.style.opacity = 0; }
    },
  };
}
/** The formula line for a frame, from its vars (bottom card). */
export function formula(P, fr) {
  const v = fr.vars, a = v.a, M = (s, c, px = 64) => mono(s, c, px);
  if (fr.at === "try") return `${M(`dp[${a} − ${v.coin}]`, P.amberInk, 56)} ${M("+ 1", P.ink2, 56)} ${M("=", P.ink3, 56)} ${M(fr.rows[0][a - v.coin], P.amberInk, 72)} ${M("+ 1", P.ink2, 56)} ${M("=", P.ink3, 56)} ${M(v.cand, P.coralInk, 76)}`;
  if (fr.at === "keep") { const prev = D.frames[fr.i - 1].vars.best; return `${M("min(", P.ink2, 56)}${M(prev, P.ink, 64)}${M(", ", P.ink2, 56)}${M(v.cand, P.coralInk, 64)}${M(")", P.ink2, 56)} ${M("=", P.ink3, 56)} ${M(v.best, P.ink, 80)}`; }
  if (fr.at === "skip") return `coin ${M(v.coin, P.ink, 64)} ${M(">", P.ink3, 56)} ${M(a, P.ink, 64)}: <span style="color:${P.ink2}">stop</span>`;
  if (fr.at === "base") return `${M("dp[0] = 0", P.foundInk, 64)}`;
  return "";
}
export { E, ramp, win, lerp, clamp };
