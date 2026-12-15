// desk.js: film-only props and HUD pieces for the Sorting film ("Cards in Hand, Papers on the Desk").
//   veranda(W, o)        the school veranda: a raised plinth, a back wall with windows and a door, pillars, a roof beam
//   desk(W)              a wooden desk. set({x, z, w, d, fade})
//   crate(W)             a wooden crate. set({x, y, z, fade, s})
//   pcard(W, o)          an upright playing card / exam paper with a big number. set({x, y, z, rz, fade, tint, tintK, text, ...})
//   row(W, n, o)         an array row: cards on slots, index digits under them. set({x0, z, cells, show, lift, dx, tint, ...})
//   stack(W, max, o)     a stack of paper sheets with an optional top label. set({x, z, count, color, top, fade})
//   arc(a, b, k, h)      a point on a hop from a to b
//   tools(W)             the two tool cards (Array: swap, Split in half): centre, then into Tara's satchel
//   counters(W), docked(W), cardHtml(P, inner, o)   docked HUD cards
import { THREE, E, ramp, lerp, clamp, tag, hud, pin, text, tile, bar } from "./lib.js";

export const dark = (W) => W.P.ink === "#F5F5F4";
/** chalk-white text for labels written on the chalkboard */
export const chalk = (W) => (dark(W) ? "#ECEAE4" : "#E6EEE9");
/** Dark theme only: a warm key and fill on the desk and a lifted fog, so no frame reads as an empty black field.
 *  Called once per scene (veranda() does it); idempotent. */
export function warmth(W) {
  if (!dark(W) || W._warm) return;
  W._warm = true;
  W.scene.add(new THREE.HemisphereLight(new THREE.Color("#FFE9D2"), new THREE.Color("#5A4636"), 0.75));
  const k = new THREE.DirectionalLight(new THREE.Color("#FFCF9A"), 1.1); k.position.set(-3, 7, 12); W.scene.add(k); W.scene.add(k.target);
  const f = new THREE.DirectionalLight(new THREE.Color("#C9D8F0"), 0.35); f.position.set(6, 4, 10); W.scene.add(f); W.scene.add(f.target);
  const mood = W.mood, lift = new THREE.Color("#3B3530");
  if (mood) W.mood = (m = {}) => { mood(m); W.scene.fog.color.lerp(lift, 0.55); };
  W.scene.background = new THREE.Color("#2A2622");
}
/** warm paper (white tiles bloom under the sun, so keep paper a little warm and under the threshold) */
export const paper = (W) => (dark(W) ? "#5E5750" : "#EFE6D6");
export const wood = (W) => (dark(W) ? "#4A3A2C" : "#9C7653");
export const woodTop = (W) => (dark(W) ? "#5C4836" : "#B88D63");

export function arc(a, b, k, h = 1.2) {
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + h * Math.sin(Math.PI * k), lerp(a[2], b[2], k)];
}

export function veranda(W, o = {}) {
  warmth(W);
  const P = W.P, dk = dark(W);
  const plinth = bar(W, { w: o.w ?? 30, d: o.d ?? 10 });
  const wall = bar(W, { w: o.w ?? 30, d: 0.3 });
  const wins = [...Array(o.wins ?? 6)].map(() => bar(W, { w: 1.4, d: 0.06 }));
  const door = bar(W, { w: 1.5, d: 0.06 });
  const pillars = [...Array(o.pillars ?? 0)].map(() => bar(W, { w: 0.34, d: 0.34 }));
  const beam = bar(W, { w: (o.w ?? 30) + 0.6, d: 0.5 });
  const wcol = dk ? "#4A5B68" : "#8FA8B6", wincol = dk ? "#25313B" : "#4A6372";
  return {
    set(s = {}) {
      const fade = s.fade ?? 1, cx = s.cx ?? 0, z0 = s.z ?? -3.2, H = 4.6, glow = s.glow ?? 0;
      plinth.set({ x: cx, z: z0 + 4.2, y: -0.2, h: 0.21, fade, color: dk ? "#5A4E44" : "#C9B08E" });
      wall.set({ x: cx, z: z0, h: H, fade, color: wcol });
      wins.forEach((m, i) => {
        const x = cx + (i - (wins.length - 1) / 2) * 4.2 + (i >= wins.length / 2 ? 1.2 : -1.2);
        const c = new THREE.Color(wincol).lerp(new THREE.Color("#FFB866"), glow);
        m.set({ x, y: 1.4, z: z0 + 0.17, h: 1.5, fade, color: "#" + c.getHexString() });
      });
      door.set({ x: cx - 10.5, y: 0, z: z0 + 0.17, h: 2.5, fade, color: dk ? "#2E241C" : "#8A6A4E" });
      pillars.forEach((m, i) => m.set({ x: cx + (i - (pillars.length - 1) / 2) * (o.pgap ?? 5.6), z: z0 + 0.45, h: H, fade: fade * (s.pillarFade ?? 1), color: dk ? "#5E554B" : "#D9C7A8" }));
      beam.set({ x: cx, y: H, z: z0 + 0.4, h: 0.32, fade: fade * (o.beam ? 1 : 0), color: dk ? "#5B4636" : "#A57E5A" });
    },
  };
}

/** The school chalkboard: a dark slate in a wooden frame, the backdrop for the diagrams. set({x, y, z, w, h, fade}) */
export function board(W, o = {}) {
  warmth(W);
  const w = o.w ?? 16, h = o.h ?? 6;
  const slate = bar(W, { w, d: 0.12 }), fr = bar(W, { w: w + 0.4, d: 0.08 });
  return {
    set(s = {}) {
      const f = s.fade ?? 1, x = s.x ?? 0, y = s.y ?? 0, z = s.z ?? -1.5;
      fr.set({ x, y: y - 0.2, z: z - 0.08, h: h + 0.4, fade: f, color: wood(W) });
      slate.set({ x, y, z, h, fade: f, color: dark(W) ? "#3A524C" : "#3C5A51" });
    },
  };
}

export function desk(W, o = {}) {
  const w = o.w ?? 5, d = o.d ?? 2;
  const top = bar(W, { w, d }), legs = [0, 1, 2, 3].map(() => bar(W, { w: 0.12, d: 0.12 }));
  return {
    set(s = {}) {
      const fade = s.fade ?? 1, x = s.x ?? 0, z = s.z ?? 0, h = s.h ?? 0.62;
      top.set({ x, y: h, z, h: 0.1, fade, color: woodTop(W) });
      legs.forEach((l, i) => l.set({ x: x + (i % 2 ? 1 : -1) * (w / 2 - 0.15), z: z + (i < 2 ? 1 : -1) * (d / 2 - 0.15), h, fade, color: wood(W) }));
    },
  };
}

export function crate(W) {
  const b = bar(W, { w: 1.3, d: 0.9 }), lid = bar(W, { w: 1.38, d: 0.98 });
  return {
    set(s = {}) {
      const f = s.fade ?? 1, x = s.x ?? 0, y = s.y ?? 0, z = s.z ?? 0;
      b.set({ x, y, z, h: 0.8, fade: f, color: wood(W) });
      lid.set({ x, y: y + 0.8, z, h: 0.06, fade: f * (s.lid ?? 1), color: woodTop(W) });
    },
  };
}

/** an upright card: a thin paper tile with a big number on its face */
export function pcard(W, o = {}) {
  const t = tile(W, "", { w: o.w ?? 0.86, h: o.h ?? 1.2, d: o.d ?? 0.08, size: o.size ?? 84, weight: 700 });
  return {
    t,
    set(s = {}) {
      const has = s.text !== undefined && s.text !== null && s.text !== "";
      t.set({ ...s, tint: s.tint ?? paper(W), tintK: s.tint ? (s.tintK ?? 0.5) : 1, text: has ? String(s.text) : "", labelOp: has ? (s.labelOp ?? 1) : 0, refDist: s.refDist ?? 12 });
    },
  };
}

/** An array row: n cards over n slots, with index digits in front. */
export function row(W, n, o = {}) {
  const P = W.P, gap = o.gap ?? 1.2;
  const cards = [...Array(n)].map(() => pcard(W, { w: o.w ?? 1.0, h: o.h ?? 1.0, d: 0.45, size: o.size ?? 84 }));
  const slots = [...Array(n)].map(() => tile(W, null, { w: (o.w ?? 1.0) * 1.04, h: 0.06, d: 0.9 }));
  const idx = [...Array(n)].map((_, i) => tag(W, String(i), { font: "mono", size: o.idxSize ?? 46, weight: 600, color: P.ink3 }));
  return {
    n, cards, X: (i, x0 = o.x0 ?? 0) => x0 + i * gap,
    set(s = {}) {
      const fade = s.fade ?? 1, x0 = s.x0 ?? o.x0 ?? 0, z = s.z ?? 0, y = s.y ?? 0, g = s.gap ?? gap;
      for (let i = 0; i < n; i++) {
        const sh = s.show ? clamp(s.show[i] ?? 0) : 1, v = s.cells ? s.cells[i] : null, has = v !== null && v !== undefined;
        const x = x0 + i * g + (s.dx ? s.dx[i] ?? 0 : 0), lift = s.lift ? s.lift[i] ?? 0 : 0;
        const ghost = s.ghost ? clamp(s.ghost[i] ?? 0) : 0;
        slots[i].set({ x: x0 + i * g, y, z, fade: fade * sh * (s.slotOp ?? 0.9), tint: s.slotTint?.[i] ?? P.ink3, tintK: s.slotTint?.[i] ? 0.7 : 0.25 });
        cards[i].set({ x, y: y + 0.07, z: z + (s.dz ? s.dz[i] ?? 0 : 0), lift, fade: has ? fade * sh * lerp(1, 0.4, ghost) : 0, tint: s.tint?.[i] ?? null, tintK: s.tintK ?? 0.5, text: has ? v : "", color: ghost > 0.5 ? P.ink3 : P.ink, refDist: s.refDist ?? 12 });
        pin(W, idx[i], [x0 + i * g, y + 0.02, z + 0.85], fade * sh * (s.idxOp ?? 1), { refDist: s.refDist ?? 12 });
      }
    },
  };
}

/** A stack of paper sheets (up to max), each a thin slab; the top sheet can carry a label. */
export function stack(W, max = 12, o = {}) {
  const sheets = [...Array(max)].map(() => bar(W, { w: o.w ?? 1.0, d: o.d ?? 0.72 }));
  const lab = tag(W, "", { font: "mono", size: o.size ?? 64, weight: 700, color: W.P.ink });
  return {
    set(s = {}) {
      const f = s.fade ?? 1, x = s.x ?? 0, z = s.z ?? 0, y = s.y ?? 0, n = s.count ?? max, th = s.th ?? 0.06;
      sheets.forEach((m, i) => {
        const on = i < n;
        m.set({ x: x + Math.sin(i * 2.3) * 0.03, y: y + i * th, z: z + Math.cos(i * 1.7) * 0.03, h: th * 0.8, fade: on ? f : 0, color: i === n - 1 && s.topColor ? s.topColor : s.color ?? paper(W), edge: s.edge });
      });
      if (s.top !== undefined) text(lab, String(s.top));
      pin(W, lab, [x, y + n * th + 0.32, z], s.top !== undefined && n > 0 ? f * (s.labelOp ?? 1) : 0, { refDist: s.refDist ?? 12 });
    },
    topY: (s) => (s.y ?? 0) + (s.count ?? max) * (s.th ?? 0.06),
  };
}

/** The two tools: big centre card, then a compact pill in Tara's satchel (bottom left). draw(t, [t0, t1], o) */
export function tools(W) {
  const P = W.P;
  const NAMES = [["Array", "swap two boxes", P.teal], ["Split in half", "a pile of one is sorted", P.indigo]];
  const big = NAMES.map(([n, s]) => tag(W, `<div style="text-align:center;background:${P.raised};border:3px solid ${P.coral};border-radius:20px;padding:18px 40px;box-shadow:0 18px 50px rgba(0,0,0,.2)">
    <div style="font-size:30px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:${P.ink3}">a tool you need</div>
    <div style="font-size:76px;font-weight:700;color:${P.ink};margin-top:2px">${n}</div>
    <div style="font-size:48px;font-weight:550;color:${P.ink2}">${s}</div></div>`, { size: 40 }));
  const small = NAMES.map(([n, , col]) => tag(W, `<div style="display:flex;align-items:center;gap:14px;background:${P.raised};border:2px solid ${P.coral};border-radius:14px;padding:8px 20px;box-shadow:0 10px 30px rgba(0,0,0,.18)">
    <span style="display:inline-block;width:30px;height:26px;border-radius:6px 6px 10px 10px;background:${col}"></span>
    <span style="font-size:44px;font-weight:650;color:${P.ink}">${n}</span></div>`, { size: 40 }));
  const satchel = tag(W, `<span style="font-size:30px;font-weight:650;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3}">Tara's satchel</span>`, { size: 30 });
  return (t, ts, o = {}) => {
    const hold = o.hold ?? 2.6;
    ts.forEach((t0, i) => {
      const k = ramp(t, t0, 0.5, E.outBack), drop = ramp(t, t0 + hold, 0.7, E.inOut);
      const sx = 60 + i * 330;
      hud(big[i], lerp(960, sx + 140, drop), lerp(500, 990, drop), clamp(k) * (1 - ramp(t, t0 + hold + 0.5, 0.2)) * (o.always ? 0 : 1), { ax: -50, ay: -50, scale: lerp(0.9, 1, k) * lerp(1, 0.3, drop) });
      const on = o.always ? 1 : ramp(t, t0 + hold + 0.55, 0.25);
      hud(small[i], sx, 1010, on * (o.op ?? 1), { ax: 0, ay: -100, scale: 1 + 0.12 * Math.sin(Math.PI * clamp((t - t0 - hold - 0.55) / 0.4)) * (o.always ? 0 : 1) });
    });
    const any = o.always ? 1 : ramp(t, ts[0] + hold + 0.55, 0.25);
    hud(satchel, 64, 918, any * (o.op ?? 1) * (o.label ?? 1), { ax: 0, ay: -100 });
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
