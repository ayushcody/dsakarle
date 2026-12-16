// s06 "Search or compute" (slow vs smart). Left: Tara searches the front row shelf by shelf, a looks counter racing
// toward 1,000,000 (O(n)). Right: the machine computes one shelf: 1 bucket (O(1) on average).
// Then the honest part: keys 2 7 12 17 22 27 all land in bucket 2 of 5 (a long chain, O(n) worst case); with 11 buckets
// they spread to 2 7 1 6 0 5, one each (code/examples.json crowd / spread).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, text, beam, tara as mkTara } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { shelfField, hashMachine, lightBeam, bucketCase, statCard } from "./library.js";
import D from "./data.js";

const fmt = (n) => n.toLocaleString("en-US");

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 30, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Hash maps");
  const field = shelfField(W, { seed: 13, c0: 40 });
  const bd = backdrop(W, { village: false, clouds: 5 });
  const tara = mkTara(W);
  const mach = hashMachine(W);
  const shaft = lightBeam(W, { top: 1.6, bottom: 0.9 });
  const slow = tag(W, "", { size: 40 }), fast = tag(W, "", { size: 40 }), verdict = tag(W, "", { size: 40 });
  // part 2: the crowded bucket and the resized table (40 units to the right, its own set)
  const QX = 40;
  const crowd = bucketCase(W, { tileW: 1.0, width: 8.6, tileSize: 56, pool: 6 });
  const wide = bucketCase(W, { n: 11, shelfH: 0.62, tileW: 1.0, tileH: 0.5, width: 3.0, tileSize: 44, idxSize: 46, pool: 6 });
  const worst = tag(W, "", { size: 40 }), fix = tag(W, "", { size: 40 });

  const sw = c("slow", 2), n = c("n", sw + 6), hm = c("hm", n + 2.5), one = c("one", hm + 4), avg = c("avg", one + 2);
  const why = c("why", 30), crowdK = c("crowd", why + 2), worstT = c("worst", crowdK + 4), more = c("more", worstT + 2.5);
  const S1 = 40 * 100 + 0; // the shelf the machine names (front row, column 40: a nearby shelf for the picture)
  const cam = camRig([
    { t: 0, pos: [-3.2, 4.6, 17.5], look: [-3.0, 1.2, 0] },
    { t: 1.0, pos: [-2.8, 4.3, 17.0], look: [-2.8, 1.2, 0], d: 6 },
    { cut: true, t: why - 0.6, pos: [QX + 0.4, 3.2, 16.5], look: [QX + 0.4, 2.7, 0]},
    { t: more - 0.3, pos: [QX + 3.2, 3.6, 16.5], look: [QX + 3.4, 3.2, 0], d: 2.2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.15, aperture: 0.0005, bloom: 0.38 });
    bd.set(t, { cloudFade: 0.75 });
    // left: the slow way, shelf after shelf along the front row (columns 30..39, x < 0)
    const k = clamp((t - sw) / Math.max(1, hm - sw - 0.4));
    const at = 3 + Math.floor(k * 6.99);
    field.set({ fade: t < why - 0.6 ? 1 : 0, dim: 0.35, hi: t > sw && t < why ? (30 + at) * 100 : t >= hm && t < why ? S1 : -1 });
    const sx = field.X((30 + at) * 100);
    tara.set({ x: lerp(field.X(3300), field.X(3900), k), z: 1.2, face: 1, hop: t > sw && t < hm ? Math.abs(Math.sin(t * 9)) * 0.07 : 0, fade: 1, refDist: 9, nameOp: win(t, 0.3, sw + 3, 0.3) });
    const looks = t < sw ? 0 : t > n ? D.books : Math.round(D.books * Math.pow(clamp((t - sw) / (n - sw)), 3));
    text(slow, statCard(P, "searching: looks", `${t > n ? "up to " : ""}${fmt(looks)}`, { color: t > n ? P.error : P.ink, edge: t > n ? P.error : P.rule, size: 66 }) + `<div style="text-align:center;margin-top:14px;font-family:'JetBrains Mono',monospace;font-size:72px;font-weight:700;color:${P.error};opacity:${ramp(t, n, 0.4)}">O(n)</div>`);
    hud(slow, 420, 170, win(t, 0.4, why - 0.5, 0.3), { ax: -50, ay: 0 });
    // right: the machine names one shelf, the light falls on it
    const mk = ramp(t, hm, 1.0, E.inOutSine);
    mach.set(t, { x: 1.4, z: 3.4, ry: -0.3, spin: 2 * mk + 0.03 * t, display: t > hm + 1 ? "1 shelf" : "", dispOp: ramp(t, hm + 1, 0.3), glow: win(t, hm, hm + 1.6, 0.3), refDist: 10, dispSize: 44 });
    shaft.set({ x: field.X(S1), z: field.Z(S1) + 0.1, k: win(t, hm + 1.0, why - 0.5, 0.4), drop: ramp(t, hm + 1.0, 0.8, E.in) });
    text(fast, statCard(P, "hashing: buckets", "1", { color: P.foundInk, edge: P.found, size: 66 }) + `<div style="text-align:center;margin-top:14px;font-family:'JetBrains Mono',monospace;font-size:72px;font-weight:700;color:${P.foundInk};opacity:${ramp(t, one, 0.4)}">O(1)</div>`);
    hud(fast, 1500, 170, win(t, hm + 1.2, why - 0.5, 0.3), { ax: -50, ay: 0 });
    text(verdict, `<div style="background:${P.raised};border:2px solid ${P.found};border-radius:16px;padding:10px 30px;font-size:50px;font-weight:650;color:${P.foundInk}">about one step, on average</div>`);
    hud(verdict, 960, 880, win(t, avg, why - 0.5, 0.3), { ax: -50, ay: 0 });

    // part 2: six keys crowd into bucket 2 (one long chain), then 11 buckets spread them out
    const crowdView = { buckets: [[], [], D.crowd.map((key) => ({ key, label: String(key) })), [], []], marks: [{ bucket: 2, role: t > worstT ? "error" : "focus" }] };
    const appear = Object.fromEntries(D.crowd.map((_, i) => [`2:${i}`, crowdK + i * 0.45]));
    const out = ramp(t, more + 0.4, 0.8);
    crowd.set(t, { x: QX - 4.6, z: 0, view: crowdView, appear, roleK: ramp(t, crowdK, 0.3), fade: 1 - out, refDist: 13, tileRef: 12, from: [QX - 6, 7, 0] });
    const wb = [...Array(D.m2)].map(() => []);
    D.crowd.forEach((key, i) => wb[D.spread[i]].push({ key, label: String(key) }));
    const wap = Object.fromEntries(D.crowd.map((_, i) => [`${D.spread[i]}:0`, more + 0.8 + i * 0.25]));
    wide.set(t, { x: QX + 2.2, z: 0, view: { buckets: wb, marks: t > more + 2.6 ? D.spread.map((b) => ({ bucket: b, role: "found" })).map((m) => ({ ...m, slot: 0 })) : [] }, appear: wap, fade: ramp(t, more, 0.6), refDist: 13, tileRef: 12, from: crowd.slotPos(2, 2) });
    text(worst, `<div style="background:${P.raised};border:2px solid ${P.error};border-radius:16px;padding:10px 30px;font-size:50px;font-weight:650;color:${P.error}">one long chain: <span style="font-family:'JetBrains Mono',monospace">O(n)</span> worst case</div>`);
    hud(worst, 960, 900, win(t, worstT, more + 0.4, 0.3), { ax: -50, ay: 0 });
    text(fix, `<div style="background:${P.raised};border:2px solid ${P.found};border-radius:16px;padding:10px 30px;font-size:50px;font-weight:650;color:${P.foundInk}">11 buckets: every chain short</div>`);
    hud(fix, 960, 900, win(t, more + 1.2, 1e9, 0.3), { ax: -50, ay: 0 });
  }
  return { W, frame: frame_ };
}
