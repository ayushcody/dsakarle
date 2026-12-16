// s09 "Three traps": each fails in error red, then is fixed in found green (code/examples.json).
// 1. No null check: the walk writes 3 and 9, then steps into 9's empty left child and asks it for a value: crash
//    (Python: 'NoneType' object has no attribute 'val'). Fix: "if node is null: return" first (template line).
// 2. The write line in the wrong place: pre-order 3, 9, 20, 15, 7 vs in-order 9, 3, 15, 20, 7 (conceptQuiz[1]).
// 3. A chain of 5,000 nodes passes Python's limit of 1,000 nested calls: RecursionError. Fix: your own stack and a loop.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, btree, card2, mono, cap, cells, moodOf, pin } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary trees");
  const fo = forest(W);
  const TR = btree(W, D.lvl_layout, { cx: -3.0, top: 3.9, dy: 1.5, span: 7.2, z: 0, R: 0.58, size: 68 });
  const vi = Object.fromEntries(D.lvl_layout.map((n, i) => [n.v, i]));
  const chain = [...Array(14)].map((_, i) => ({ v: "", d: i, p: 0, parent: i ? i - 1 : null, side: "left" }));
  const CH = btree(W, chain, { R: 0.34, size: 40 });
  const badges = D.lvl_layout.map(() => pill(W, "", { font: "mono", size: 44, color: "#fff", style: `background:${P.coral};` }));
  const head = card2(W), code = card2(W), lists = card2(W), crash = card2(W), counter = card2(W);
  const t1 = c("t1", 1), tThree = c("three", 4), tNine = c("nine", 5), tSteps = c("steps", 6.5), tCrash = c("crashes", 9), tFix1 = c("fix1", 11);
  const t2 = c("t2", 16), tPre = c("pre", 18), tMove = c("move", 22), tIn = c("in", 24), tSame = c("same", 27);
  const t3 = c("t3", 31), tLimit = c("limit", 33), tRec = c("rec", 36), tFix3 = c("fix3", 38);
  const cam = camRig([
    { t: 0, pos: [-1.6, 3.0, 13.0], look: [-1.4, 2.6, 0] },
    { t: t2 - 0.4, pos: [-1.6, 3.0, 13.0], look: [-1.4, 2.6, 0], d: 2.0 },
    { t: t3 - 0.4, pos: [1.2, 3.6, 14.0], look: [1.2, 2.6, 0], d: 2.2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.85);
    fo.set(t, {});
    const v = (i) => D.lvl_layout[i].v;
    const s1 = t < t2 - 0.3, s2 = t >= t2 - 0.3 && t < t3 - 0.3, s3 = t >= t3 - 0.3;
    const trFade = 1 - ramp(t, t3 - 0.5, 0.5);
    // trap 1: the walk without a null check
    const curr = t >= tSteps ? null : t >= tNine ? 9 : t >= tThree ? 3 : null;
    const broke = s1 && t >= tCrash, fixed = s1 && t >= tFix1;
    TR.set(t, {
      mode: "diagram", refDist: 12, fade: trFade, nullOp: s1 ? ramp(t, tSteps - 0.6, 0.4) : 0,
      role: (i) => (s1 ? (v(i) === curr ? "focus" : (v(i) === 3 && t >= tThree) || (v(i) === 9 && t >= tNine) ? "changed" : null) : null),
      nullRole: (i, side) => (s1 && v(i) === 9 && side === "left" && t >= tSteps ? (fixed ? null : "error") : null),
      nullLabel: (i, side) => (v(i) === 9 && side === "left" && t >= tSteps ? 1 : 0),
    });
    // trap 2: order badges, pre then in
    const ord = t >= tIn ? D.orders.in : D.orders.pre;
    D.lvl_layout.forEach((n, i) => {
      const k = ord.indexOf(n.v), at = (t >= tIn ? tIn : tPre) + k * 0.35;
      badges[i].textContent = String(k + 1); badges[i].style.background = t >= tIn ? P.error : P.coral;
      const [x, y] = TR.pos(i);
      pin(W, badges[i], [x - 0.75, y + 0.55, 0.3], s2 ? ramp(t, at, 0.25) * (t >= tMove && t < tIn ? 0.25 : 1) : 0, { refDist: 12 });
    });
    head.set(`<div style="font-size:52px;font-weight:700">${s1 ? `${mono("1", P.coral, 52)} forgetting the null check` : s2 ? `${mono("2", P.coral, 52)} mixing up the orders` : `${mono("3", P.coral, 52)} a very tall tree`}</div>`,
      960, 175, win(t, t1, 1e9, 0.3), { edge: P.coral });
    // the right column: the crash, then the fix line
    crash.set(`<div style="font-size:50px;font-weight:700;color:${P.error}">✕ crash</div>${mono("None.val", P.error, 52, 650)}`, 1450, 470, s1 ? win(t, tCrash, tFix1, 0.3) : 0, { edge: P.error, pad: "14px 30px" });
    code.set(`<div style="font-size:44px;font-weight:650;color:${P.foundInk};margin-bottom:6px">✓ first line</div>${mono("if node is null: return", P.ink, 48, 650)}`, 1400, 470, s1 ? win(t, tFix1, t2 - 0.3, 0.3) : 0, { edge: P.found, pad: "14px 30px" });
    // trap 2 lists (right column)
    const preRow = `<div style="text-align:left;margin:4px 0">${mono("pre", P.foundInk, 46, 650)}&nbsp; ${cells(P, D.orders.pre, 5, { px: 50, w: 72, bg: () => P.sunken, edge: () => P.found })}</div>`;
    const inRow = `<div style="text-align:left;margin:4px 0;opacity:${ramp(t, tIn, 0.4).toFixed(2)}">${mono("in&nbsp;", P.error, 46, 650)}&nbsp; ${cells(P, D.orders.in, 5, { px: 50, w: 72, bg: () => P.sunken, edge: () => P.error })}</div>`;
    lists.set(`${cap("same tree, a different list", P.ink3, 40)}${preRow}${inRow}`, 1390, 470, s2 ? win(t, tPre, 1e9, 0.3) : 0, { pad: "14px 26px", edge: t >= tSame ? P.coral : P.rule });
    // trap 3: a chain running off the bottom of the frame, the call counter, then the loop fix
    const chK = s3 ? ramp(t, t3, 0.6) : 0;
    CH.set(t, { mode: "diagram", refDist: 14, fade: chK, labelOp: () => 0, posOf: (i) => [-4.8 + i * 0.6, 4.3 - i * 0.56, 0], nodeOp: (i) => ramp(t, t3 + i * 0.08, 0.3),
      role: (i) => (t >= tRec && t < tFix3 ? "error" : t >= tFix3 ? "found" : null) });
    const calls = Math.round(lerp(1, D.limit, ramp(t, tLimit - 0.3, 2.2, E.in)));
    const err = t >= tRec, ok = t >= tFix3;
    counter.set(ok ? `<div style="font-size:46px;font-weight:700;color:${P.foundInk}">✓ your own stack + a loop</div><div>${mono(D.chain_iter.toLocaleString("en-US"), P.foundInk, 80)} <span style="font-size:44px;font-weight:650">nodes deep, fine</span></div>`
      : `${cap(`chain of ${D.chain.toLocaleString("en-US")} nodes · nested calls`, P.ink3, 40)}${mono(calls.toLocaleString("en-US"), err ? P.error : P.ink, 88)}${err ? `<div style="font-size:48px;font-weight:700;color:${P.error}">✕ RecursionError</div>` : ""}`,
      1420, 470, s3 ? win(t, tLimit - 0.4, 1e9, 0.3) : 0, { edge: ok ? P.found : err ? P.error : P.rule, pad: "14px 30px" });
  }
  return { W, frame: frame_ };
}
