// ins.js: the Insert short's shared set-up and its train rig.
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next frame, so every hop and every link written on screen is a real step of the tracer.
//   Tara = head (teal, stays by the first node), Arjun = curr (indigo) who stands on his node. The new node waits on a
//   siding in front of the main line, between 20 and 30; links are drawn from the trace's own link list each frame:
//   a new link draws on, a re-pointed link lifts off its old node and swings onto the new one.
import { studio, eyebrow, walker, pill, pin, clamp, lerp, E, ramp, win } from "./lib.js";
import { cinematic } from "./cine.js";
import { node, arrow, nullStop, track, NY, NH } from "./fair.js";
import D from "./data.js";

// main line: 10 20 _ 30 40 (a wide gap after 20 so the siding's links read); the new node on the siding at (SX, SZ)
export const POS = { n0: -5.0, n1: -2.25, n2: 2.45, n3: 5.2 };
export const NX = 7.65, SX = 0.1, SZ = 2.6;
export const TOPY = NY + NH + 0.02, NULY = NY + NH / 2 + 0.42;
export const MAIN = ["n0", "n1", "n2", "n3"];
export const NEW = "n4";
export const TARA = { x: POS.n0 - 2.1, z: 1.0 };
export const ROOF = (P) => ({ n0: P.coral, n1: P.amber, n2: P.teal, n3: P.indigo, n4: P.coral });
export const ROUTE = ["n0", "n1", "n4", "n2", "n3"];          // the done frame's order (D.result), head to tail

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: o.fov ?? 32 }), { fogNear: 40, fogFar: 170 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  W.floor.material.color.set("#9DB184"); // the village green
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Insert into a linked list");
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
      pin(W, name, [s.x ?? 0, 0.06, (s.z ?? 0) + 1.3], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 12, scale: s.nameScale ?? 1 });
    },
  };
}

const hasMark = (f, id, role) => (f.marks || []).some((m) => m.id === id && m.role === role);
const has = (f, id) => f.nodes.some(([n]) => n === id);

/** The train rig. r.set(t, fpos, {car, fade, wave, taraAt, arjunAt, nameOp, newAt}) */
export function rig(W, o = {}) {
  const P = W.P;
  const ids = [...MAIN, NEW];
  const nodes = Object.fromEntries(ids.map((id) => [id, node(W, { roof: ROOF(P)[id] })]));
  const links = Object.fromEntries(ids.map((id) => [id, arrow(W)]));
  const nul = nullStop(W);
  const trk = track(W, { n: 70 }), sid = track(W, { n: 22 });
  const tara = member(W, "Tara", "head"), arjun = member(W, "Arjun", "curr");
  const free = pill(W, "", { size: 44, color: P.ink2 });
  const spot = (id) => (id === "null" ? [NX, NULY] : [POS[id] ?? SX, TOPY]);
  const hopTo = (a, b, k, h = 0.9) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(Math.PI * clamp(k)) * h];
  const inOf = (id) => (id === null || id === undefined ? nul.in() : nodes[id].in());

  return {
    nodes, nul,
    set(t, fpos, s = {}) {
      const F = D.frames, LAST = F.length - 1, fp0 = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp0 + 1e-6), LAST), u = clamp(fp0 - k), A = F[k], B = F[Math.min(k + 1, LAST)];
      const AB = u < 0.5 ? A : B;
      const car = s.car ?? 0, fade = s.fade ?? 1, wave = s.wave ?? -1;
      trk.set({ x0: POS.n0 - 5.5, x1: NX + 2.5, z: 0, fade: car * fade });
      // the siding: there in the world (s01), and again from the moment the new node is made
      const newIn = has(A, NEW) ? 1 : has(B, NEW) ? u : 0;
      sid.set({ x0: SX - 3.2, x1: SX + 2.6, z: SZ, fade: fade * Math.max(car, clamp(newIn * 2)) * (s.sidingOp ?? 1) });
      nul.set({ x: NX, car, fade, color: P.ink2 });
      // nodes: the main line always; the new node when the trace has it (lowered in on "create"), or s.newAt in the world
      MAIN.forEach((id) => {
        const focus = hasMark(AB, id, "focus"), seen = hasMark(AB, id, "visited") && !focus, won = wave >= ROUTE.indexOf(id);
        nodes[id].set({ x: POS[id], car, fade, value: D.values[id], roof: ROOF(P)[id],
          tint: won ? P.found : focus ? P.coral : seen ? "#CFCAC4" : P.raised, tintK: won ? 0.4 : focus ? 0.25 : seen ? 0.45 : 0,
          edge: won ? P.found : focus ? P.coral : undefined, color: seen && !won ? P.ink2 : P.ink });
      });
      const nw = s.newAt;
      const wonN = wave >= ROUTE.indexOf(NEW) || hasMark(AB, NEW, "found");
      nodes[NEW].set({ x: nw?.x ?? SX, z: nw?.z ?? SZ, y: nw ? 0 : lerp(3.2, 0, E.outBack(clamp(newIn))), car: nw ? 1 : car, fade: fade * (nw ? nw.fade ?? 1 : clamp(newIn * 1.5)),
        value: D.values[NEW], roof: ROOF(P)[NEW], tint: wonN ? P.found : P.changed, tintK: wonN ? 0.45 : 0.6, edge: wonN ? P.found : P.amber });
      // links, straight from the trace: kept, drawn on (new), or swung from the old target onto the new one
      ids.forEach((id) => {
        const inA = id in A.links, inB = id in B.links, ta = A.links[id], tb = B.links[id];
        const hotRole = AB.lrole && AB.lrole[id] === "changed";
        const order = ROUTE.indexOf(id), green = wave >= order + 0.5;
        const col = (moving) => (moving || hotRole ? P.coral : green ? P.found : P.ink2);
        const base = { a: nodes[id].out(), bend: 0.25 };
        if (inA && inB && ta !== tb) {
          const sw = E.inOut(u);
          const b = inOf(ta).map((v, j) => lerp(v, inOf(tb)[j], sw));
          links[id].set({ ...base, b, bend: 0.25 + Math.sin(Math.PI * sw) * 1.2, k: 1, fade, color: col(u > 0 && u < 1) });
        } else if (inA || inB) {
          const kk = inA && inB ? 1 : inB ? u : 1 - u;
          links[id].set({ ...base, b: inOf(inB ? tb : ta), k: kk, fade: fade * (kk > 0 ? 1 : 0), color: col(!(inA && inB) && u > 0 && u < 1) });
        } else links[id].set({ ...base, b: inOf(null), k: 0, fade: 0 });
      });
      // the trace's annotation on the new node ("not linked in yet"), on the ground in front of it
      const ann = (AB.annotations || []).find((a) => a.target === "node:" + NEW);
      if (ann) free.textContent = ann.text;
      pin(W, free, [SX, 0.06, SZ + 1.25], fade * (ann ? 1 : 0) * (s.annOp ?? 1), { refDist: 12, minPx: 44 });
      // the cast: Tara holds the head; Arjun is curr and hops when the trace moves curr (done drops curr: he stays put)
      const cast = s.cast ?? 1;
      tara.set({ ...TARA, face: 1, nameOp: (s.nameOp ?? 1) * (s.taraName ?? 1), ...(s.taraAt || {}), fade: fade * cast });
      const ca = A.ptr.curr ?? "n1", cb = B.ptr.curr ?? ca;
      const cv = hopTo(spot(ca), spot(cb), ca === cb ? 0 : u);
      if (s.arjunAt) arjun.set({ ...s.arjunAt, fade: fade * cast });
      else arjun.set({ x: cv[0] + 0.15, y: cv[1] + (s.arjunHop ?? 0), z: 0, fade: fade * cast, nameOp: (s.nameOp ?? 1) * (B.ptr.curr ? 1 : 1 - u) * (A.ptr.curr ? 1 : 0) });
    },
  };
}
export { E, ramp, win, clamp, lerp };
