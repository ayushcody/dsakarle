// market.js: the Two Pointers film's world (film-only). The village market's toy stall and the pieces every scene shares.
//   setup(ctx, topic)     cinematic studio + eyebrow + village backdrop; returns { W, P, c, brow, back }
//   stall(W)              wooden counter, striped awning, posts and a string of lamps. set(t, {fade, lamps})
//   gifts(W, prices)      one wrapped gift per price; its height climbs with the price (the "slope" of a sorted list),
//                         a price tag above it, an index digit on the counter's front. set(t, {each(i) -> {...}, tagOp, idxOp})
//   numRow(W, nums)       the site's picture: number tiles on the counter, indexes on its front. set({each(i)->{...}, idxOp, nameOp})
//   marker(W, name, col)  a pointer: a cone over a cell pointing down, its name on a pill. set({x, y, fade})
//   pairGrid(W, n, X)     every pair (i < j) as a cell standing on the ground, with price headers. set(t, {cell(i,j)->{...}})
//   hudCard / counters / toolCards   docked HUD text (never smaller than 44 px for words, 72 px for values)
import { E, THREE, ramp, win, lerp, clamp, studio, eyebrow, tag, pill, pin, hud, text, tile, card } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";

export const GAP = 1.3;                  // distance between shelf slots
export const X = (i, n = 7) => (i - (n - 1) / 2) * GAP;
/** where Tara (left) and Arjun (right) stand beside a pointer at slot x */
export const SIDE = GAP / 2;
export const CH = 0.7;                    // counter height (top surface)
export const CZ = 0;                      // counter centre z; the front face is at CZ + CD / 2
export const CD = 1.2;
export const FRONT = CZ + CD / 2;
export const giftH = (p) => 0.38 + p * 0.115;

export const mono = (s, c, px = 72, w = 700) => `<span style="font-family:'JetBrains Mono',monospace;font-size:${px}px;font-weight:${w};color:${c}">${s}</span>`;
export const cap = (s, c, px = 30) => `<div style="font-size:${px}px;font-weight:650;letter-spacing:0.1em;text-transform:uppercase;color:${c}">${s}</div>`;

export function setup(ctx, o = {}) {
  const W = cinematic(studio(ctx), { fogNear: o.fogNear ?? 30, fogFar: o.fogFar ?? 120 });
  const P = W.P, cue = ctx.info.cues;
  const c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Two pointers");
  const back = backdrop(W, { cx: 0, z: -7.5, seed: o.seed ?? 23, clouds: 5 });
  return { W, P, c, brow, back, DUR: ctx.info.dur, dark: ctx.theme === "dark" };
}

// ---------------------------------------------------------------- the stall
export function stall(W, o = {}) {
  const P = W.P, dark = W.theme === "dark", g = new THREE.Group(); W.scene.add(g);
  const wood = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#6A4E38" : "#9C7656"), roughness: 0.85, transparent: true });
  const woodTop = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#80614A" : "#B48C68"), roughness: 0.8, transparent: true });
  const L = o.len ?? 11.6;
  const body = new THREE.Mesh(new THREE.BoxGeometry(L, CH - 0.08, CD), wood); body.position.set(0, (CH - 0.08) / 2, CZ);
  const top = new THREE.Mesh(new THREE.BoxGeometry(L + 0.3, 0.08, CD + 0.2), woodTop); top.position.set(0, CH - 0.04, CZ);
  // planks on the front face
  const plank = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#563F2E" : "#86624A"), roughness: 0.9, transparent: true });
  const seams = [...Array(9)].map((_, k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, CH - 0.12, 0.02), plank); m.position.set(-L / 2 + (k + 1) * (L / 10), (CH - 0.12) / 2, FRONT + 0.005); return m; });
  // posts and a striped awning
  const posts = [-1, 1].flatMap((s) => [-0.75, 0.75].map((dz) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 3.4, 10), wood); m.position.set(s * (L / 2 + 0.05), 1.7, CZ + dz); return m; }));
  const stripes = [], N = 12;
  const cream = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#B9A88E" : "#F1E6D2"), roughness: 0.9, side: THREE.DoubleSide, transparent: true });
  const red = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.coral), roughness: 0.85, side: THREE.DoubleSide, transparent: true });
  for (let k = 0; k < N; k++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry((L + 0.6) / N, 0.04, 2.3), k % 2 ? cream : red);
    m.position.set(-(L + 0.6) / 2 + (k + 0.5) * ((L + 0.6) / N), 3.35, CZ + 0.15); m.rotation.x = 0.28; stripes.push(m);
    // scalloped valance
    const v = new THREE.Mesh(new THREE.BoxGeometry((L + 0.6) / N, 0.28, 0.03), k % 2 ? cream : red); v.position.set(m.position.x, 3.07, CZ + 1.28); stripes.push(v);
  }
  const lampMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.amber), emissive: new THREE.Color(P.amber), emissiveIntensity: 0.6, roughness: 0.4 });
  const lamps = [...Array(7)].map((_, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 10), lampMat); m.position.set(-L / 2 + 0.6 + k * ((L - 1.2) / 6), 2.82, CZ + 1.3); return m; });
  const all = [body, top, ...seams, ...posts, ...stripes, ...lamps];
  all.forEach((m) => { m.castShadow = true; m.receiveShadow = true; g.add(m); });
  lamps.forEach((m) => (m.castShadow = false));
  const mats = [wood, woodTop, plank, cream, red];
  return {
    group: g,
    set(t, s = {}) {
      const fade = s.fade ?? 1; g.visible = fade > 0.002;
      mats.forEach((m) => (m.opacity = fade));
      lampMat.transparent = true; lampMat.opacity = fade;
      lampMat.emissiveIntensity = (s.lamps ?? (dark ? 1.4 : 0.35)) * (0.9 + 0.1 * Math.sin(t * 3.1));
      g.position.y = s.y ?? 0;
    },
  };
}

// ---------------------------------------------------------------- gifts on the shelf
const WRAP = { light: ["#D8B98A", "#A9BFA0", "#C9A0A8", "#B8B0D0", "#D9C07A", "#9FB8C4", "#C7A58C"], dark: ["#8A7556", "#62775C", "#7E5E66", "#6E6888", "#8C7A43", "#5C7480", "#7E6450"] };
export function gifts(W, prices, o = {}) {
  const P = W.P, dark = W.theme === "dark";
  const ribbonMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#D9CDB8" : "#FBF6EC"), roughness: 0.6, transparent: true });
  const items = prices.map((p, i) => {
    const h = giftH(p), w = 0.94, d = 0.72;
    const t = tile(W, null, { w, h, d });
    t.mat.color.set(WRAP[dark ? "dark" : "light"][i % 7]);
    const rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, h + 0.01, d + 0.01), ribbonMat), rib2 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.01, h + 0.01, 0.12), ribbonMat);
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 8, 16), ribbonMat); bow.rotation.x = Math.PI / 2; bow.position.y = h / 2 + 0.03;
    [rib1, rib2, bow].forEach((m) => { m.castShadow = true; t.group.add(m); });
    const price = pill(W, `$${p}`, { size: 46, weight: 700, color: P.ink, font: "mono" });
    const idx = pill(W, String(i), { font: "mono", size: 44, weight: 600, color: P.ink2, style: "padding:2px 14px;border-radius:10px" });
    return { t, h, price, idx, p };
  });
  const tmp = new THREE.Color();
  return {
    items,
    top: (i) => CH + items[i].h,
    set(t, s = {}) {
      items.forEach((it, i) => {
        const e = s.each ? s.each(i) || {} : {};
        const fade = (s.fade ?? 1) * (e.fade ?? 1), x = e.x ?? X(i), y = (e.y ?? CH), z = e.z ?? CZ;
        it.t.set({ x, y, z, lift: e.lift ?? 0, fade, scale: e.scale ?? 1, rz: e.rz ?? 0, ry: e.ry ?? 0, edge: e.edge });
        // wrap colour, dimmed when ruled out
        tmp.set(WRAP[dark ? "dark" : "light"][i % 7]).lerp(new THREE.Color(dark ? "#3A3633" : "#9D9690"), clamp(e.dim ?? 0)).multiplyScalar(dark ? 1 : 0.95);
        if (e.tint) tmp.lerp(new THREE.Color(e.tint), clamp(e.tintK ?? 0.6));
        it.t.mat.color.copy(tmp);
        ribbonMat.opacity = s.fade ?? 1;
        const topY = y + (e.lift ?? 0) + it.h * (e.scale ?? 1);
        pin(W, it.price, [x, topY + 0.38, z], fade * (s.tagOp ?? 1) * (e.tagOp ?? 1) * lerp(1, 0.35, clamp(e.dim ?? 0)), { refDist: s.refDist ?? 11 });
        if (e.tagColor) it.price.style.color = e.tagColor; else it.price.style.color = P.ink;
        pin(W, it.idx, [x, CH * 0.45, FRONT + 0.02], (s.fade ?? 1) * (s.idxOp ?? 0), { refDist: s.refDist ?? 11 });
      });
    },
  };
}

// ---------------------------------------------------------------- the site's picture: number tiles on the counter
const LIVE = "#948B80", _c = new THREE.Color(), _d = new THREE.Color();
export function numRow(W, nums, o = {}) {
  const P = W.P, n = nums.length, gap = o.gap ?? GAP, Xr = (i) => (i - (n - 1) / 2) * gap + (o.cx ?? 0);
  const tiles = nums.map((v) => tile(W, String(v), { w: o.w ?? 1.0, h: o.h ?? 1.0, d: 0.62, size: o.size ?? 72 }));
  const idx = nums.map((_, i) => pill(W, String(i), { font: "mono", size: 44, weight: 600, color: P.ink2, style: "padding:2px 14px;border-radius:10px" }));
  const name = o.name ? pill(W, o.name, { font: "mono", size: 48, weight: 700, color: P.ink }) : null;
  return {
    X: Xr, tiles,
    set(s = {}) {
      tiles.forEach((T, i) => {
        const e = s.each ? s.each(i) || {} : {};
        const fade = (s.fade ?? 1) * (e.fade ?? 1);
        // dark theme: the kit's raised tile is near-black on the dark stall, so live tiles get a warm stone face
        let tint = e.tint, tintK = e.tintK ?? 0;
        if (P.ink === "#F5F5F4") { _c.set(LIVE).lerp(_d.set(e.tint ?? LIVE), clamp(tintK)); tint = "#" + _c.getHexString(); tintK = 1; }
        T.set({ x: e.x ?? Xr(i), y: (o.y ?? CH) + (e.y ?? 0), z: (o.z ?? CZ) + (e.z ?? 0), lift: e.lift ?? 0, scale: e.scale ?? 1, fade, tint, tintK, edge: e.edge, text: e.text, color: e.color ?? P.ink, refDist: s.refDist ?? 11, labelOp: e.labelOp ?? 1 });
        pin(W, idx[i], [e.x ?? Xr(i), (o.y ?? CH) * 0.45 + (o.idxDy ?? 0), (o.z ?? CZ) + (o.idxDz ?? CD / 2 + 0.02)], (s.fade ?? 1) * (s.idxOp ?? 0) * (e.idxOp ?? 1), { refDist: s.refDist ?? 11 });
      });
      if (name) pin(W, name, [Xr(0) - (o.nameDx ?? 1.0), (o.y ?? CH) * 0.45, (o.z ?? CZ) + CD / 2 + 0.02], (s.fade ?? 1) * (s.nameOp ?? 0), { refDist: s.refDist ?? 11 });
    },
  };
}

// ---------------------------------------------------------------- a pointer: a cone pointing down at a cell, name on a pill
export function marker(W, name, color, o = {}) {
  const col = new THREE.Color(color);
  const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.2, roughness: 0.45, transparent: true });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 28), mat); cone.rotation.x = Math.PI; cone.castShadow = true; W.scene.add(cone);
  const el = pill(W, name, { size: o.size ?? 46, weight: 700, color, font: "mono" });
  return {
    set(s) {
      const fade = s.fade ?? 1, bob = 0.05 * Math.sin((s.t ?? 0) * 3);
      cone.position.set(s.x ?? 0, (s.y ?? 2) + 0.21 + bob, s.z ?? CZ); mat.opacity = fade; cone.visible = fade > 0.002;
      cone.scale.setScalar(s.scale ?? 1);
      pin(W, el, [s.x ?? 0, (s.y ?? 2) + 0.82 + bob, s.z ?? CZ], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 11 });
    },
  };
}

// ---------------------------------------------------------------- every pair as a grid (the signature)
/** Rows are the left item i (0..n-2, top to bottom); columns are the right item j (1..n-1). Cell (i, j) for i < j. */
export function pairGrid(W, prices, o = {}) {
  const P = W.P, n = prices.length, CS = o.cs ?? 0.95, cx = o.cx ?? 0, y0 = o.y0 ?? 0.55, z = o.z ?? 1.2;
  const cx_ = (j) => cx + (j - (n) / 2) * CS;          // j = 0 is the header column
  const cy_ = (i) => y0 + (n - 1 - i) * CS;             // i = -1 is the header row (top)
  const cells = {}, sums = {};
  for (let i = 0; i < n - 1; i++) for (let j = i + 1; j < n; j++) {
    cells[`${i},${j}`] = card(W, {});
    sums[`${i},${j}`] = tag(W, "", { font: "mono", size: 44, weight: 700, color: P.ink });
  }
  const rowH = prices.slice(0, n - 1).map((p) => pill(W, `$${p}`, { size: 46, weight: 700, color: P.teal, font: "mono" }));
  const colH = prices.slice(1).map((p) => pill(W, `$${p}`, { size: 46, weight: 700, color: P.indigo, font: "mono" }));
  const tmp = new THREE.Color();
  return {
    pos: (i, j) => [cx_(j), cy_(i), z],
    set(t, s = {}) {
      const fade = s.fade ?? 1;
      for (let i = 0; i < n - 1; i++) for (let j = i + 1; j < n; j++) {
        const e = (s.cell && s.cell(i, j)) || {}, k = `${i},${j}`;
        const fall = clamp(e.fall ?? 0);
        const x = cx_(j) + fall * 0.4 * (j - i - 3) * 0.2, y = cy_(i) - 4.5 * fall * fall, rx = -fall * 1.4, rz = fall * 0.5 * ((i + j) % 2 ? 1 : -1);
        const f = fade * (e.fade ?? 1) * (1 - clamp((fall - 0.55) / 0.45));
        tmp.set(e.color ?? (W.theme === "dark" ? "#9A948C" : P.raised));
        cells[k].set({ x, y, z, w: CS * 0.88, h: CS * 0.88, d: 0.12, rx, rz, fade: f, color: tmp, edge: e.edge ?? P.edge });
        pin(W, sums[k], [x, y, z + 0.08], f * (e.labelOp ?? 0), { refDist: s.refDist ?? 12 });
        if (e.label !== undefined) text(sums[k], e.label);
        if (e.labelColor) sums[k].style.color = e.labelColor;
      }
      rowH.forEach((el, i) => pin(W, el, [cx_(0) - 0.05, cy_(i), z], fade * (s.rowOp ? s.rowOp(i) : 1), { refDist: s.refDist ?? 12 }));
      colH.forEach((el, j) => pin(W, el, [cx_(j + 1), cy_(-1) - 0.05, z], fade * (s.colOp ? s.colOp(j + 1) : 1), { refDist: s.refDist ?? 12 }));
    },
  };
}

// ---------------------------------------------------------------- HUD
/** A docked card: c.set(html, x, y, op, {edge, ax, ay, scale, pad}) */
export function hudCard(W, o = {}) {
  const P = W.P, el = tag(W, "", { size: o.size ?? 48, weight: 600, color: P.ink });
  return {
    el,
    set(html, x, y, op, opt = {}) {
      text(el, `<div style="background:${P.raised};border:${opt.bw ?? 2}px solid ${opt.edge ?? P.rule};border-radius:18px;padding:${opt.pad ?? "14px 34px"};box-shadow:0 18px 50px rgba(0,0,0,.2);text-align:${opt.align ?? "center"}">${html}</div>`);
      hud(el, x, y, op, { ax: opt.ax ?? -50, ay: opt.ay ?? -50, scale: opt.scale ?? 1 });
    },
  };
}
/** The right-column counter card: rows [[label, value, color], ...] */
export function counters(W) {
  const P = W.P, el = tag(W, "", { size: 40 });
  return (rows, op, o = {}) => {
    text(el, `<div style="background:${P.raised};border:2px solid ${o.edge ?? P.rule};border-radius:18px;padding:12px 30px 16px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:left;min-width:${o.minW ?? 250}px">${rows.map(([l, v, col], i) =>
      `<div style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3};margin-top:${i ? 8 : 0}px">${l}</div><div style="font-family:'JetBrains Mono',monospace;font-size:${o.vsize ?? 76}px;font-weight:700;color:${col ?? P.ink};line-height:1.05">${v}</div>`).join("")}</div>`);
    hud(el, o.x ?? 1840, o.y ?? 150, op, { ax: -100, ay: 0, scale: o.scale ?? 1 });
  };
}
/** The gift card (the target), docked top right. */
export function giftCard(W) {
  const P = W.P, el = tag(W, "", { size: 40 });
  return (value, op, o = {}) => {
    text(el, `<div style="background:linear-gradient(135deg, ${P.coral}, ${P.amber});border-radius:20px;padding:14px 30px 16px;box-shadow:0 18px 50px rgba(0,0,0,.25);text-align:left;color:#fff;min-width:250px">
      <div style="font-size:30px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;opacity:.95">${o.caption ?? "gift card"}</div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:${o.vsize ?? 80}px;font-weight:800;line-height:1.05">${value}</div></div>`);
    hud(el, o.x ?? 1840, o.y ?? 150, op, { ax: -100, ay: 0, scale: o.scale ?? 1 });
  };
}
/** The two prerequisite tool cards: shown centre one by one, then dropped into Tara's satchel (a pill, bottom left). */
export function toolCards(W) {
  const P = W.P;
  const T = [["Index", "every slot has a number, from 0"], ["Sorted", "prices only go up"]];
  const big = T.map(([h, s]) => tag(W, `<div style="text-align:center;background:${P.raised};border:3px solid ${P.coral};border-radius:20px;padding:16px 40px;box-shadow:0 18px 50px rgba(0,0,0,.2)">
    <div style="font-size:30px;font-weight:650;letter-spacing:0.12em;text-transform:uppercase;color:${P.ink3}">tool you need</div>
    <div style="font-size:76px;font-weight:700;color:${P.ink};margin-top:2px">${h}</div>
    <div style="font-size:46px;font-weight:550;color:${P.ink2}">${s}</div></div>`, { size: 40 }));
  const small = tag(W, "", { size: 40 });
  return (t, times, o = {}) => {
    let n = 0;
    times.forEach((t0, i) => {
      const k = ramp(t, t0, 0.5, E.outBack), hold = o.hold ?? 2.8, drop = ramp(t, t0 + hold, 0.7, E.inOut);
      hud(big[i], lerp(o.cx ?? 960, 170, drop), lerp(o.cy ?? 300, 990, drop), clamp(k) * (1 - ramp(t, t0 + hold + 0.5, 0.2)), { ax: -50, ay: -50, scale: lerp(0.9, 1, k) * lerp(1, 0.3, drop) });
      if (t >= t0 + hold + 0.55) n = i + 1;
    });
    if (o.always) n = T.length;
    text(small, `<div style="display:flex;align-items:center;gap:14px;background:${P.raised};border:2px solid ${P.coral};border-radius:14px;padding:8px 20px;box-shadow:0 10px 30px rgba(0,0,0,.18)">
      <span style="display:inline-block;width:30px;height:26px;border-radius:6px 6px 10px 10px;background:${P.teal}"></span>
      <span style="font-size:44px;font-weight:650;color:${P.ink}">${T.slice(0, Math.max(1, n)).map((x) => x[0]).join(" · ")}</span></div>`);
    hud(small, 60, 1010, (n > 0 ? 1 : 0) * (o.op ?? 1), { ax: 0, ay: -100 });
  };
}
