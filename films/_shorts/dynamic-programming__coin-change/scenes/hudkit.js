// hudkit.js (DP table shorts): the docked HUD cards every scene of this short shares, in the series' short style
// (rule card top centre in the Stage's words, one counter top right, step counter / formula / result bottom centre,
// predict card in the rule card's place, end card). Text sizes: labels >= 44 px, values >= 72 px.
import { tag, hud, E, ramp, lerp, clamp } from "./lib.js";
import { mono, cap, box } from "./fort.js";

/** The trace frame on screen at t from [[time, frame], ...] (the last key at or before t), and the time since it began. */
export function fAt(t, keys) {
  let f = keys[0][1], k0 = -1e9;
  for (const [k, v] of keys) if (t >= k) { f = v; k0 = k; }
  return { f, since: t - k0 };
}
/** A Stage anchor as a card: "Name: code" -> name over a mono code line; a bare formula -> just the code line. */
export function anchorHtml(P, a, o = {}) {
  const i = a.indexOf(": ");
  const isCode = /^dp\[/.test(a);
  const name = i > 0 ? a.slice(0, i) : isCode ? "" : a, code = i > 0 ? a.slice(i + 2) : isCode ? a : "";
  return `${name ? `<div style="font-size:${o.nameSize ?? 50}px;font-weight:650;color:${P.ink}">${name}</div>` : ""}${code ? `<div style="font-family:'JetBrains Mono',monospace;font-size:${o.codeSize ?? 46}px;font-weight:600;color:${P.coralInk};margin-top:${name ? 4 : 0}px">${code}</div>` : ""}`;
}
export const ruleCard = (P, a) => box(P, anchorHtml(P, a), { edge: P.coral, bw: 3, pad: "12px 36px" });
/** A numbered rule chip for the "picture + rules" scene. */
export const chip = (P, n, a, w = 560) => `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:10px 22px;box-shadow:0 14px 40px rgba(0,0,0,.16);width:${w}px;text-align:center;white-space:normal">
  <div style="display:flex;align-items:center;gap:18px;justify-content:center"><span style="font-family:'JetBrains Mono',monospace;font-size:48px;font-weight:700;color:${P.coralInk}">${n}</span><div>${anchorHtml(P, a, { nameSize: 44, codeSize: 40 })}</div></div></div>`;
export const counterCard = (P, label, val, o = {}) => box(P, `${cap(label, P.ink3, 32)}<div style="line-height:1.1">${mono(val, o.color ?? P.ink, o.size ?? 80)}${o.of ? mono(` / ${o.of}`, P.ink3, 52) : ""}</div>`, { edge: o.edge ?? P.rule, bw: 3, pad: "10px 32px" });
export const line1 = (P, html, o = {}) => box(P, `<div style="font-size:${o.size ?? 52}px;font-weight:650;color:${o.color ?? P.ink}">${html}</div>`, { edge: o.edge ?? P.rule, bw: o.bw ?? 3, pad: o.pad ?? "12px 34px" });
export const ffCard = (P, i, n) => line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(i), P.ink, 56)} <span style="color:${P.ink3}">of</span> ${mono(String(n), P.ink, 56)}`, { size: 48 });
/** The predict card: "Pause · what happens next?" + the question, then the answer in found-green. */
export function predictCard(P, question, answer, ansOn, o = {}) {
  const head = ansOn ? "Answer" : "Pause · what happens next?";
  return box(P, `${cap(head, ansOn ? P.foundInk : P.coralInk, 32)}<div style="font-size:${o.size ?? 54}px;font-weight:650;color:${P.ink};margin-top:6px">${ansOn ? answer : question}</div>`, { edge: ansOn ? P.found : P.coral, bw: 3, pad: "14px 40px" });
}
export const costCard = (P, time, space) => line1(P, `${mono(time, P.coralInk, 56)} time <span style="color:${P.ink3}">·</span> ${mono(space, P.coralInk, 56)} space`, { size: 50 });
/** The end card over the world: "Your turn. / Step through it yourself / Stage · <track label>". */
export function endCard(W, label) {
  const P = W.P, bg = "rgba(250,250,249,0.9)";
  const end = tag(W, `<div style="text-align:center;background:${bg};padding:34px 64px;border-radius:28px;box-shadow:0 24px 70px rgba(0,0,0,.18)">
    <div style="font-size:104px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
    <div style="font-size:52px;color:${P.ink};margin-top:10px">Step through it yourself</div>
    <div style="display:inline-block;margin-top:26px;padding:14px 34px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">Stage · ${label}</div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40, style: `background:${bg};padding:6px 18px;border-radius:12px` });
  return (t) => { const ek = ramp(t, 0.4, 0.7, E.out); hud(end, 960, 520, ek, { ax: -50, ay: -50, scale: lerp(0.94, 1, ek) }); hud(mark, 1824, 1010, ek, { ax: -100, ay: -100 }); };
}
export { clamp };
