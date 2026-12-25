// clinic.js: film-only props and HUD pieces for the Heaps film ("The Emergency Room").
//   setup(ctx, info, o)     a cinematic studio with the clinic room, eyebrow and cue helper
//   room(W)                 the valley clinic: sage back wall, windows, the doctor's door with a "now calling" lamp, benches
//   person(W, i)            a calm seated patient (no injuries: a plain figure that holds a card)
//   pcard(W, o)             an upright priority card with a big number
//   heapView(W, cap, o)     a heap drawn as a tree (cards linked by cords) and as an array row (cells + index digits),
//                           with swaps, morphs between the two, rings and arcs
//   cord(W)                 a curved rope/arc between two points (rebuilt per frame, pure in t)
//   tools(W)                the two tool cards (Binary tree, Array): centre, then into Tara's satchel
//   counters(W), docked(W), cardHtml(P, inner, o), cap(P, s)   docked HUD cards
import { THREE, E, ramp, win, lerp, clamp, tag, hud, pin, text, tile, bar, pill, studio, eyebrow, frame as ring, walker } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";

export const dark = (W) => W.P.ink === "#F5F5F4";
export const paper = (W) => (dark(W) ? "#6B635B" : "#EFE6D6");
export const wood = (W) => (dark(W) ? "#5A4636" : "#9C7653");
export const woodTop = (W) => (dark(W) ? "#6E5641" : "#B88D63");

/** Dark theme only: a warm key and fill, a lifted fog and a mid-dark background, so no frame reads as black. */
export function warmth(W) {
  if (!dark(W) || W._warm) return;
  W._warm = true;
  W.scene.add(new THREE.HemisphereLight(new THREE.Color("#FFE9D2"), new THREE.Color("#5A4636"), 0.85));
  const k = new THREE.DirectionalLight(new THREE.Color("#FFCF9A"), 1.2); k.position.set(-3, 8, 12); W.scene.add(k); W.scene.add(k.target);
  const f = new THREE.DirectionalLight(new THREE.Color("#C9D8F0"), 0.4); f.position.set(6, 4, 10); W.scene.add(f); W.scene.add(f.target);
  const mood = W.mood, lift = new THREE.Color("#3B3833");
  if (mood) W.mood = (m = {}) => { mood(m); W.scene.fog.color.lerp(lift, 0.55); };
  W.floor.material.color = new THREE.Color("#5A4C40");
}

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }));
  warmth(W);
  const info = ctx.info, cue = info.cues;
  return { W, P: W.P, info, DUR: info.dur, c: (k, d = 1e9) => cue[k] ?? d, brow: eyebrow(W, info.index, info.title, "Heaps"), bd: backdrop(W, { seed: o.seed ?? 18, village: false }) };
}

export function arc(a, b, k, h = 1.2) {
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + h * Math.sin(Math.PI * k), lerp(a[2], b[2], k)];
}

/** The clinic room. set({z, glow, door, cx}) : door 0..1 opens the doctor's door lamp. */
export function room(W, o = {}) {
  const dk = dark(W), P = W.P;
  const wall = bar(W, { w: 44, d: 0.3 });
  const skirt = bar(W, { w: 44, d: 0.34 });
  const wins = [...Array(4)].map(() => bar(W, { w: 2.2, d: 0.06 }));
  const sills = [...Array(4)].map(() => bar(W, { w: 2.5, d: 0.16 }));
  const mull = [...Array(4)].map(() => [bar(W, { w: 0.08, d: 0.1 }), bar(W, { w: 2.2, d: 0.1 }), bar(W, { w: 2.3, d: 0.1 })]);
  const door = bar(W, { w: 1.8, d: 0.08 }), jamb = bar(W, { w: 2.1, d: 0.06 });
  const lampMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.amber), emissive: new THREE.Color(P.amber), emissiveIntensity: 0.2, roughness: 0.3 });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), lampMat); W.scene.add(lamp);
  const sign = pill(W, "now calling", { size: 40, color: P.amberInk, style: "letter-spacing:0.06em;text-transform:uppercase" });
  const cross = bar(W, { w: 0.5, d: 0.05 }), cross2 = bar(W, { w: 0.16, d: 0.05 });
  const wcol = dk ? "#4F625C" : "#9DB5A8", skirtCol = dk ? "#3F4F49" : "#7E9A8C";
  return {
    doorX: o.doorX ?? 7.5,
    set(s = {}) {
      const fade = s.fade ?? 1, z0 = s.z ?? -3, cx = s.cx ?? 0, glow = s.glow ?? 0, dx = s.doorX ?? o.doorX ?? 7.5;
      wall.set({ x: cx, z: z0, h: 7.5, fade, color: wcol });
      skirt.set({ x: cx, z: z0 + 0.04, h: 0.6, fade, color: skirtCol });
      wins.forEach((m, i) => {
        const x = cx + [-12, -7.2, 12.5, 17][i];
        const c = new THREE.Color(dk ? "#33506B" : "#7FA6C4").lerp(new THREE.Color(dk ? "#E8B060" : "#F4D27E"), glow * 0.8);
        m.set({ x, y: 2.2, z: z0 + 0.17, h: 1.9, fade, color: "#" + c.getHexString() });
        sills[i].set({ x, y: 2.05, z: z0 + 0.22, h: 0.12, fade, color: woodTop(W) });
        mull[i][0].set({ x, y: 2.2, z: z0 + 0.24, h: 1.9, fade, color: woodTop(W) });
        mull[i][1].set({ x, y: 3.1, z: z0 + 0.24, h: 0.08, fade, color: woodTop(W) });
        mull[i][2].set({ x, y: 4.06, z: z0 + 0.22, h: 0.1, fade, color: woodTop(W) });
      });
      jamb.set({ x: cx + dx, y: 0, z: z0 + 0.16, h: 3.0, fade, color: wood(W) });
      door.set({ x: cx + dx, y: 0, z: z0 + 0.22, h: 2.8, fade, color: dk ? "#7A8F9C" : "#E9E2D3" });
      cross.set({ x: cx + dx, y: 1.85, z: z0 + 0.28, h: 0.16, fade, color: P.teal });
      cross2.set({ x: cx + dx, y: 1.68, z: z0 + 0.28, h: 0.5, fade, color: P.teal });
      const on = clamp(s.door ?? 0);
      lamp.position.set(cx + dx, 3.45, z0 + 0.35); lamp.visible = fade > 0.01;
      lampMat.emissiveIntensity = 0.25 + 1.6 * on;
      if (s.sign !== undefined) pin(W, sign, [cx + dx, 4.0, z0 + 0.4], s.sign, { refDist: 12 });
      else sign.style.opacity = 0;
    },
  };
}

export function bench(W, o = {}) {
  const w = o.w ?? 6;
  const seat = bar(W, { w, d: 0.7 }), back = bar(W, { w, d: 0.1 }), legs = [0, 1, 2, 3].map(() => bar(W, { w: 0.1, d: 0.1 }));
  return {
    set(s = {}) {
      const f = s.fade ?? 1, x = s.x ?? 0, z = s.z ?? 0;
      seat.set({ x, y: 0.55, z, h: 0.1, fade: f, color: woodTop(W) });
      back.set({ x, y: 0.65, z: z - 0.34, h: 0.7, fade: f, color: wood(W) });
      legs.forEach((l, i) => l.set({ x: x + (i % 2 ? 1 : -1) * (w / 2 - 0.2), z: z + (i < 2 ? 0.25 : -0.25), h: 0.55, fade: f, color: wood(W) }));
    },
  };
}

const COATS = ["#8A93A3", "#A08C78", "#7F978B", "#9C8AA0", "#B0A27E", "#7E8FA8"];
/** A calm patient: a plain figure (no injuries) seated on a bench. */
export const person = (W, i) => walker(W, COATS[i % COATS.length], { lantern: false, scarf: ["#C9B79C", "#9DB5A8", "#B9A6C4"][i % 3] });

/** An upright priority card: a thin paper tile with a big number. */
export function pcard(W, o = {}) {
  const t = tile(W, "", { w: o.w ?? 1, h: o.h ?? 1.2, d: o.d ?? 0.12, size: o.size ?? 84, weight: 700 });
  return {
    t,
    set(s = {}) {
      const has = s.text !== undefined && s.text !== null && s.text !== "";
      t.set({ ...s, tint: s.tint ?? paper(W), tintK: s.tint ? Math.min(1, (s.tintK ?? 0.55) * (dark(W) ? 1 : 1.5)) : 1, text: has ? String(s.text) : "", labelOp: has ? (s.labelOp ?? 1) : 0, refDist: s.refDist ?? 12 });
    },
  };
}

/** A curved cord from a to b, sagging (h < 0) or arching (h > 0). Geometry is rebuilt only when it changes. */
export function cord(W, o = {}) {
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.color ?? W.P.ink3), roughness: 0.6, transparent: true, emissive: new THREE.Color(o.color ?? W.P.ink3), emissiveIntensity: 0.1 });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat); W.scene.add(mesh);
  let key = "";
  return {
    set(a, b, s = {}) {
      const fade = s.fade ?? 1; mesh.visible = fade > 0.01; if (!mesh.visible) return;
      const h = s.h ?? 0, r = s.r ?? 0.035;
      const k = [...a, ...b, h, r].map((v) => v.toFixed(3)).join(",");
      if (k !== key) {
        key = k; mesh.geometry.dispose();
        const m = new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + h, (a[2] + b[2]) / 2);
        const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), m, new THREE.Vector3(...b));
        mesh.geometry = new THREE.TubeGeometry(curve, 24, r, 6, false);
      }
      mat.opacity = fade; if (s.color) { mat.color.set(s.color); mat.emissive.set(s.color); }
      mat.emissiveIntensity = s.glow ?? 0.1;
    },
  };
}

/**
 * A heap as a tree (upright cards on a board, linked by cords) and as an array (cards on a shelf, index digits).
 * Layout o: {cx, top, dy, width, ax, ay, az, gap, w, h, size}. Positions are card centres.
 * set(s): cells, tree (fade), arr (fade), tint {i: color}, from {i: j} + p (a swap: slot i's card arrives from slot j),
 *   morph (0..1 or per-slot array: tree cards travel to array cells), lift {i}, rings [{i, color, view}], arcs [[a, b, color, k]],
 *   gone {i: 0..1} (fade a slot), extra: {v, x, y, z, tint} a loose card, refDist
 */
export function heapView(W, cap, o = {}) {
  const P = W.P;
  const L = { cx: 0, top: 5.3, dy: 1.3, width: 7.6, ax: 0, ay: 1.0, az: 0.7, gap: 1.25, w: 1.0, h: 1.0, size: 80, ...o };
  const lv = (i) => Math.floor(Math.log2(i + 1));
  const TP = (i, l = L) => { const k = lv(i), j = i - (2 ** k - 1); return [l.cx + l.width * ((j + 0.5) / 2 ** k - 0.5), l.top - k * l.dy, 0]; };
  const AP = (i, l = L) => [l.ax + (i - (cap - 1) / 2) * l.gap, l.ay, l.az];
  const tc = [...Array(cap)].map(() => pcard(W, { w: L.w, h: L.h, d: 0.22, size: L.size }));
  const ac = [...Array(cap)].map(() => pcard(W, { w: L.w, h: L.h, d: 0.22, size: L.size }));
  const slots = [...Array(cap)].map(() => tile(W, null, { w: L.gap * 0.96, h: 0.1, d: 1.0 }));
  const idx = [...Array(cap)].map((_, i) => tag(W, String(i), { font: "mono", size: o.idxSize ?? 44, weight: 600, color: P.ink3 }));
  const cords = [...Array(cap)].map(() => cord(W));
  const arcs = [...Array(4)].map(() => cord(W, { color: P.coral }));
  const rings = [...Array(3)].map(() => ring(W, { color: P.coral, r: 0.07 }));
  const loose = pcard(W, { w: L.w, h: L.h, d: 0.22, size: L.size });
  const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  return {
    L, TP, AP, cap,
    set(s = {}) {
      const l = { ...L, ...(s.layout || {}) };
      const cells = s.cells || [], n = cells.length, tf = s.tree ?? 1, af = s.arr ?? 1, rd = s.refDist ?? 12;
      const p = E.inOut(clamp(s.p ?? 1)), from = s.from || {};
      const mk = (i) => (Array.isArray(s.morph) ? s.morph[i] ?? 0 : s.morph ?? 0);
      const gone = s.gone || {};
      const tpos = [], apos = [];
      for (let i = 0; i < cap; i++) {
        const has = i < n && cells[i] !== null && cells[i] !== undefined;
        const g = 1 - clamp(gone[i] ?? 0);
        // where this slot's card is drawn: a swap brings it from slot `from[i]`
        const j = from[i];
        let tp = TP(i, l), ap = AP(i, l);
        if (j !== undefined && p < 1) {
          const up = TP(j, l)[1] > tp[1] ? 0.0 : 0.0;
          tp = lerp3(TP(j, l), TP(i, l), p); tp[2] += 0.5 * Math.sin(Math.PI * p) + up;
          ap = arc(AP(j, l), AP(i, l), p, i < j ? 1.2 : 0.55);
          ap[2] += (i < j ? 0.45 : -0.05) * Math.sin(Math.PI * p);
        }
        const m = E.inOut(clamp(mk(i)));
        const mt = m > 0 ? arc(tp, AP(i, l), m, 0.6) : tp;
        const lift = s.lift?.[i] ?? 0;
        tpos[i] = [mt[0], mt[1] + lift, mt[2]]; apos[i] = ap;
        const tint = s.tint?.[i] ?? null, tintT = s.tintTree?.[i] ?? tint;
        tc[i].set({ x: tpos[i][0], y: tpos[i][1] - l.h / 2, z: tpos[i][2], fade: has ? tf * g * (s.show?.[i] ?? 1) : 0, tint: tintT, tintK: 0.55, text: has ? cells[i] : "", refDist: rd });
        ac[i].set({ x: ap[0], y: ap[1] - l.h / 2, z: ap[2], fade: has ? af * g * (s.ashow?.[i] ?? 1) : 0, tint, tintK: 0.55, text: has ? cells[i] : "", refDist: rd });
        const sf = af * (s.slotFade ?? 1) * (i < (s.capShown ?? cap) ? 1 : 0);
        slots[i].set({ x: AP(i, l)[0], y: l.ay - l.h / 2 - 0.13, z: l.az, fade: sf * 0.95, tint: s.slotTint?.[i] ?? P.ink3, tintK: s.slotTint?.[i] ? 0.7 : 0.25 });
        pin(W, idx[i], [AP(i, l)[0], l.ay - l.h / 2 - 0.12, l.az + 0.75], sf * (s.idxOp ?? 1), { refDist: rd });
      }
      // tree cords: parent to child (drawn between the cards' current spots)
      for (let i = 1; i < cap; i++) {
        const q = (i - 1) >> 1, has = i < n && cells[i] !== null && cells[i] !== undefined && cells[q] !== null;
        const ef = has ? tf * (s.cordFade ?? 1) * (1 - clamp(gone[i] ?? 0)) * (1 - clamp(gone[q] ?? 0)) * (1 - E.inOut(clamp(Math.max(mk(i), mk(q))))) : 0;
        const a = [tpos[q][0], tpos[q][1] - l.h * 0.45, -0.18], b = [tpos[i][0], tpos[i][1] + l.h * 0.45, -0.18];
        cords[i].set(a, b, { fade: ef, h: -0.12, r: 0.045, color: s.cordTint?.[i] ?? "#E6DCC8", glow: s.cordTint?.[i] ? 0.5 : 0.1 });
      }
      cords[0].set([0, 0, 0], [0, 1, 0], { fade: 0 });
      (s.arcs || []).forEach(([a0, b0, col, k], q) => {
        const A = AP(a0, l), Bp = AP(b0, l);
        const t = clamp(k ?? 1), end = lerp3(A, Bp, t);
        arcs[q].set([A[0], A[1] + l.h / 2 + 0.05, A[2]], [end[0], end[1] + l.h / 2 + 0.05, end[2]], { fade: t > 0.02 ? 1 : 0, h: 0.6 + 0.25 * Math.abs(b0 - a0) * t, r: 0.05, color: col ?? P.coral, glow: 0.5 });
      });
      for (let q = (s.arcs || []).length; q < arcs.length; q++) arcs[q].set([0, 0, 0], [0, 1, 0], { fade: 0 });
      rings.forEach((r, q) => {
        const R = (s.rings || [])[q];
        if (!R) return r.set({ x0: 0, x1: 1, fade: 0 });
        const c = R.view === "arr" ? apos[R.i] : tpos[R.i], pad = 0.13;
        r.set({ x0: c[0] - l.w / 2 - pad, x1: c[0] + l.w / 2 + pad, y: c[1] - l.h / 2 - pad, h: l.h + 2 * pad, z: c[2], d: 0.3, fade: R.fade ?? 1, color: R.color ?? P.coral, glass: 0 });
      });
      const X = s.extra;
      loose.set(X ? { x: X.x, y: X.y - l.h / 2, z: X.z ?? 0.4, fade: X.fade ?? 1, tint: X.tint ?? null, tintK: 0.55, text: X.v, refDist: rd } : { fade: 0 });
    },
  };
}

/** The two tools: big centre card, then a compact pill in Tara's satchel (bottom left). draw(t, [t0, t1], o) */
export function tools(W) {
  const P = W.P;
  const NAMES = [["Binary tree", "up to two children", P.teal], ["Array", "jump to any index", P.indigo]];
  const big = NAMES.map(([n, s]) => tag(W, `<div style="text-align:center;background:${P.raised};border:3px solid ${P.coral};border-radius:20px;padding:18px 40px;box-shadow:0 18px 50px rgba(0,0,0,.2)">
    <div style="font-size:30px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:${P.ink3}">a tool you need</div>
    <div style="font-size:76px;font-weight:700;color:${P.ink};margin-top:2px">${n}</div>
    <div style="font-size:48px;font-weight:550;color:${P.ink2}">${s}</div></div>`, { size: 40 }));
  const small = NAMES.map(([n, , col]) => tag(W, `<div style="display:flex;align-items:center;gap:14px;background:${P.raised};border:2px solid ${P.coral};border-radius:14px;padding:8px 20px;box-shadow:0 10px 30px rgba(0,0,0,.18)">
    <span style="display:inline-block;width:30px;height:26px;border-radius:6px 6px 10px 10px;background:${col}"></span>
    <span style="font-size:44px;font-weight:650;color:${P.ink}">${n}</span></div>`, { size: 40 }));
  return (t, ts, o = {}) => {
    const hold = o.hold ?? 2.6;
    ts.forEach((t0, i) => {
      const k = ramp(t, t0, 0.5, E.outBack), drop = ramp(t, t0 + hold, 0.7, E.inOut);
      const sx = 60 + i * 390;
      hud(big[i], lerp(960, sx + 140, drop), lerp(o.y ?? 520, 990, drop), clamp(k) * (1 - ramp(t, t0 + hold + 0.5, 0.2)) * (o.always ? 0 : 1), { ax: -50, ay: -50, scale: lerp(0.9, 1, k) * lerp(1, 0.3, drop) });
      const on = o.always ? 1 : ramp(t, t0 + hold + 0.55, 0.25);
      hud(small[i], sx, 1020, on * (o.op ?? 1), { ax: 0, ay: -100, scale: 1 + 0.12 * Math.sin(Math.PI * clamp((t - t0 - hold - 0.55) / 0.4)) * (o.always ? 0 : 1) });
    });
  };
}

export const cardHtml = (P, inner, o = {}) => `<div style="text-align:${o.align ?? "center"};background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:18px;padding:${o.pad ?? "14px 36px"};box-shadow:0 18px 50px rgba(0,0,0,.18)">${inner}</div>`;
export const cap = (P, s) => `<div style="font-size:30px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3}">${s}</div>`;

export function counters(W) {
  const P = W.P, el = tag(W, "", { size: 40 });
  return (rows, op, o = {}) => {
    text(el, `<div style="background:${P.raised};border:2px solid ${o.edge ?? P.rule};border-radius:18px;padding:12px 30px 16px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:left;min-width:${o.minW ?? 280}px">${rows.map(([l, v, col], i) =>
      `<div style="font-size:30px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3};margin-top:${i ? 8 : 0}px">${l}</div><div style="font-family:'JetBrains Mono',monospace;font-size:${o.vsize ?? 76}px;font-weight:700;color:${col ?? P.ink};line-height:1.05">${v}</div>`).join("")}</div>`);
    hud(el, o.x ?? 1830, o.y ?? 170, op, { ax: o.ax ?? -100, ay: 0, scale: o.scale ?? 1 });
  };
}

export function docked(W) {
  const el = tag(W, "", { size: 40 });
  return (html, x, y, op, o = {}) => { text(el, html); hud(el, x, y, op, { ax: o.ax ?? -50, ay: o.ay ?? 0, scale: o.scale ?? 1 }); };
}

/** A cork board on the wall behind the tree. set({x, y, z, w, h, fade}) */
export function corkboard(W, o = {}) {
  const w = o.w ?? 9.4, h = o.h ?? 4.3;
  const b = bar(W, { w, d: 0.1 }), fr = bar(W, { w: w + 0.3, d: 0.06 });
  return {
    set(s = {}) {
      const f = s.fade ?? 1, x = s.x ?? 0, y = s.y ?? 2.1, z = s.z ?? -0.4;
      fr.set({ x, y: y - 0.15, z: z - 0.05, h: h + 0.3, fade: f, color: wood(W) });
      b.set({ x, y, z, h, fade: f, color: dark(W) ? "#3E5A62" : "#3F5C66" });
    },
  };
}

/** A low shelf for the array row. */
export function shelf(W, o = {}) {
  const top = bar(W, { w: o.w ?? 9.4, d: 1.3 }), body = bar(W, { w: (o.w ?? 9.4) - 0.2, d: 1.2 });
  return {
    set(s = {}) {
      const f = s.fade ?? 1, x = s.x ?? 0, z = s.z ?? 0.7, y = s.y ?? 0.2;
      body.set({ x, y: 0, z, h: y, fade: f, color: wood(W) });
      top.set({ x, y, z, h: 0.08, fade: f, color: woodTop(W) });
    },
  };
}
