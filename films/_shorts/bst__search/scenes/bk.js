// bk.js: the Binary Search Trees shorts' shared set-up, HUD cards and the door-garden rig (same file in each BST short).
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next one, so every step of curr and parent, every role, every value on a door is a real step of the tracer.
// World (world.js, copied unchanged from the BST lesson film): Arjun's garden of higher-or-lower doors in the forest
// clearing; the doors shrink into the site's node tiles (node: 1) for the Stage picture. Arjun walks as curr, Tara as
// parent (the trace's pointers), each with a name pill on the ground.
import { studio, eyebrow, walker, pill, tag, text, hud, clamp, lerp, E, ramp, win, camRig } from "./lib.js";
import { cinematic } from "./cine.js";
import { garden, doorTree, card2, mono, cap, ring, moodOf, pin, pad } from "./world.js";
import D from "./data.js";

export { E, ramp, win, clamp, lerp, camRig, tag, text, hud, pill, pin, mono, cap, ring, moodOf, card2, pad };
export const N = D.frames.length;
export const LAY = D.layout;
export const BY = Object.fromEntries(LAY.map((n) => [n.id, n]));
export const idOf = (v) => LAY.find((n) => n.v === v)?.id;

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }), { fogNear: 34, fogFar: 140 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, o.topic ?? "Binary search trees");
  const gd = garden(W, { cz: -1 });
  const c = (k, d = 1e9) => cue[k] ?? d;
  return { W, P, DUR, brow, c, gd };
}

/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps on to its frame. */
export function fposAt(t, keys, d = 0.55) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}
export const frameAt = (fp) => D.frames[clamp(Math.round(fp), 0, N - 1)];

/** A cast member with a name pill on the ground in front of them (never above the head: the top belongs to the HUD). */
export function member(W, who, role = "") {
  const P = W.P, col = who === "Tara" ? P.teal : P.indigo;
  const w = walker(W, col, { scarf: who === "Tara" ? P.amber : P.coral, lantern: false });
  const name = pill(W, "", { size: 44, weight: 700, color: col, style: `border:3px solid ${col}` });
  return {
    set(s = {}) {
      const fade = s.fade ?? 1, r = s.role ?? role;
      text(name, r ? `${who} <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${r}</span>` : who);
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 0, fade, face: s.face ?? 1, scale: s.scale ?? 1.6, refDist: 12, hop: s.hop ?? 0, glow: 0.3 });
      pin(W, name, [(s.x ?? 0) + (s.side ?? 0) * 2.05, 0.06, (s.z ?? 0) + lerp(1.05, -0.35, Math.abs(s.side ?? 0))], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 12 });
    },
  };
}
/** A speaking hop: small bounces while a line is said. */
export const talk = (t, t0, t1) => 0.07 * Math.abs(Math.sin((t - t0) * 7)) * win(t, t0, t1, 0.2);

// ---------------------------------------------------------------- HUD (docked cards, the Stage's own words)
const box = (P, inner, edge, pad = "14px 34px") => `<div style="background:${P.raised};border:3px solid ${edge};border-radius:18px;padding:${pad};box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">${inner}</div>`;
/** The rule card: the anchor of the frame's step, in the Stage's words ("Visit: write…" → name + second line). */
export function ruleHtml(P, at) {
  const a = D.anchors[at] ?? "";
  const k = a.search(/: |; /);
  const head = k > 0 ? a.slice(0, k) : a, tail = k > 0 ? a.slice(k + 2) : "";
  return box(P, `<div style="font-size:50px;font-weight:650;color:${P.ink};white-space:nowrap">${head}</div>${tail ? `<div style="font-family:'JetBrains Mono',monospace;font-size:40px;color:${P.coralInk};margin-top:4px;white-space:nowrap">${tail}</div>` : ""}`, P.coral);
}
export function counterHtml(P, label, value, o = {}) {
  return box(P, `${cap(label, P.ink3, 30)}<div style="font-family:'JetBrains Mono',monospace;font-size:${o.size ?? 76}px;font-weight:700;color:${o.color ?? P.ink};line-height:1.1">${value}</div>${o.sub ? `<div style="font-size:36px;font-weight:600;color:${P.ink2};margin-top:4px">${o.sub}</div>` : ""}`, o.edge ?? P.rule, "12px 30px");
}
export function stepHtml(P, i) {
  return box(P, `<div style="font-size:48px;font-weight:650;white-space:nowrap"><span style="color:${P.coralInk}">▸▸</span> step ${mono(String(i), P.ink, 54)} <span style="color:${P.ink3}">of</span> ${mono(String(N - 1), P.ink, 54)}</div>`, P.rule, "10px 30px");
}
/** The predict card: "Pause. What happens next?" held, then the answer in found-green. */
export function predictHtml(P, question, answer, answered, hold) {
  return box(P, `<div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${answered ? P.foundInk : P.coralInk}">${answered ? "Answer" : "Pause · what happens next?"}</div>
    <div style="font-size:52px;font-weight:650;color:${P.ink};margin-top:6px;white-space:nowrap">${answered ? answer : ring(P, hold) + question}</div>`, answered ? P.found : P.coral, "16px 36px");
}
/** A docked HUD element for the boxed html above: d.set(html, x, y, op, {ax, ay, scale}). */
export function dock(W) {
  const el = tag(W, "", { size: 40 });
  return { el, set(html, x, y, op, o = {}) { text(el, html); hud(el, x, y, op, { ax: o.ax ?? -50, ay: o.ay ?? -50, scale: o.scale ?? 1 }); } };
}
export function lineHtml(P, inner, edge) { return box(P, `<div style="font-size:52px;font-weight:650;white-space:nowrap">${inner}</div>`, edge ?? P.rule, "12px 34px"); }
export function costHtml(P) {
  const k = D.time.indexOf(": "), time = k > 0 ? D.time.slice(0, k) : D.time, note = k > 0 ? D.time.slice(k + 2) : "";
  return box(P, `<div style="font-size:54px;font-weight:650;white-space:nowrap">${mono(time, P.coralInk, 64)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk, 64)} space</div>${note ? `<div style="font-size:38px;color:${P.ink2};margin-top:4px;white-space:nowrap">${note.replace(/O\(([^)]*)\)/g, (m) => mono(m, P.ink, 40, 650))}</div>` : ""}`, P.rule, "12px 34px");
}

/** The end card over the world at dusk: "Your turn. / Step through it yourself / Stage · <track label>". */
export function endCard(W) {
  const P = W.P, bg = "rgba(250,250,249,0.9)";
  const end = tag(W, `<div style="text-align:center;background:${bg};padding:34px 64px;border-radius:28px;box-shadow:0 24px 70px rgba(0,0,0,.18)">
    <div style="font-size:104px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
    <div style="font-size:52px;color:${P.ink};margin-top:10px">Step through it yourself</div>
    <div style="display:inline-block;margin-top:26px;padding:14px 34px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">Stage · <span style="font-family:'JetBrains Mono',monospace">${D.label}</span></div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40, style: `background:${bg};padding:6px 18px;border-radius:12px` });
  return (t) => { const ek = ramp(t, 0.4, 0.7, E.out); hud(end, 960, 520, ek, { ax: -50, ay: -50, scale: lerp(0.94, 1, ek) }); hud(mark, 1824, 1010, ek, { ax: -100, ay: -100 }); };
}

// ---------------------------------------------------------------- the door-garden rig
export const GARDEN = { SX: 1.55, SZ: 2.3, z0: -3.6 };
const ROLE = { compare: "cmp", visited: "visited", discarded: "gone", found: "found", changed: "changed", focus: "live" };
const EDGE = { focus: "path", visited: "path", found: "found", changed: "new" };
/**
 * doors(W, o) → { T, pos(id), spot(id) [x, z], set(t, fpos, s) }. s: { node 0 (doors)..1 (the site's node tiles),
 *   roleOf(F, id) override, open(id), lift(id), lit(id), show(id), floatAt(F, id) → [x, z] for a floating node,
 *   edgeOf(F, id) override, posOf(id) override, labelOp, refDist, ptrs 0..1 (Arjun = curr, Tara = parent), cast {arjun, tara} }
 */
export function doors(W, o = {}) {
  const g = { ...GARDEN, ...o };
  const nodes = LAY.map((n) => ({ v: n.id, d: n.d, x: n.x, p: n.p, side: n.side }));
  const T = doorTree(W, nodes, { SX: g.SX, SZ: g.SZ, z0: g.z0, ds: g.ds ?? 1, ts: g.ts ?? 1 });
  const spot = (id) => T.base[id];
  /** the empty slot under a node on one side (where a new leaf would hang) */
  const slot = (pid, side) => { const [x, z] = spot(pid); return [x + (side === "left" ? -1 : 1) * g.SX * 0.75, z + g.SZ]; };
  return {
    T, spot, slot, pos: (id) => T.pos(id),
    set(t, fp, s = {}) {
      const k = clamp(Math.floor(fp + 1e-6), 0, N - 1), u = clamp(fp - k), A = D.frames[k], B = D.frames[Math.min(k + 1, N - 1)];
      const Fr = u < 0.5 ? A : B;
      const there = (F, id) => id in F.values;
      const floatOf = (F, id) => F.floating.includes(id) || (there(F, id) && !(id in F.hang));
      const where = (F, id) => (floatOf(F, id) ? (s.floatAt ? s.floatAt(F, id) : spot(id)) : spot(id));
      T.set(t, {
        node: s.node ?? 1, refDist: s.refDist ?? 14, labelOp: s.labelOp ?? 1,
        show: (id) => (s.show ? s.show(id) : 1) * lerp(there(A, id) ? 1 : 0, there(B, id) ? 1 : 0, u),
        role: (id) => (s.roleOf ? s.roleOf(Fr, id) : ROLE[Fr.marks[id]] ?? "live"),
        text: (id) => String(Fr.values[id] ?? BY[id].v),
        posOf: (id) => { if (s.posOf) { const p = s.posOf(id); if (p) return p; } const a = where(A, id), b = where(B, id), e = E.inOut(u); return [lerp(a[0], b[0], e), lerp(a[1], b[1], e)]; },
        lift: (id) => (s.lift ? s.lift(id) : 0) + (floatOf(Fr, id) ? 0.35 : 0) + (Fr.marks[id] === "compare" ? 0.15 : 0),
        open: s.open, lit: s.lit,
        edge: (id) => { if (s.edgeOf) { const r = s.edgeOf(Fr, id); if (r) return r; } if (!(id in Fr.hang) || Fr.hang[id] === null) return "none"; if (Fr.edges[id]) return EDGE[Fr.edges[id]] ?? "path"; return Fr.marks[id] === "discarded" ? "gone" : "live"; },
        edgeDraw: s.edgeDraw,
      });
      // the pointers: Arjun = curr, Tara = parent; null curr stands on the empty slot under parent
      const at = (F, name) => { const id = F[name]; if (id) return spot(id); if (name === "curr" && F.parent && F.vars.curr === null && F.at !== "done") { const pv = F.vars.parent, side = F.vars.val > pv ? "right" : "left"; return slot(F.parent, side); } return null; };
      const cast = s.cast ?? {};
      [["arjun", "curr"], ["tara", "parent"]].forEach(([who, name]) => {
        const m = cast[who]; if (!m) return;
        const a = at(A, name), b = at(B, name), pa = a ?? b, pb = b ?? a;
        if (!pa) { m.set({ fade: 0, nameOp: 0 }); return; }
        const pop = a && b ? 1 : a ? 1 - u : u, e = E.inOut(u);
        const off = name === "curr" ? 0.55 : -0.55;
        // the name pill stands beside the walker (curr right, parent left) where the node has children it would hide
        const kids = (F) => (F[name] && Object.values(F.hang).includes(F[name]) ? 1 : 0), side = lerp(kids(a ? A : B), kids(b ? B : A), e) * Math.sign(off);
        m.set({ x: lerp(pa[0], pb[0], e) + off, z: lerp(pa[1], pb[1], e) + 1.0, face: 1, scale: 1.25, side, fade: (s.ptrs ?? 1) * pop, nameOp: (s.ptrs ?? 1) * pop, role: name, hop: Math.sin(Math.PI * (a && b && (a[0] !== b[0] || a[1] !== b[1]) ? u : 0)) * 0.5 });
      });
      return Fr;
    },
  };
}
