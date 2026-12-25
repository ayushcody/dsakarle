// stk.js: the Stacks shorts' shared set-up, HUD pieces and the stack rig (the same file in each Stacks short).
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next frame, so every push, pop and step on screen is a real step of the tracer. Each stack item keeps its
// id (code/make_data.py) while it stays on the stack, so a slab lands, waits and leaves as one object.
import { studio, eyebrow, camRig, walker, pill, pin, tag, hud, text, clamp, lerp, E, ramp, win } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { canteen } from "./world.js";
import { stackPic } from "./stackpic.js";
import D from "./data.js";

export const F = D.frames;

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: o.fov ?? 32 }));
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Stacks");
  const c = (k, d = 1e9) => cue[k] ?? d;
  const bd = backdrop(W, { z: -9 });
  const cant = canteen(W, o.canteen);
  const world = (t, s = {}) => {
    W.mood({ sun: s.sun ?? 0.4, aperture: s.aperture ?? 0.0012, bloom: s.bloom ?? 0.4 });
    bd.set(t, { dark: 0, glow: s.glow ?? 0.05 });
    cant.set(t, { glow: s.lamps ?? 0.15, laptop: s.laptop ?? 0, screen: s.screen ?? 1 });
  };
  return { W, P, cue, DUR, brow, c, world, cant };
}

/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps on to its frame. */
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}
/** Cue keys for frames a..b: [[c("f"+n), n] ...], starting from frame `from` at t=0. */
export const keysFor = (c, from, a, b) => [[0, from], ...[...Array(b - a + 1)].map((_, k) => [c("f" + (a + k)), a + k])];
/** The frame shown at fpos (rounded). */
export const frameAt = (fp) => F[clamp(Math.round(fp), 0, F.length - 1)];

/** A cast member with a name pill (who · role) on the ground in front of where they stand. */
export function member(W, who, role, o = {}) {
  const pdz = o.pillDz ?? 0.6;
  const P = W.P, col = who === "Tara" ? P.teal : P.indigo;
  const w = walker(W, col, { scarf: who === "Tara" ? P.amber : P.coral, lantern: false });
  const name = pill(W, role ? `${who} <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${role}</span>` : who, { size: o.size ?? 44, weight: 700, color: col, style: `border:3px solid ${col}` });
  return {
    set(s = {}) {
      const sc = s.scale ?? 1.55, fade = s.fade ?? 1;
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 0, fade, face: s.face ?? 1, scale: sc, hop: s.hop ?? 0, refDist: 12 });
      pin(W, name, [s.x ?? 0, 0.06, (s.z ?? 0) + (s.pillDz ?? pdz)], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 12, scale: s.nameScale ?? 1 });
    },
  };
}
/** A small speaking hop at cue time th. */
export const hopAt = (t, th) => (t > th && t < th + 0.6 ? Math.sin(Math.PI * (t - th) / 0.6) * 0.3 : 0);

// ---------------------------------------------------------------- HUD (the pilot's)
export const mono = (s, c) => `<span style="font-family:'JetBrains Mono',monospace;${c ? `color:${c};` : ""}">${s}</span>`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
export function line1(P, html, o = {}) {
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:16px;padding:${o.pad ?? "12px 30px"};box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:${o.size ?? 48}px;font-weight:${o.weight ?? 600};color:${o.color ?? P.ink};text-align:center">${html}</div>`;
}
/** The rule card: the Stage's own words for a trace step (anchors). */
export const ruleCard = (P, at) => line1(P, esc(D.anchors[at]), { size: D.anchors[at].length > 40 ? 42 : 50, edge: P.coral, bw: 3 });
/** The right-column counter card: rows [[label, value, color], ...]. */
export function counterCard(P, rows, o = {}) {
  return `<div style="background:${P.raised};border:2px solid ${o.edge ?? P.rule};border-radius:18px;padding:10px 30px 14px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:left;min-width:${o.minW ?? 250}px">${rows.map(([l, val, col], i) =>
    `<div style="display:flex;align-items:baseline;justify-content:space-between;gap:26px;margin-top:${i ? 2 : 0}px"><span style="font-size:44px;font-weight:600;color:${P.ink3}">${l}</span><span style="font-family:'JetBrains Mono',monospace;font-size:${o.vsize ?? 76}px;font-weight:700;color:${col ?? P.ink};line-height:1.08">${esc(val)}</span></div>`).join("")}</div>`;
}
/** The predict card: "Pause · what happens next?" + the question (body), its options; then the answer. */
export function predictCard(P, p, ans, body) {
  const opts = p.options.map((v) => {
    const right = v === p.answer;
    return `<div style="min-width:120px;padding:4px 22px;border-radius:14px;border:3px solid ${ans && right ? P.found : P.rule};background:${ans && right ? P.found : P.raised};font-family:'JetBrains Mono',monospace;font-size:${p.options.some((x) => x.length > 3) ? 52 : 72}px;font-weight:700;color:${ans && right ? "#FFFFFF" : ans ? P.ink3 : P.ink}">${esc(v)}</div>`;
  }).join("");
  return `<div style="background:${P.raised};border:3px solid ${ans ? P.found : P.coral};border-radius:18px;padding:14px 36px 18px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
    <div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans ? P.foundInk : P.coralInk}">${ans ? "Answer" : "Pause · what happens next?"}</div>
    <div style="font-size:46px;font-weight:650;color:${P.ink};margin-top:6px">${body}</div>
    <div style="display:flex;gap:22px;justify-content:center;margin-top:12px">${opts}</div></div>`;
}
/** The fast-forward counter. */
export const stepCard = (P, i, n) => line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(i))} <span style="color:${P.ink3}">of</span> ${mono(String(n))}`, { size: 48 });
/** The cost card (time and space, from the lesson). */
export function costCard(P, lead) {
  return line1(P, `<div style="font-size:60px;font-weight:700">${mono(D.time, P.foundInk)} ${lead}</div><div style="font-size:44px;color:${P.ink2};margin-top:4px">${mono(D.space, P.coralInk)} space</div>`, { edge: P.found, bw: 3 });
}

/** The end card scene (s06): dusk at the canteen, lanterns lit, "Your turn. / Step through it yourself / Stage · <track label>". */
export function endScene(ctx, o = {}) {
  const { W, P, DUR, brow, world } = setup(ctx);
  const panel = "rgba(250,250,249,0.9)";
  const end = tag(W, `<div style="text-align:center;background:${panel};padding:34px 64px;border-radius:28px;box-shadow:0 24px 70px rgba(0,0,0,.18)">
    <div style="font-size:104px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
    <div style="font-size:52px;color:${P.ink};margin-top:10px">Step through it yourself</div>
    <div style="display:inline-block;margin-top:26px;padding:14px 34px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">Stage · ${esc(D.label)}</div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40, style: `background:${panel};padding:6px 18px;border-radius:12px` });
  const extra = o.make ? o.make(W) : null;
  const cam = camRig(o.cam ?? [{ t: 0, pos: [0.4, 3.2, 12.0], look: [0, 1.6, -0.6] }, { t: 0.2, pos: [0.0, 3.6, 13.6], look: [0, 1.9, -0.8], d: 3.6 }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    world(t, { sun: lerp(0.6, 1, dusk), lamps: lerp(0.5, 1, dusk), glow: dusk, bloom: 0.5 });
    if (extra) extra(t);
    const ek = ramp(t, 0.4, 0.7, E.out);
    hud(end, 960, 520, ek, { ax: -50, ay: -50, scale: lerp(0.94, 1, ek) });
    hud(mark, 1824, 1010, ek, { ax: -100, ay: -100 });
  }
  return { W, frame };
}

// ---------------------------------------------------------------- the stack rig
/**
 * rig = stackRig(W, {x, z, cap, w, h, gap, size, side, inAbove})
 * rig.set(t, fpos, {fade, hide (ids), tintOf(id, slot, frame) → [tint, k, edge, ink] | null, wall, topOp, idxOp})
 * Slabs: slot -> slot slides; in -> slot drops in on an arc; slot -> out lifts out; gone -> fades.
 * "in" waits beside the pile (side = +1 right, -1 left) or, with inAbove, hovers over the open top.
 */
export function stackRig(W, o = {}) {
  const P = W.P;
  const sp = stackPic(W, { cap: o.cap ?? 4, x: o.x ?? 0, z: o.z ?? 4.4, w: o.w ?? 2.0, h: o.h ?? 0.62, gap: o.gap ?? 0.08 });
  const slabs = {};
  for (const [id, lab] of Object.entries(D.labels)) slabs[id] = sp.slab(lab, { size: o.size ?? 72 });
  const side = o.side ?? 1, ww = sp.w + 0.48;
  const slotPose = (i) => [sp.x, sp.slotY(i), sp.z];
  const inPose = (f) => (o.inAbove ? [sp.x, sp.slotY(sp.cap) + 0.35, sp.z] : [sp.x + side * (ww / 2 + 0.35 + sp.w / 2), sp.slotY(f.stack.ids.length), sp.z]);
  const outPose = (f) => (o.inAbove ? [sp.x, sp.slotY(sp.cap) + 0.6, sp.z] : [sp.x + side * (ww / 2 + 0.35 + sp.w / 2), sp.slotY(f.stack.ids.length) + 0.5, sp.z]);
  const pose = (f, id) => {
    const k = f.stack.ids.indexOf(id);
    if (k >= 0) return { p: slotPose(k), kind: "slot", slot: k };
    if (f.stack.in === id) return { p: inPose(f), kind: "in" };
    if (f.stack.out === id) return { p: o.toOf ? o.toOf(id) : outPose(f), kind: "out" };
    return null;
  };
  return {
    sp, slabs,
    /** world centre of the top slab at frame f (or the floor of the pile when empty) */
    topAt: (f) => sp.at(Math.max(0, f.stack.ids.length - 1)),
    set(t, fpos, s = {}) {
      const LAST = F.length - 1, fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = clamp(fp - k), A = F[k], B = F[Math.min(k + 1, LAST)];
      const fade = s.fade ?? 1, ue = E.inOut(u), hov = Math.sin(t * 2.6) * 0.05;
      const n = lerp(A.stack.ids.length, B.stack.ids.length, u > 0.5 ? 1 : 0);
      for (const [id, sl] of Object.entries(slabs)) {
        const a = pose(A, id), b = pose(B, id);
        let p = null, op = 1, kind = null, slot = -1, sc = 1;
        const oS = o.outScale ?? 1;
        if (a && b) {
          const lift = a.kind !== b.kind ? Math.sin(Math.PI * ue) * 0.45 : 0;
          p = [lerp(a.p[0], b.p[0], ue), lerp(a.p[1], b.p[1], ue) + lift, lerp(a.p[2], b.p[2], ue)];
          kind = u < 0.5 ? a.kind : b.kind; slot = u < 0.5 ? (a.slot ?? -1) : (b.slot ?? -1);
          sc = lerp(a.kind === "out" ? oS : 1, b.kind === "out" ? oS : 1, ue);
        } else if (b) { // arrives: from the in spot (a push) or fades in where it is
          const a0 = b.kind === "slot" ? (o.fromOf ? o.fromOf(B, id) : inPose(A)) : b.p;
          p = [lerp(a0[0], b.p[0], ue), lerp(a0[1], b.p[1], ue) + (b.kind === "slot" ? Math.sin(Math.PI * ue) * (o.fromOf ? 1.6 : 0.45) : 0.4 * (1 - ue)), lerp(a0[2], b.p[2], ue)];
          op = clamp(u * (o.fromOf ? 6 : 2.5)); kind = b.kind; slot = b.slot ?? -1;
        } else if (a) { // leaves: lifts away and fades
          p = [a.p[0] + side * 0.4 * ue, a.p[1] + 0.9 * ue, a.p[2]];
          op = 1 - clamp(u * 1.6); kind = a.kind; slot = a.slot ?? -1; sc = a.kind === "out" ? oS : 1;
        }
        if (!p || (s.hide && s.hide.includes(id))) { sl.set({ fade: 0 }); continue; }
        if (kind === "in" || kind === "out") p[1] += hov;
        const fr = u < 0.5 ? A : B;
        const top = kind === "slot" && slot === fr.stack.ids.length - 1;
        const tc = s.tintOf ? s.tintOf(id, slot, fr, kind) : null;
        const [tint, tk, edge, ink] = tc ?? (kind === "in" ? [P.coral, 0, P.coral, P.coralInk] : kind === "out" ? [P.coral, 0, P.coral, P.coralInk] : top ? [P.coral, 0, P.coral, P.coralInk] : [P.raised, 0, P.edge, P.ink]);
        sl.set({ x: p[0] + (s.dx ?? 0), y: p[1] + (s.liftOf ? s.liftOf(id, kind, fr) : 0), z: p[2], fade: fade * op, tint, tintK: tk, edge, color: ink, refDist: s.refDist ?? 12, scale: (s.scaleOf ? s.scaleOf(id) : 1) * sc });
      }
      const fr = u < 0.5 ? A : B;
      sp.set({ dx: s.dx ?? 0, fade: fade * (s.picOp ?? 1), n, top: fr.stack.ids.length - 1, topOp: (s.topOp ?? 1) * (fr.stack.ids.length > 0 ? 1 : 0), idxOp: s.idxOp ?? 0.8, refDist: s.refDist ?? 12, wallColor: s.wall });
    },
  };
}
export { E, ramp, win, clamp, lerp, tag, hud, text, pin, pill };
