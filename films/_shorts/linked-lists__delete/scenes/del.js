// del.js: the Delete short's shared set-up and its train rig.
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next frame, so every step and every link written on screen is a real step of the tracer.
//   Tara = prev (teal, ptrA), Arjun = curr (indigo, ptrB); both stand on the node they point at and hop together when
//   the trace moves them. The dummy "D" waits in front of the head. Links come straight from the trace each frame:
//   kept, drawn on, retracted, or swung from the old target to the new one; a link that skips a node arches over it.
//   A node the trace floats out of the line ("floating", discarded) slides back off the line; one it drops fades away.
import { studio, eyebrow, walker, pill, pin, clamp, lerp, E, ramp, win } from "./lib.js";
import { cinematic } from "./cine.js";
import { node, arrow, nullStop, track, NY, NH } from "./fair.js";
import D from "./data.js";

export const SP = 2.6;
export const ORDER = ["dummy", "n0", "n1", "n2", "n3"];   // frame 0's line, front to back
export const X = (id) => (ORDER.indexOf(id) - 2) * SP - 0.4;
export const NX = X("n3") + 2.45;
export const OUTZ = -2.2;                                    // where a floated-out node slides to (behind the line)
export const TOPY = NY + NH + 0.02, NULY = NY + NH / 2 + 0.42;
export const ROOF = (P) => ({ dummy: "#A8A29E", n0: P.coral, n1: P.amber, n2: P.teal, n3: P.indigo });
export const TARGET = D.preset.value.target;                 // the value to delete (30)
export const ROUTE = ["n0", "n1", "n3"];                     // the done frame's line (D.result), head to tail

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: o.fov ?? 32 }), { fogNear: 40, fogFar: 170 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  W.floor.material.color.set("#9DB184"); // the village green
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Delete from a linked list");
  const c = (k, d = 1e9) => cue[k] ?? d;
  return { W, P, cue, DUR, brow, c };
}

export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}

/** A rule in the Stage's own words, split into a name and a second line ("Name: code" or "Name (detail)"). */
export function ruleParts(at) {
  const s = D.anchors[at];
  if (s.includes("; ")) return s.split("; ");
  if (s.includes(": ")) return s.split(": ");
  const m = s.match(/^(.*?) \((.*)\)$/);
  return m ? [m[1], m[2]] : [s, ""];
}

/** A cast member with a name pill (who · role) on the ground in front of them, never above the head. */
export function member(W, who, role, o = {}) {
  const P = W.P, col = who === "Tara" ? P.teal : P.indigo;
  const w = walker(W, col, { scarf: who === "Tara" ? P.amber : P.coral, lantern: false });
  const name = pill(W, `${who} <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${role}</span>`, { size: o.size ?? 44, weight: 700, color: col, style: `border:3px solid ${col}` });
  return {
    set(s = {}) {
      const sc = s.scale ?? 1.55, fade = s.fade ?? 1;
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 0, fade, face: s.face ?? 1, scale: sc, refDist: 12 });
      pin(W, name, [s.x ?? 0, 0.06, (s.pz ?? s.z ?? 0) + 1.3], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 12, scale: s.nameScale ?? 1 });
    },
  };
}

const hasMark = (f, id, role) => (f.marks || []).some((m) => m.id === id && m.role === role);
const has = (f, id) => f.nodes.some(([n]) => n === id);

/** The train rig. r.set(t, fpos, {car, fade, wave, taraAt, arjunAt, nameOp, dummyOp, cmpOp}) */
export function rig(W, o = {}) {
  const P = W.P;
  const nodes = Object.fromEntries(ORDER.map((id) => [id, node(W, { roof: ROOF(P)[id] })]));
  const links = Object.fromEntries(ORDER.map((id) => [id, arrow(W)]));
  const nul = nullStop(W);
  const trk = track(W, { n: 70 });
  const tara = member(W, "Tara", "prev"), arjun = member(W, "Arjun", "curr");
  const ann = pill(W, "", { size: 44, color: P.ink2 });
  const cmp = pill(W, "", { font: "mono", size: 56, weight: 700, color: "#fff" });
  const inOf = (id) => (id === null || id === undefined ? nul.in() : nodes[id].in());
  const gapOf = (a, b) => (b === null || b === undefined ? 1 : ORDER.indexOf(b) - ORDER.indexOf(a));
  const st = {};

  return {
    nodes, nul,
    /** where node id stands at frame position (k, u): on the line, or slid back off it once the trace floats it out */
    out: (id) => st[id] ?? 0,
    set(t, fpos, s = {}) {
      const F = D.frames, LAST = F.length - 1, fp0 = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp0 + 1e-6), LAST), u = clamp(fp0 - k), A = F[k], B = F[Math.min(k + 1, LAST)];
      const AB = u < 0.5 ? A : B;
      const car = s.car ?? 0, fade = s.fade ?? 1, wave = s.wave ?? -1;
      trk.set({ x0: X("dummy") - 4.5, x1: NX + 2.5, z: 0, fade: car * fade });
      nul.set({ x: NX, car, fade, color: P.ink2 });
      const flo = (f, id) => (f.floating || []).includes(id);
      ORDER.forEach((id) => {
        const inA = has(A, id), inB = has(B, id);
        const present = inA && inB ? 1 : inA ? 1 - u : inB ? u : 0;
        const off = flo(A, id) || !inA ? 1 : flo(B, id) || !inB ? E.inOut(u) : 0;  // 0 on the line, 1 slid out
        st[id] = off;
        const dum = id === "dummy";
        const focus = hasMark(AB, id, "compare"), found = hasMark(AB, id, "found"), gone = hasMark(AB, id, "discarded");
        const seen = hasMark(AB, id, "visited") && !focus;
        const won = wave >= ROUTE.indexOf(id) && ROUTE.includes(id);
        nodes[id].set({ x: X(id), z: OUTZ * off, y: -0.0, car, fade: fade * present * (dum ? s.dummyOp ?? 1 : 1) * (gone ? (dum ? 0.45 : 0.75) : 1),
          value: D.values[id], roof: ROOF(P)[id],
          tint: won ? P.found : found ? P.found : focus ? P.coral : gone ? "#B9B3AD" : seen ? "#CFCAC4" : P.raised,
          tintK: won ? 0.4 : found ? 0.35 : focus ? 0.25 : gone ? 0.6 : seen ? 0.45 : 0,
          edge: won || found ? P.found : focus ? P.coral : gone ? P.error : undefined, color: (seen || gone) && !won ? P.ink2 : P.ink });
      });
      // links, straight from the trace
      ORDER.forEach((id) => {
        const inA = id in A.links, inB = id in B.links, ta = A.links[id], tb = B.links[id];
        const hotRole = AB.lrole && AB.lrole[id] === "changed";
        const green = ROUTE.includes(id) && wave >= ROUTE.indexOf(id) + 0.5;
        const col = (moving) => (moving || (hotRole && wave < 0) ? P.coral : green ? P.found : P.ink2);
        const arch = (g) => (g >= 2 ? 2.6 : 0.22);
        const base = { a: nodes[id].out() };
        const pres = (has(A, id) ? 1 - (has(B, id) ? 0 : u) : has(B, id) ? u : 0);
        if (inA && inB && ta !== tb) {
          const sw = E.inOut(u);
          const b = inOf(ta).map((v, j) => lerp(v, inOf(tb)[j], sw));
          links[id].set({ ...base, b, bend: lerp(arch(gapOf(id, ta)), arch(gapOf(id, tb)), sw) + Math.sin(Math.PI * sw) * 0.8, k: 1, fade: fade * pres, color: col(u > 0 && u < 1) });
        } else if (inA || inB) {
          const kk = inA && inB ? 1 : inB ? u : 1 - u;
          const tgt = inB ? tb : ta;
          links[id].set({ ...base, b: inOf(tgt), bend: arch(gapOf(id, tgt)), k: kk, fade: fade * (kk > 0 ? 1 : 0) * pres * (id === "dummy" ? s.dummyOp ?? 1 : 1), color: col(!(inA && inB) && u > 0 && u < 1) });
        } else links[id].set({ ...base, b: inOf(null), k: 0, fade: 0 });
      });
      // the trace's annotation on the dummy, on the ground in front of it (below Tara's pill)
      const an = (AB.annotations || [])[0];
      if (an) ann.textContent = an.text;
      pin(W, ann, [X("dummy"), 2.35, 0], fade * (an ? 1 : 0) * (s.annOp ?? 1), { refDist: 12, minPx: 44 });
      // the cast: both on node tops; a node slid out of the line carries whoever stands on it
      const spot = (id) => (id === "null" || !id ? [NX, NULY, 0] : [X(id), TOPY, OUTZ * (st[id] ?? 0)]);
      const hop = (pa, pb, kk, h = 0.9) => [lerp(pa[0], pb[0], kk), lerp(pa[1], pb[1], kk) + Math.sin(Math.PI * clamp(kk)) * h, lerp(pa[2], pb[2], kk)];
      const cast = s.cast ?? 1;
      const pv = A.ptr.prev ?? "n1", pvB = B.ptr.prev ?? pv, cv = A.ptr.curr ?? "n2", cvB = B.ptr.curr ?? cv;
      const tp = hop(spot(pv), spot(pvB), pv === pvB ? 0 : u), ap = hop(spot(cv), spot(cvB), cv === cvB ? 0 : u);
      const ptrOp = (name) => (B.ptr[name] ? 1 : 1 - u) * (A.ptr[name] ? 1 : 0);
      if (s.taraAt) tara.set({ ...s.taraAt, fade: fade * cast });
      else tara.set({ x: tp[0] - 0.15, y: tp[1], z: tp[2], fade: fade * cast, nameOp: (s.nameOp ?? 1) * ptrOp("prev") });
      if (s.arjunAt) arjun.set({ ...s.arjunAt, fade: fade * cast });
      else arjun.set({ x: ap[0] + 0.15, y: ap[1] + (s.arjunHop ?? 0), z: ap[2], fade: fade * cast, nameOp: (s.nameOp ?? 1) * ptrOp("curr") });
      // the search test beside curr on a search frame: "10 ≠ 30", or "30 = 30" when it is found
      const sf = AB.at === "search" ? AB : null;
      if (sf) {
        const v = sf.vars.curr, eq = v === TARGET;
        cmp.innerHTML = `${v} ${eq ? "=" : "≠"} ${TARGET}`;
        cmp.style.background = eq ? P.found : P.coral; cmp.style.border = `3px solid ${eq ? P.found : P.coral}`;
      }
      const cx = sf ? X(sf.ptr.curr) : 0;
      pin(W, cmp, [cx + 1.25, TOPY + 0.55, 0.3], fade * (sf ? 1 : 0) * (s.cmpOp ?? 1) * (u > 0.15 && u < 0.85 ? 0 : 1), { refDist: 12, minPx: 48, ax: 0 });
    },
  };
}
export { E, ramp, win, clamp, lerp };
