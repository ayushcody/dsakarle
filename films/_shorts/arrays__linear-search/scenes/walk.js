// walk.js (Linear search short): Tara plays i. She stands on top of the box the trace's pointer i is on, and hops
// to the next box exactly when the trace moves i (fractional frame position, like the rig).
import { clamp, lerp } from "./lib.js";
import { TOP, RZ } from "./arr.js";
import D from "./data.js";

const iAt = (f) => f.ptrs.find((p) => p.name === "i")?.index ?? 0;
/** Tara's spot at fpos: {x, y, z}; a hop of h between boxes. */
export function taraAt(fpos, h = 0.7) {
  const F = D.frames, L = F.length - 1, k = clamp(Math.floor(fpos + 1e-6), 0, L), u = k === L ? 0 : clamp(fpos - k);
  const a = iAt(F[k]), b = iAt(F[Math.min(k + 1, L)]), m = a === b ? 0 : u;
  return { x: lerp(a, b, m), y: TOP + Math.sin(Math.PI * m) * h, z: RZ };
}
export const iOf = iAt;

/** The top-right card: the target, and the trace's gauge (slots checked) under it. */
export function targetCard(P, f, o = {}) {
  const g = f.gauge;
  return `<div style="text-align:center;background:${P.raised};border:3px solid ${o.edge ?? P.coral};border-radius:18px;padding:10px 30px;box-shadow:0 18px 50px rgba(0,0,0,.18)">
    <div style="font-size:44px;font-weight:600;color:${P.ink3}">target</div>
    <div style="font-family:'JetBrains Mono',monospace;font-size:80px;font-weight:700;line-height:1.1;color:${P.coralInk}">${f.vars.target}</div>
    <div style="font-size:44px;font-weight:600;color:${P.ink2};margin-top:6px;border-top:2px solid ${P.rule};padding-top:6px">${g.label.toLowerCase()} <span style="font-family:'JetBrains Mono',monospace;font-weight:700;color:${o.gColor ?? P.ink}">${g.value} / ${g.max}</span></div></div>`;
}
