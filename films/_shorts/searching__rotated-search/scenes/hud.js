// hud.js: the shorts' HUD pieces in the pilot's look (rule card in the Stage's words, counter, predict card, the step's
// code line). Every value comes from data.js (the trace).
import D from "./data.js";

// ---------------------------------------------------------------- HUD (the pilot's)
export const mono = (s, c) => `<span style="font-family:'JetBrains Mono',monospace;${c ? `color:${c};` : ""}">${s}</span>`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export function line1(P, html, o = {}) {
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:16px;padding:12px 30px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:${o.size ?? 48}px;font-weight:${o.weight ?? 600};color:${o.color ?? P.ink};text-align:center;${o.wrap ? `white-space:normal;text-wrap:balance;max-width:${o.wrap}px;` : ""}">${html}</div>`;
}
/** The rule card: the Stage's own words for a trace step (anchors); a code part ("lo = mid + 1") on its own mono line. */
export function ruleCard(P, at, o = {}) {
  const a = D.anchors[at], i = a.indexOf(": ");
  let head = a, code = "";
  if (i > 0) {
    const name = a.slice(0, i), rest = a.slice(i + 2), m = rest.match(/^(.*?)\s*\(([^()]*=[^()]*)\)$/);
    if (m) { head = `${name}: ${m[1]}`; code = m[2]; } else if (/^[\w[\]]+\s*=/.test(rest)) { head = name; code = rest; }
  }
  return line1(P, `${esc(head)}${code ? `<div style="font-family:'JetBrains Mono',monospace;font-size:44px;color:${P.coralInk};margin-top:4px">${esc(code)}</div>` : ""}`,
    { size: 50, edge: P.coral, bw: 3, wrap: 960, ...o });
}
/** The top-right counter: rows of [label, value, colour]. */
export function counter(P, rows, o = {}) {
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:18px;padding:10px 30px 14px;box-shadow:0 18px 50px rgba(0,0,0,.18);line-height:1.08">
    ${rows.map(([l, v, col]) => `<div style="display:flex;align-items:baseline;justify-content:space-between;gap:28px;color:${col ?? P.ink}"><span style="font-size:40px;font-weight:650">${l}</span><span style="font-family:'JetBrains Mono',monospace;font-weight:700;font-size:76px">${v}</span></div>`).join("")}</div>`;
}
/** The predict card: the trace's own question and options, then its answer. */
export function predictCard(P, p, ans) {
  const opt = (s) => { const good = s === p.answer; return `<span style="display:inline-block;margin:0 12px;padding:6px 24px;border-radius:14px;border:3px solid ${ans ? (good ? P.found : P.rule) : P.rule};color:${ans ? (good ? P.foundInk : P.ink3) : P.ink};background:${ans && good ? "rgba(22,163,74,.10)" : P.raised};${ans && !good ? "opacity:.55;" : ""}">${ans && good ? "✓ " : ""}${esc(s)}</span>`; };
  return `<div style="max-width:1240px;white-space:normal;background:${P.raised};border:3px solid ${ans ? P.found : P.coral};border-radius:18px;padding:14px 36px 18px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
    <div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans ? P.foundInk : P.coralInk}">${ans ? "Answer" : "Pause · what happens next?"}</div>
    <div style="font-size:48px;font-weight:650;color:${P.ink};margin-top:6px">${esc(p.prompt)}</div>
    <div style="font-size:44px;font-weight:650;margin-top:12px;white-space:nowrap">${p.options.map(opt).join("")}</div></div>`;
}
/** The one line of code a frame runs, built from the frame's own vars and the Stage's anchor (never typed by hand). */
export function stepCode(f) {
  const v = f.vars;
  switch (f.at) {
    case "init": return `lo = ${v.lo} · hi = ${v.hi}`;
    case "mid": return `mid = ${v.lo} + (${v.hi} − ${v.lo}) / 2 = ${v.mid}`;
    case "check": case "compare": return `nums[${v.mid}] = ${D.nums[v.mid]} · ${f.ann[0]}`;
    case "which": return `nums[lo] = ${D.nums[v.lo]} ${D.nums[v.lo] <= D.nums[v.mid] ? "≤" : ">"} nums[mid] = ${D.nums[v.mid]}`;
    case "inside": return f.ann[0];
    case "done": return `return ${D.result}`;
  }
  const m = D.anchors[f.at].match(/\b(lo|hi) = ([^,()]+?)\s*(?:\)|,|$)/);
  return m ? `${m[1]} = ${m[2]} = ${v[m[1]]}` : f.ann[0] ?? "";
}
export const codeLine = (P, f, o = {}) => line1(P, mono(esc(stepCode(f)), o.color), { size: o.size ?? 56, weight: 650, edge: o.edge ?? (["check", "compare", "which", "inside"].includes(f.at) ? P.coral : P.amber), bw: 3 });
export { esc };
