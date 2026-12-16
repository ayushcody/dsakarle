// ana.js: the Anagram short's shared set-up, HUD pieces and its rig: two shelves and the count table between them.
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next frame, so every count and every spend on screen is a real step of the tracer.
//   s ("anagram") stands on the back shelf, t ("nagaram") on the front shelf; the count table is five wooden trays on the
//   ground between them, one per bucket (code % 5). Each letter has one home in its tray: a small tile with its count on
//   a pill. Counting: Tara's teal hand (i over s) rings the letter coral and a copy arcs into its tray, the count ticks up.
//   Spending: Arjun's indigo hand (i over t) rings the letter, a copy arcs from the tray up to it, the count ticks down.
import { studio, eyebrow, walker, pill, pin, tag, hud, text, clamp, lerp, E, ramp, win, bump } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { letterRow, letterTile, hand, bunting, tray } from "./tiles.js";
import D from "./data.js";

export const F = D.frames;
export const ZS = -5.0, ZT = -1.0, ZB = 3.4;         // s shelf (back), t shelf (middle), the trays (front, flat on the ground)
export const BX = (b) => (b - (D.nb - 1) / 2) * 2.75; // tray b's x
const TW = 2.45, TD = 1.5;
const ROW = { gap: 1.18, w: 1.02, h: 1.12, size: 108 };

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: o.fov ?? 32 }), { fogNear: 40, fogFar: 170 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Anagram");
  const c = (k, d = 1e9) => cue[k] ?? d;
  const bd = backdrop(W, { cx: 0, z: -11, seed: o.seed ?? 33 });
  const flags = o.bunting === false ? null : bunting(W, [-11, 6.6, -6.4], [11, 6.6, -6.4], { n: 18, sag: 0.9 });
  const world = (t, s = {}) => {
    W.mood({ sun: s.sun ?? 0.15, aperture: s.aperture ?? 0.0004, bloom: s.bloom ?? 0.5 });
    bd.set(t, { cloudFade: 0.8, glow: s.glow ?? 0 }); flags?.set(t, { lamps: s.lamps ?? 0 });
  };
  return { W, P, cue, DUR, brow, c, world };
}

/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps on to its frame. */
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}

/** A cast member with a name pill (who · role) on the ground in front of where they stand. */
export function member(W, who, role, o = {}) {
  const P = W.P, col = who === "Tara" ? P.teal : P.indigo;
  const w = walker(W, col, { scarf: who === "Tara" ? P.amber : P.coral, lantern: false });
  const name = pill(W, `${who} <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${role}</span>`, { size: o.size ?? 46, weight: 700, color: col, style: `border:3px solid ${col}` });
  return {
    set(s = {}) {
      const sc = s.scale ?? 2.0, fade = s.fade ?? 1;
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 0, fade, face: s.face ?? 1, scale: sc, refDist: 14 });
      pin(W, name, [(s.x ?? 0) + (s.pillDx ?? 0), 0.06, (s.z ?? 0) + (s.pillDz ?? 1.0)], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 15, scale: s.nameScale ?? 1 });
    },
  };
}

// ---------------------------------------------------------------- HUD (the pilot's)
export const mono = (s, c) => `<span style="font-family:'JetBrains Mono',monospace;${c ? `color:${c};` : ""}">${s}</span>`;
export function line1(P, html, o = {}) {
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:16px;padding:12px 30px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:${o.size ?? 48}px;font-weight:${o.weight ?? 600};color:${o.color ?? P.ink};text-align:center;${o.wrap ? `white-space:normal;max-width:${o.wrap}px;` : ""}">${html}</div>`;
}
/** The rule card: the Stage's own words for a trace step (anchors). */
export const ruleCard = (P, at) => line1(P, D.anchors[at], { size: 48, edge: P.coral, bw: 3, wrap: 1000 });
/** The right-column card: the letter in hand, its bucket (code % 5) and its count. */
export function varsCard(P, f) {
  const v = f.vars, h = f.hashing;
  const row = (k, val, col) => `<div style="display:flex;align-items:baseline;justify-content:space-between;gap:26px"><span style="font-size:44px;color:${P.ink3};font-family:Inter,sans-serif;font-weight:600">${k}</span><span style="font-size:76px;color:${col}">${val}</span></div>`;
  return `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:18px;padding:8px 30px 12px;box-shadow:0 18px 50px rgba(0,0,0,.18);font-family:'JetBrains Mono',monospace;font-weight:700;line-height:1.05;min-width:360px">
    ${row("letter", v.ch ? `'${v.ch}'` : "–", P.coralInk)}
    ${row("bucket", h ? `<span style="font-size:48px;color:${P.ink2}">${h.hash} % ${D.nb} = </span>${h.bucket}` : "–", P.ink)}
    ${row("count", v.count ?? "–", P.amberInk ?? P.amber)}</div>`;
}
/** The predict card: the trace's own question, then its answer. */
export function predictCard(P, p, ans) {
  return `<div style="max-width:1040px;white-space:normal;background:${P.raised};border:3px solid ${ans ? P.found : P.coral};border-radius:18px;padding:14px 36px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
    <div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans ? P.foundInk : P.coralInk}">${ans ? "Answer" : "Pause · what happens next?"}</div>
    <div style="font-size:48px;font-weight:650;color:${ans ? P.foundInk : P.ink};margin-top:6px">${ans ? p.answer : p.prompt.replace(/'/g, "’")}</div></div>`;
}

/** The rig. r.set(t, fpos, {fade, s:{...}, t:{...}, trays, cast, hands, wave, taraAt, arjunAt, nameOp}) */
export function rig(W, o = {}) {
  const P = W.P;
  const sRow = letterRow(W, [...D.s], { z: ZS, ...ROW }), tRow = letterRow(W, [...D.t], { z: ZT, ...ROW });
  const trays = Array.from({ length: D.nb }, () => tray(W));
  const bIdx = Array.from({ length: D.nb }, (_, b) => tag(W, `bucket ${b}`, { font: "mono", size: 56, weight: 700, color: P.ink, style: `background:rgba(255,255,255,.85);padding:2px 14px;border-radius:10px` }));
  const keys = Object.keys(D.home);
  const homes = keys.map((k) => ({ k, tile: letterTile(W, k, { size: 128 }), cnt: tag(W, "", { font: "mono", size: 104, weight: 700, style: `background:rgba(255,255,255,.94);padding:0 18px;border-radius:16px;box-shadow:0 6px 20px rgba(0,0,0,.14)` }) }));
  const fly = letterTile(W, "a", { size: 128 });
  const hs = hand(W, P.teal, "i", { phase: 0 }), ht = hand(W, P.indigo, "i", { phase: 1.7, cuff: P.coral });
  const tara = member(W, "Tara", "s"), arjun = member(W, "Arjun", "t");
  const HS = 0.62;                                     // a home tile's scale
  const homeXZ = (k) => { const [b, j] = D.home[k]; const n = keys.filter((q) => D.home[q][0] === b).length; return [BX(b) + (n > 1 ? (j - (n - 1) / 2) * 1.08 : 0), ZB]; };
  const count = (f, k) => { const [b, j] = D.home[k]; return f.buckets[b][j]?.value; };
  const has = (m, i, role) => (m[String(i)] ?? []).includes(role);
  return {
    sRow, tRow, homeXZ,
    set(t, fpos, s = {}) {
      const LAST = F.length - 1, fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = clamp(fp - k), A = F[k], B = F[Math.min(k + 1, LAST)];
      const fade = s.fade ?? 1, ue = E.inOut(u), wave = s.wave ?? 0;
      const mix = (side, role) => [...D[side]].map((_, i) => (has(A[side].marks, i, role) ? (has(B[side].marks, i, role) ? 1 : 1 - ue) : has(B[side].marks, i, role) ? ue : 0));
      const wk = (i) => clamp(wave * 9 - i);         // the found-green wave, letter by letter
      for (const [side, row, ph] of [["s", sRow, 0], ["t", tRow, 4]]) {
        const foc = mix(side, "focus"), vis = mix(side, "visited"), fnd = mix(side, "found");
        const so = s[side] ?? {};
        row.set(t, { fade: fade * (so.fade ?? 1), shelfFade: so.shelfFade ?? 1, tileFade: so.tileFade, dy: so.dy, idxOp: so.idxOp ?? 1,
          ring: [...D[side]].map((_, i) => (fnd[i] > foc[i] || wk(i + ph) > 0 ? P.found : P.coral)),
          ringK: [...D[side]].map((_, i) => Math.max(foc[i], 0.7 * Math.max(fnd[i], wk(i + ph)))),
          tint: [...D[side]].map((_, i) => (fnd[i] > 0.01 || wk(i + ph) > 0 ? P.found : side === "s" ? P.teal : P.indigo)),
          tintK: [...D[side]].map((_, i) => Math.max(0.16 * vis[i], 0.34 * Math.max(fnd[i], wk(i + ph)))),
          lift: [...D[side]].map((_, i) => 0.14 * foc[i]) });
      }
      // the count table
      const tk = (s.trays ?? 1) * fade;
      trays.forEach((tr, b) => {
        tr.set({ x: BX(b), y: 0, z: ZB, w: TW, d: TD, fade: tk });
        pin(W, bIdx[b], [BX(b), 0.06, ZB + TD / 2 + 0.55], tk * (s.bucketOp ?? 1), { refDist: 15 });
      });
      const hb = (f) => (f.hashing && f.at !== "done" ? f.hashing.key : null);
      homes.forEach(({ k, tile, cnt }) => {
        const [x, z] = homeXZ(k), born = D.born[k];
        const on = clamp(fp - (born - 1)) * tk;                      // appears on the step that first counts it
        const cA = count(A, k), cB = count(B, k), cv = u > 0.5 ? cB : cA;
        const tick = (cA !== cB ? bump(u, 0.5, 0.5) : 0);
        const ringK = clamp((hb(A) === k ? 1 - ue : 0) + (hb(B) === k ? ue : 0)) * on;   // the bucket the letter in hand picks
        const spent = cv === 0 ? 1 : 0, done = Math.max(A.at === "done" ? 1 : B.at === "done" ? ue : 0, clamp(wave * 2 - 0.4));
        tile.set({ x, y: 0.1, z: z - 0.15, scale: HS * (1 + 0.12 * tick), fade: on, ring: done > 0.01 ? P.found : P.coral, ringK: Math.max(ringK * (1 - done), 0.7 * done), tint: P.found, tintK: 0.34 * done, refDist: 15 });
        text(cnt, cv === undefined ? "" : String(cv));
        cnt.style.color = done > 0.5 ? P.foundInk : spent ? P.ink3 : (P.amberInk ?? "#B45309");
        pin(W, cnt, [x, 0.1 + 1.35 * HS + 0.55 + 0.2 * tick, z - 0.15], on * (cv === undefined ? 0 : 1), { refDist: 15, scale: 1 + 0.25 * tick });
      });
      // the letter copy: counting arcs from s down into the tray; spending arcs from the tray up to t
      let fk = 0, from = null, to = null, ch = "";
      if (B.at === "count" && k + 1 === B.i) { ch = B.vars.ch; from = [sRow.X(B.s.ptr), sRow.top, ZS]; to = [...homeXZ(ch)]; to = [to[0], 0.1, to[1] - 0.15]; fk = u; }
      if (B.at === "spend" && k + 1 === B.i) { ch = B.vars.ch; const h = homeXZ(ch); from = [h[0], 0.1, h[1] - 0.15]; to = [tRow.X(B.t.ptr), tRow.top + 1.3, ZT]; fk = u; }
      if (from && fk > 0.02 && fk < 0.98) {
        const e = E.inOut(fk), x = lerp(from[0], to[0], e), y = lerp(from[1], to[1], e) + 3.0 * Math.sin(Math.PI * e), z = lerp(from[2], to[2], e);
        if (fly.ch !== ch) { text(fly.el, ch); fly.ch = ch; }
        fly.set({ x, y, z, scale: lerp(B.at === "count" ? 1 : HS, B.at === "count" ? HS : 0.5, e), fade: fade * (B.at === "spend" ? 1 - clamp((e - 0.7) / 0.3) : 1), ring: P.coral, ringK: 0.6, refDist: 15 });
      } else fly.set({ fade: 0 });
      // the hands: Tara's over s while counting, Arjun's over t while checking and spending
      const sP = (f) => f.s.ptr, tP = (f) => f.t.ptr;
      const hx = (row, a, b) => lerp(row.X(a ?? b), row.X(b ?? a), E.outBack(u));
      const sOn = (f) => (sP(f) != null ? 1 : 0), tOn = (f) => (tP(f) != null ? 1 : 0);
      const ksk = lerp(sOn(A), sOn(B), ue) * (s.hands ?? 1) * fade, ktk = lerp(tOn(A), tOn(B), ue) * (s.hands ?? 1) * fade;
      const tapS = B.at === "count" ? bump(u, 0.15, 0.6) : 0, tapT = B.at === "check" || B.at === "spend" ? bump(u, 0.15, 0.6) : 0;
      if (sP(A) != null || sP(B) != null) hs.set(t, { x: hx(sRow, sP(A), sP(B)), y: sRow.top + 1.35, z: ZS + 0.25, fade: ksk, tap: tapS }); else hs.set(t, { fade: 0 });
      if (tP(A) != null || tP(B) != null) ht.set(t, { x: hx(tRow, tP(A), tP(B)), y: tRow.top + 1.35, z: ZT + 0.25, fade: ktk, tap: tapT }); else ht.set(t, { fade: 0 });
      // Tara at the left end of s, Arjun at the right end of t
      const cast = (s.cast ?? 1) * fade;
      tara.set(s.taraAt ? { ...s.taraAt, fade: (s.taraAt.fade ?? 1) * cast } : { x: sRow.X(0) - 1.5, z: ZS, pillDx: -0.4, pillDz: 0.6, face: 1, fade: cast, nameOp: s.nameOp ?? 1 });
      arjun.set(s.arjunAt ? { ...s.arjunAt, fade: (s.arjunAt.fade ?? 1) * cast } : { x: tRow.X(6) + 1.5, z: ZT - 0.5, pillDx: 0.5, pillDz: 0.5, face: -1, fade: cast, nameOp: s.nameOp ?? 1 });
    },
  };
}
export { E, ramp, win, clamp, lerp, tag, hud, text, pin, pill, bump };
