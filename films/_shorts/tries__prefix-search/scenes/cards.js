// cards.js: the short's HUD in the approved "cinematic short v1" layout (films/_handoff/DECISIONS.md):
// rule card top centre (the Stage's own anchor words), one counter top right, step counter or result bottom centre,
// predict card in the rule card's place, end card over the world. Plus the cast with ground pills and fposAt().
import { walker, pill, pin, tag, hud, text, clamp, lerp, E, ramp, win } from "./lib.js";

export const mono = (s, c) => `<span style="font-family:'JetBrains Mono',monospace;${c ? `color:${c};` : ""}">${s}</span>`;
/** A plain docked HUD line on a card. */
export function line1(P, html, o = {}) {
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:16px;padding:12px 30px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:${o.size ?? 48}px;font-weight:${o.weight ?? 600};color:${o.color ?? P.ink};text-align:center">${html}</div>`;
}
/** Caption over a big mono value. */
export function counter(P, cap, val, o = {}) {
  return `<div style="text-align:center;background:${P.raised};border:3px solid ${o.edge ?? P.rule};border-radius:18px;padding:12px 34px;box-shadow:0 18px 50px rgba(0,0,0,.18)">
    <div style="font-size:44px;font-weight:650;letter-spacing:0.04em;text-transform:uppercase;color:${P.ink3}">${cap}</div>
    <div style="font-family:'JetBrains Mono',monospace;font-size:${o.size ?? 80}px;font-weight:700;line-height:1.1;color:${o.color ?? P.ink}">${val}</div>${o.extra ?? ""}</div>`;
}
/** The rule card: a Stage anchor ("Name: code" or a plain sentence), split on the first ": ". */
export function ruleCard(P, anchor, o = {}) {
  const i = anchor.indexOf(": ");
  const name = i > 0 ? anchor.slice(0, i) : anchor, rest = i > 0 ? anchor.slice(i + 2) : "";
  const col = o.color ?? P.coral;
  return `<div style="background:${P.raised};border:3px solid ${col};border-radius:18px;padding:12px 34px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:center;max-width:${o.maxW ?? 1640}px;white-space:normal">
    <div style="font-size:${o.size ?? 50}px;font-weight:650;color:${P.ink}">${name}</div>${rest ? `<div style="font-family:'JetBrains Mono',monospace;font-size:${o.code ?? 42}px;color:${o.ink ?? P.coralInk};margin-top:4px">${rest}</div>` : ""}</div>`;
}
/** The predict card: "Pause · what happens next?" with the trace's question, then the answer in found-green. */
export function predictCard(P, q, a, answered, maxW = 1150) {
  return `<div style="background:${P.raised};border:3px solid ${answered ? P.found : P.coral};border-radius:18px;padding:16px 40px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center;white-space:normal;max-width:${maxW}px">
    <div style="font-size:34px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${answered ? P.foundInk : P.coralInk}">${answered ? "✓ Answer" : "Pause · what happens next?"}</div>
    <div style="font-size:52px;font-weight:650;color:${P.ink};margin-top:6px">${answered ? a : q}</div></div>`;
}
/** "▸▸ step N of M" (fast-forward). */
export const stepPill = (P, n, m) => line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(n))} <span style="color:${P.ink3}">of</span> ${mono(String(m))}`, { size: 48 });
/** The end card. */
export function endCard(W, label) {
  const P = W.P, panel = "rgba(250,250,249,0.9)";
  const end = tag(W, `<div style="text-align:center;background:${panel};padding:34px 64px;border-radius:28px;box-shadow:0 24px 70px rgba(0,0,0,.18)">
    <div style="font-size:104px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
    <div style="font-size:52px;color:${P.ink};margin-top:10px">Step through it yourself</div>
    <div style="display:inline-block;margin-top:26px;padding:14px 34px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">Stage · <span style="font-family:'JetBrains Mono',monospace">${label}</span></div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40, style: `background:${panel};padding:6px 18px;border-radius:12px` });
  return (t) => {
    const ek = ramp(t, 0.4, 0.7, E.out);
    hud(end, 960, 520, ek, { ax: -50, ay: -50, scale: lerp(0.94, 1, ek) });
    hud(mark, 1824, 1010, ek, { ax: -100, ay: -100 });
  };
}
/** A cast member with a name pill on the ground in front of them (never above the head). */
export function member(W, who, role, o = {}) {
  const P = W.P, col = who === "Tara" ? P.teal : P.indigo;
  const w = walker(W, col, { scarf: who === "Tara" ? P.amber : P.coral, lantern: false });
  const name = pill(W, role ? `${who} <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${role}</span>` : who, { size: o.size ?? 44, weight: 700, color: col, style: `border:3px solid ${col}` });
  return {
    set(s = {}) {
      const sc = s.scale ?? 1.55, fade = s.fade ?? 1;
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 0, fade, face: s.face ?? 1, scale: sc, hop: s.hop ?? 0, refDist: 12 });
      pin(W, name, [s.x ?? 0, 0.06, (s.z ?? 0) + (s.pz ?? 1.1)], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 12, scale: s.nameScale ?? 1 });
    },
  };
}
/** A speaking hop: a small bounce for 0.6 s from t0. */
export const speakHop = (t, t0, h = 0.3) => (t > t0 && t < t0 + 0.6 ? Math.sin(Math.PI * (t - t0) / 0.6) * h : 0);
/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps one frame on. */
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}
/** Fast-forward keys: frames a..b spread evenly from t0, `step` s apart. */
export const ffKeys = (t0, a, b, step = 0.6) => Array.from({ length: b - a + 1 }, (_, i) => [t0 + i * step, a + i]);
export { E, ramp, win, clamp, lerp };
