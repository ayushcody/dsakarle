// hudbits.js: docked HUD pieces for the Dynamic Arrays film (film-only).
//   toolCard(W, theme)   the prerequisite card "Array: fixed size, side by side": shown centre, then it drops into
//                        Tara's satchel (a compact pill, bottom left) and stays there. draw(t, t0, opts)
//   counters(W)          the right-column counter card. draw(rows, op, opts) rows: [[label, value, color], ...]
//   docked(W)            a one- or two-line card. draw(html, x, y, op, opts)
import { E, ramp, lerp, clamp, tag, hud, text } from "./lib.js";

export function toolCard(W, theme) {
  const P = W.P;
  const big = tag(W, `<div style="text-align:center;background:${P.raised};border:3px solid ${P.coral};border-radius:20px;padding:18px 40px;box-shadow:0 18px 50px rgba(0,0,0,.2)">
    <div style="font-size:30px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:${P.ink3}">the tool you need</div>
    <div style="font-size:72px;font-weight:700;color:${P.ink};margin-top:2px">Array</div>
    <div style="font-size:48px;font-weight:550;color:${P.ink2}">fixed size, side by side</div></div>`, { size: 40 });
  const small = tag(W, `<div style="display:flex;align-items:center;gap:14px;background:${P.raised};border:2px solid ${P.coral};border-radius:14px;padding:8px 20px;box-shadow:0 10px 30px rgba(0,0,0,.18)">
    <span style="display:inline-block;width:30px;height:26px;border-radius:6px 6px 10px 10px;background:${P.teal}"></span>
    <span style="font-size:44px;font-weight:650;color:${P.ink}">Array</span></div>`, { size: 40 });
  return (t, t0, o = {}) => {
    const k = ramp(t, t0, 0.5, E.outBack), drop = ramp(t, t0 + (o.hold ?? 2.6), 0.7, E.inOut);
    hud(big, lerp(960, 160, drop), lerp(470, 980, drop), clamp(k) * (1 - ramp(t, t0 + (o.hold ?? 2.6) + 0.5, 0.2)), { ax: -50, ay: -50, scale: lerp(0.9, 1, k) * lerp(1, 0.3, drop) });
    hud(small, 60, 1000, (o.always ? 1 : ramp(t, t0 + (o.hold ?? 2.6) + 0.55, 0.25)) * (o.op ?? 1), { ax: 0, ay: -100, scale: 1 + 0.12 * Math.sin(Math.PI * clamp((t - t0 - (o.hold ?? 2.6) - 0.55) / 0.4)) });
  };
}

export function counters(W) {
  const P = W.P, el = tag(W, "", { size: 40 });
  return (rows, op, o = {}) => {
    text(el, `<div style="background:${P.raised};border:2px solid ${o.edge ?? P.rule};border-radius:18px;padding:12px 30px 16px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:left;min-width:${o.minW ?? 280}px">${rows.map(([l, v, col], i) =>
      `<div style="font-size:30px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3};margin-top:${i ? 8 : 0}px">${l}</div><div style="font-family:'JetBrains Mono',monospace;font-size:${o.vsize ?? 76}px;font-weight:700;color:${col ?? P.ink};line-height:1.05">${v}</div>`).join("")}</div>`);
    hud(el, o.x ?? 1830, o.y ?? 170, op, { ax: -100, ay: 0, scale: o.scale ?? 1 });
  };
}

export function docked(W) {
  const el = tag(W, "", { size: 40 });
  return (html, x, y, op, o = {}) => { text(el, html); hud(el, x, y, op, { ax: o.ax ?? -50, ay: o.ay ?? 0, scale: o.scale ?? 1 }); };
}

/** A standard docked card body. */
export const cardHtml = (P, inner, o = {}) => `<div style="text-align:${o.align ?? "center"};background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:18px;padding:${o.pad ?? "14px 36px"};box-shadow:0 18px 50px rgba(0,0,0,.18)">${inner}</div>`;
