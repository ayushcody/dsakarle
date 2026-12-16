// s06 "Watch it run": the Stage's intervals track (data/intervals/trace.json, re-checked in code), frame by frame, each on
// its words. Front: the page's "intervals" row (given 1–2, 2–3, 3–4, 1–3; sorted by end 1–2, 2–3, 1–3, 3–4), pointer i,
// marks found / compare / discarded. Behind: a small lane 1 to 4 where each kept interval drops in, so touching and
// overlap are visible. Right: last end (amber), removed, decided. PREDICT on frame 7 (1–3: keep or drop?), held; Drop it.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tile, pointer, pill, pin, tara as mkTara } from "./lib.js";
import { cinematic } from "./cine.js";
import { fort, lane, stone, dust, dropY, card2, mono, cap, ring, moodOf } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Greedy");
  const ft = fort(W, { z: -12 });
  const S = D.run, F = S.frames;
  const L = lane(W, { h0: 1, h1: 4, HW: 1.9, z: -3.0 });
  const parse = (s) => s.split("–").map(Number);
  const names = S.given; // tile identity: the given order
  const tiles = names.map((s) => tile(W, s, { w: 1.95, h: 1.1, d: 0.55, size: 76 }));
  const st = names.map(() => stone(W, { size: 44 })), dd = names.map(() => dust(W));
  const ip = pointer(W, "i", P.coral, { flat: true, size: 56 });
  const label = pill(W, "intervals", { size: 44, weight: 650, color: P.ink3 });
  const tara = mkTara(W, { lantern: false });
  const vars = card2(W), top = card2(W), bottom = card2(W);
  const FT = [c("f0", 2), c("f1", 7), c("f2", 11), c("f3", 14), c("f4", 15.5), c("f5", 17), c("f6", 19.5), c("f7", 23), c("f8", 31), c("f9", 34), c("f10", 36), c("f11", 38)];
  const tPause = c("pause", 25), tPauseEnd = c("pauseEnd", 27), tAns = FT[8], tTara = c("tara", 42);
  const fIdx = (t) => FT.reduce((k, ft, i) => (t >= ft ? i : k), 0);
  const X = (i) => (i - 1.5) * 2.25, TZ = 1.4;
  const slotOf = (f, name) => F[f].cells.indexOf(name);
  const rowY = (r) => L.top + 0.6 + r * 0.55;
  const cam = camRig([
    { t: 0, pos: [0.4, 5.2, 14.6], look: [0.4, 1.2, -1.2] },
    { t: FT[3] - 0.5, pos: [0.2, 4.8, 13.8], look: [0.2, 1.0, -0.6], d: 2.0 },
    { t: FT[7] - 0.5, pos: [0.8, 4.8, 13.6], look: [0.7, 1.0, -0.6], d: 2.0 },
    { t: tTara - 0.6, pos: [-0.6, 5.0, 15.6], look: [-0.6, 1.1, -0.8], d: 1.8 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lamp = moodOf(W, 0.45);
    ft.set(t, { lamp });
    const f = fIdx(t), Fr = F[f];
    L.set(t, { open: typeof Fr.last_end === "number" ? Fr.last_end : 1, openK: 1, refDist: 13, labelOp: 1 });
    const sortK = ramp(t, FT[1], 1.0, E.inOut);
    names.forEach((nm, k) => {
      const a = slotOf(0, nm), b = slotOf(1, nm), slot = f >= 1 ? b : a, x = lerp(X(a), X(b), sortK);
      const mk = f >= 1 ? Fr.marks[String(slot)] : null;
      const tint = { found: P.found, compare: P.coral, discarded: theme === "dark" ? "#5A544E" : "#9C958E", changed: P.changed }[mk] ?? (theme === "dark" ? "#E9DFC9" : "#F1E8D4");
      const white = mk === "found" || mk === "compare";
      tiles[k].set({ x, y: 0, z: TZ, fade: ramp(t, 0.1 + 0.1 * k, 0.5), tint, tintK: 1, color: white ? "#FFFFFF" : mk === "discarded" ? (theme === "dark" ? "#C9C2BA" : "#3A3633") : "#1C1917", refDist: 12,
        lift: (mk === "compare" ? 0.18 : 0) + (mk === "changed" ? 0.12 * Math.sin(Math.PI * clamp((t - FT[1]) / 1.0)) : 0), rx: mk === "discarded" ? -0.12 : 0 });
      // the lane behind: kept intervals drop in, the dropped one hangs red, then grey
      const iv = parse(nm), sorted = b, keptAt = F.findIndex((q, qi) => qi >= 1 && q.marks[String(sorted)] === "found");
      const dropAt = F.findIndex((q) => q.marks[String(sorted)] === "discarded");
      let y = rowY(sorted), role = "wait", z = -3.2;
      if (f >= 1 && Fr.marks[String(sorted)] === "compare") role = "cmp";
      if (keptAt >= 0 && f >= keptAt) { role = "keep"; y = dropY(t, FT[keptAt], rowY(sorted), L.top); z = -3.0; }
      if (dropAt >= 0 && f >= dropAt) { const q = ramp(t, FT[dropAt] + 0.8, 0.8); role = q > 0.98 ? "gone" : "drop"; y = rowY(sorted) + 0.3 * q; }
      st[k].set({ L, s: iv[0], e: iv[1], y, z, role, fade: ramp(t, 0.2 + 0.1 * k, 0.5), refDist: 13, h: 0.38 });
      dd[k].set({ x: (L.X(iv[0]) + L.X(iv[1])) / 2, y: L.top, z: -3.0, k: keptAt >= 0 ? (t - FT[keptAt] - 0.45) / 0.8 : 0, r: 1.5, sx: 1.3 });
    });
    pin(W, label, [X(0), 1.6, TZ], win(t, 0.3, FT[1], 0.3), { refDist: 12 });
    const iSlot = Fr.i;
    ip.set({ x: X(iSlot ?? 0), z: TZ + 1.0, fade: iSlot === null || iSlot === undefined ? 0 : 1, refDist: 12 });
    tara.set({ x: -5.3, z: 3.4, scale: 1.5, fade: 1, glow: lamp, refDist: 9, nameOp: win(t, tTara - 0.3, 1e9, 0.3), hop: 0.08 * Math.abs(Math.sin(t * 7)) * win(t, tTara, DUR, 0.2) });
    // right: the trace's variables
    const le = Fr.last_end, dec = Fr.gauge;
    vars.set(`${cap("last end", P.amberInk, 30)}${mono(String(le), P.ink, 80)}` +
      `<div style="margin-top:8px;border-top:2px solid ${P.rule};padding-top:6px">${cap("removed", P.ink3, 30)}${mono(String(Fr.removed), Fr.removed > 0 ? P.error : P.ink, 80)}</div>` +
      `<div style="margin-top:8px;border-top:2px solid ${P.rule};padding-top:6px">${cap("decided", P.ink3, 30)}${mono(`${dec}/${S.gauge_max}`, dec === S.gauge_max ? P.foundInk : P.ink, 60)}</div>`,
      1760, 470, ramp(t, FT[2], 0.4), { pad: "14px 30px", edge: f === 11 ? P.found : P.amber });
    // top: the rule this frame runs, the predict pause, then the result
    const answered = t >= tAns;
    if (t >= tPause && t < FT[9] - 0.2) {
      const opts = S.predict.options.map((o) => { const right = o === S.predict.answer; return `<span style="display:inline-block;margin:0 8px;padding:4px 22px;border-radius:14px;font-size:46px;font-weight:700;background:${answered && right ? P.found : P.sunken};color:${answered && right ? "#fff" : P.ink};opacity:${answered && !right ? 0.3 : 1}">${o}</span>`; }).join("");
      const hold = clamp((t - tPauseEnd) / Math.max(0.5, tAns - tPauseEnd));
      top.set(`<div style="font-size:50px;font-weight:700;white-space:nowrap">${answered ? "" : ring(P, hold) + "Pause. "}${mono(F[S.predict.frame].cells[F[S.predict.frame].i], P.coralInk, 56)}: ${opts}</div>`, 960, 160, 1, { edge: answered ? P.found : P.coral, pad: "18px 36px" });
    } else if (f === 11) top.set(`<div style="font-size:54px;font-weight:700;color:${P.foundInk}">kept ${mono(String(S.kept), P.foundInk, 62)} of ${mono(String(S.gauge_max), P.foundInk, 62)} · remove ${mono(String(S.removed), P.foundInk, 62)}</div>`, 960, 160, ramp(t, FT[11], 0.3), { edge: P.found });
    else {
      const rule = { sort: `sort by ${mono("end", P.coralInk, 54)}`, init: `nothing kept yet`, check: `start ≥ last end?`, keep: `yes: ${mono("keep", P.foundInk, 54)} it`, drop: `no: overlap, ${mono("drop", P.error, 54)} it` }[Fr.at];
      top.set(`<div style="font-size:52px;font-weight:650">${rule}</div>`, 960, 160, f >= 1 ? ramp(t, FT[1], 0.3) : 0, { edge: Fr.at === "keep" ? P.found : Fr.at === "drop" ? P.error : P.coral });
    }
    // bottom: the trace's own annotation for this frame
    const ann = Fr.ann[0];
    bottom.set(mono(ann ?? "", P.ink, 56, 650), 960, 905, ann && f >= 2 && !(t >= tPause && t < tAns) ? ramp(t, FT[f], 0.3) : 0, { edge: Fr.at === "drop" ? P.error : Fr.at === "keep" ? P.found : P.amber, pad: "10px 30px" });
  }
  return { W, frame: frame_ };
}
