// arr.js: the Arrays shorts' shared set-up and the array rig (the same file in every arrays__* short).
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next frame, so every slide, write, delete, pointer move and mark on screen is a real step of the tracer.
// The row stands in the locker corridor (world.js, copied from the Arrays lesson film): box i sits in front of locker i.
// Values are tracked by identity (every value in a preset is distinct), so a number that moves slides between slots.
import { studio, eyebrow, walker, pill, pin, tag, text, hud, clamp, lerp, E, ramp, win, pointer, v3 } from "./lib.js";
import { cinematic } from "./cine.js";
import { corridor, arrayRow } from "./world.js";
import D from "./data.js";

export const RZ = 5.4;                 // the row's z (in front of the lockers, as in the lesson film)
export const N = D.slots;              // slots drawn
export const BX = (i) => i;            // box i's x = locker i's x
export const TOP = 1.12;               // top of a value box (slot plate 0.22 + box 0.9)
export const PZ = RZ + 1.6;            // where the Stage's pointer markers lie
/** The standard row shot: the whole row with room for the rule card above and a line below. k > 1 pulls back, dx pans. */
export const rowCam = (k = 1, dx = 0, o = {}) => {
  const f = k * Math.max(1, N / 5), cx = (N - 1) / 2 + dx;
  return { pos: [cx + (o.px ?? 0), 3.5 * f, RZ + 8.6 * f], look: [cx, o.ly ?? 0.5, RZ], ...o.key };
};

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: 32 }), { fogNear: o.fogNear ?? 16, fogFar: o.fogFar ?? 80 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Arrays");
  const c = (k, d = 1e9) => cue[k] ?? d;
  const cor = corridor(W, { n: 60 });
  return { W, P, cue, DUR, brow, c, cor };
}

/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps one frame on. */
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}
/** The trace frame on screen at fpos (rounded). */
export const frameAt = (fpos) => D.frames[clamp(Math.round(fpos), 0, D.frames.length - 1)];

/** pin(), but the pill is nudged so its whole box stays inside the frame; once its owner is well outside, it fades out. */
export function pinIn(W, el, p, op, o = {}) {
  const q = v3(p[0], p[1], p[2]), dist = W.camera.position.distanceTo(q); q.project(W.camera);
  const x = (q.x * 0.5 + 0.5) * 1920, y = (-q.y * 0.5 + 0.5) * 1080;
  const s = Math.max(o.refDist ? clamp(o.refDist / dist, 0.35, 2.5) : 1, (o.minPx ?? 40) / el.__size);
  const hw = el.offsetWidth * s / 2 + 24, hh = el.offsetHeight * s / 2 + 24;
  const dx = clamp(x, hw, 1920 - hw) - x, dy = clamp(y, hh, 1080 - hh) - y;
  const off = Math.max(Math.abs(dx) / hw, Math.abs(dy) / (hh * 1.6));
  pin(W, el, p, op * (1 - clamp((off - 1) / 0.4)), { ...o, dx, dy });
}

/** A cast member with a name pill (who · role) on the ground in front of them, never above the head. */
export function member(W, who, role, o = {}) {
  const P = W.P, col = who === "Tara" ? P.teal : P.indigo;
  const w = walker(W, col, { scarf: who === "Tara" ? P.amber : P.coral, lantern: false });
  const name = pill(W, role ? `${who} <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${role}</span>` : who, { size: 44, weight: 700, color: col, style: `border:3px solid ${col}` });
  const carry = tag(W, "", { font: "mono", size: 72, weight: 700, color: P.ink });
  return {
    set(s = {}) {
      const sc = s.scale ?? 1.3, fade = s.fade ?? 1, x = s.x ?? 0, y = s.y ?? 0, z = s.z ?? 0, face = s.face ?? 1;
      w.set({ x, y, z, fade, face, scale: sc, hop: s.hop ?? 0 });
      pinIn(W, name, [x, 0.06, z + (s.pillDz ?? 0.95)], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 9, minPx: 44 });
      // a number the character carries, held up beside them (a key value: >= 72 px)
      const has = s.carry !== undefined && s.carry !== null;
      if (has) text(carry, `<span style="background:${P.raised};border:3px solid ${s.carryEdge ?? P.amber};border-radius:14px;padding:0 20px;color:${s.carryColor ?? P.ink}">${s.carry}</span>`);
      pin(W, carry, [x + 0.62 * face, y + (s.hop ?? 0) + 1.0 * sc / 1.3, z + 0.2], has ? fade * (s.carryOp ?? 1) : 0, { refDist: s.refDist ?? 9, minPx: 72 });
    },
  };
}

/** Role colours of the Stage's marks: [tint, tintK, edge, label colour]. */
export const markLook = (P, role) => ({
  focus: [P.coral, 0.32, P.coral, P.coralInk],
  compare: [P.amber, 0.45, P.amber, P.ink],
  visited: ["#9C948A", 0.45, undefined, P.ink3],
  found: [P.found, 0.5, P.found, P.foundInk],
  changed: [P.changed, 0.6, P.amber, P.ink],
  discarded: [P.error, 0.35, P.error, P.error],
}[role]);
const PTR = (P) => ({ ptrA: P.teal, ptrB: P.indigo, focus: P.coral });

/** The array rig. r.set(t, fpos, {fade, refDist, ann, annOp, ptrOp, idxOp, nameOp, enter: [x, lift], tweak(v, d, slot), addr...}) */
export function rig(W, o = {}) {
  const P = W.P, row = arrayRow(W, { cx: (N - 1) / 2, z: RZ, name: "nums", max: 8 });
  const names = [...new Set(D.frames.flatMap((f) => f.ptrs.map((p) => p.name)))];
  const roleOf = Object.fromEntries(names.map((n) => [n, D.frames.flatMap((f) => f.ptrs).find((p) => p.name === n).role]));
  const ptrs = Object.fromEntries(names.map((n) => [n, pointer(W, n, PTR(P)[roleOf[n]], { flat: true, size: 48 })]));
  const ann = pill(W, "", { size: 44, weight: 650, color: P.ink2 });
  const api = {
    row, X: BX,
    set(t, fpos, s = {}) {
      const F = D.frames, L = F.length - 1, k = clamp(Math.floor(fpos + 1e-6), 0, L), u = k === L ? 0 : clamp(fpos - k), A = F[k], B = F[Math.min(k + 1, L)];
      const M = u < 0.5 ? A : B, fade = s.fade ?? 1, rd = s.refDist ?? 9;
      const vals = D.uniq.map((v) => {
        const ia = A.cells.indexOf(v), ib = B.cells.indexOf(v);
        let x, lift = 0, f = 1, sc = 1, dz = 0;
        if (ia >= 0 && ib >= 0) { x = lerp(ia, ib, u); lift = ia !== ib ? 0.62 * Math.sin(Math.PI * u) : 0; }
        else if (ia >= 0) { x = ia; f = 1 - u; lift = 0.9 * u; sc = 1 - 0.35 * u; dz = 0.6 * u; }           // removed: lifts out and fades
        else if (ib >= 0) {                                                                             // written: arcs in
          if (u <= 0.001) return undefined;
          const src = s.enter ?? [ib + 2.5, 1.6];
          x = lerp(src[0], ib, u); lift = lerp(src[1], 0, u) + 0.5 * Math.sin(Math.PI * u); dz = lerp(0.5, 0, u);
        } else return undefined;
        const slot = Math.round(x), sits = M.cells[slot] === v;
        const look = sits && M.marks[String(slot)] ? markLook(P, M.marks[String(slot)]) : null;
        let d = { v, x, lift, fade: f * (s.valFade ?? 1), scale: sc, dz, tint: look?.[0], tintK: look?.[1], edge: look?.[2], color: look?.[3] };
        if (s.tweak) d = s.tweak(v, d, slot, M) ?? d;
        return d;
      });
      row.set(t, {
        n: N, fade, refDist: rd, vals, idxOp: s.idxOp ?? 1, nameOp: s.nameOp ?? 1, idxHeadOp: s.idxHeadOp ?? 0,
        slotFade: s.slotFade, hot: s.hot, hotColor: s.hotColor,
        addrs: D.addrs, addrOp: s.addrOp ?? 0, addrOf: s.addrOf, addrHot: s.addrHot, addrLift: s.addrLift ?? -0.2,
      });
      // the Stage's pointer markers: slide when the trace moves them, fade when they come or go
      const at = names.map((n) => {
        const pa = A.ptrs.find((p) => p.name === n), pb = B.ptrs.find((p) => p.name === n);
        return { x: pa && pb ? lerp(pa.index, pb.index, u) : (pa ?? pb)?.index ?? 0, op: pa && pb ? 1 : pa ? 1 - u : pb ? u : 0 };
      });
      names.forEach((n, i) => {
        // two pointers on one slot stand side by side (by name order), so both letters can be read
        const side = at.reduce((k, q, j) => (j === i ? k : k + Math.sign(i - j) * 0.24 * Math.min(q.op, 1) * clamp(1.6 - 2 * Math.abs(q.x - at[i].x))), 0);
        ptrs[n].set({ x: BX(at[i].x + side), z: PZ, fade: fade * at[i].op * (s.ptrOp ?? 1), refDist: rd });
      });
      // the trace's annotation (one at a time), on a pill above its box
      const an = M.ann[0], same = (A.ann[0]?.text ?? "") === (B.ann[0]?.text ?? "");
      if (an) text(ann, an.text);
      pin(W, ann, s.annPos ? s.annPos(an?.index ?? 0) : [BX(an?.index ?? 0), 1.5, RZ], an && s.ann !== false ? fade * (s.annOp ?? 1) * (same ? 1 : Math.abs(u - 0.5) * 2) : 0, { refDist: rd, minPx: 44 });
      return M;
    },
  };
  return api;
}

// ---- HUD cards (sizes: labels >= 44 px, key values >= 72 px)
export const big = (s, c, px = 84) => `<span style="font-family:'JetBrains Mono',monospace;font-size:${px}px;font-weight:700;color:${c}">${s}</span>`;
export const mono = (s, c) => `<span style="font-family:'JetBrains Mono',monospace;${c ? `color:${c};` : ""}">${s}</span>`;
export function line1(P, html, o = {}) {
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:16px;padding:12px 30px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:${o.size ?? 48}px;font-weight:${o.weight ?? 600};color:${o.color ?? P.ink};text-align:center;${o.style ?? ""}">${html}</div>`;
}
export function counter(P, cap, val, o = {}) {
  return `<div style="text-align:center;background:${P.raised};border:3px solid ${o.edge ?? P.rule};border-radius:18px;padding:10px 30px;box-shadow:0 18px 50px rgba(0,0,0,.18)">
    <div style="font-size:44px;font-weight:600;color:${P.ink3}">${cap}</div>
    <div style="font-family:'JetBrains Mono',monospace;font-size:${o.size ?? 80}px;font-weight:700;line-height:1.1;color:${o.color ?? P.ink}">${val}</div></div>`;
}
/** The Stage's rule for a trace step, in its own words (anchors). "Name: code" anchors get a code line. */
export function ruleCard(P, at, o = {}) {
  const a = D.anchors[at], i = a.indexOf(": ");
  const body = i > 0 ? `${a.slice(0, i)}<div style="font-family:'JetBrains Mono',monospace;font-size:46px;color:${P.coralInk};margin-top:4px">${a.slice(i + 2)}</div>` : a;
  return line1(P, body, { size: 50, edge: P.coral, bw: 3, style: "max-width:1300px;white-space:normal", ...o });
}
/** "Pause · what happens next?" card over the rule card; options light up when answered. */
export function predictCard(P, q, opts, answered, right) {
  const o = (opts ?? []).map((x) => {
    const ok = x === right;
    return `<span style="display:inline-block;margin:0 10px;padding:4px 22px;border-radius:14px;background:${answered && ok ? P.found : P.sunken};opacity:${answered && !ok ? 0.35 : 1};color:${answered && ok ? "#fff" : P.ink};font-family:'JetBrains Mono',monospace;font-size:72px;font-weight:700">${x}</span>`;
  }).join("");
  return `<div style="background:${P.raised};border:3px solid ${answered ? P.found : P.coral};border-radius:18px;padding:14px 36px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
    <div style="font-size:44px;font-weight:650;color:${answered ? P.foundInk : P.coralInk}">${answered ? "Answer" : "Pause · what happens next?"}</div>
    <div style="font-size:52px;font-weight:650;color:${P.ink};margin-top:4px">${q}</div>${o ? `<div style="margin-top:10px">${o}</div>` : ""}</div>`;
}
/** The fast-forward counter: "▸▸ step N of M". */
export const stepLine = (P, n) => line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(n))} <span style="color:${P.ink3}">of</span> ${mono(String(D.frames.length - 1))}`, { size: 52 });

export { E, ramp, win, clamp, lerp, hud, text, tag, pin, pill };
