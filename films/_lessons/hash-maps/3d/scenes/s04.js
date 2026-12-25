// s04 "Name it": a library bookcase morphs into the site's picture, the bucket case (content/topics/hash-maps.json
// shape: 5 buckets, 6:d in bucket 1, 12:a and 17:c chained in bucket 2, 8:b in bucket 3, hashing 8 → 8 % 5 = 3).
// The lesson page's words land on their objects: key, value, hash function, bucket, collision, chaining.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, pill, text } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { shelfField, bookcase, hashMachine, bucketCase, book } from "./library.js";
import D from "./data.js";

const SHAPE = [[], [{ key: 6, value: "d" }], [{ key: 12, value: "a" }, { key: 17, value: "c" }], [{ key: 8, value: "b" }], []];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 26, fogFar: 120 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Hash maps");
  const field = shelfField(W, { seed: 9, rows: 16, z0: -9, c0: 50 });
  const bd = backdrop(W, { village: false, clouds: 5 });
  const BX = -1.2, MX = -4.6, MZ = 0.9;
  const one = bookcase(W, { seed: 31, w: 2.4, h: 3.2 });
  const bc = bucketCase(W);
  const mach = hashMachine(W);
  const bk = book(W, D.book, { color: P.teal });
  const L = ["key", "value", "hash function", "bucket", "collision", "chaining"].map((s) => pill(W, s, { size: 50, weight: 700, color: P.coralInk, style: `border:3px solid ${P.coral}` }));
  const rule = tag(W, "", { size: 40 });

  const key = c("key", 3), val = c("value", 6), hf = c("hash", 9), bucket = c("bucket", 11), small = c("small", 14);
  const mod = c("mod", 17), rem = c("rem", 19), five = c("five", 22), coll = c("collision", 25), chain = c("chaining", 28);
  const cam = camRig([
    { t: 0, pos: [BX + 2.2, 2.2, 8.5], look: [BX + 1.6, 1.6, 0] },
    { t: hf - 0.4, pos: [MX + 2.6, 2.4, 9.8], look: [MX + 2.4, 1.5, 0.5], d: 1.8 },
    { t: bucket - 0.2, pos: [0.6, 3.4, 15.5], look: [0.4, 2.6, 0], d: 2.4 },
    { t: coll - 0.3, pos: [1.6, 3.2, 12.0], look: [1.6, 2.8, 0], d: 2.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.1, aperture: 0.0008, bloom: 0.4 });
    bd.set(t, { cloudFade: 0.75 }); field.set({ dim: 0.35 * ramp(t, bucket, 1) });
    // the morph: the library bookcase grows into the five-shelf bucket case
    const mk = ramp(t, bucket - 0.2, 1.2, E.inOut);
    one.set({ x: BX + 1.6, z: -0.3, s: lerp(1, 1.6, mk), fade: 1 - mk });
    const show = [0, 1, 2, 3, 4].map((b) => ramp(t, five + b * 0.18, 0.4));
    const view = { buckets: SHAPE.map((ch, b) => ch.filter((e) => (e.key === 8 ? t > rem : e.key === 6 ? t > five + 1 : t > coll - 0.2 + (e.key === 17 ? 0.6 : 0)))), marks: [] };
    if (t > rem && t < five) view.marks.push({ bucket: 3, role: "focus" });
    if (t > coll && t < chain + 3) view.marks.push({ bucket: 2, role: "focus" });
    const appear = { "3:0": rem, "1:0": five + 1, "2:0": coll - 0.2, "2:1": coll + 0.4 };
    bc.set(t, { x: BX, fade: mk, view, appear, from: mach.slot(), idxOp: 1, show, refDist: 13, tileRef: 12, roleK: 1 });
    mach.set(t, { x: MX, z: MZ, ry: 0.25, spin: 0.03 * t + 2 * ramp(t, rem - 0.6, 1.2), display: t > mod ? "% 5" : "", dispOp: win(t, mod, 1e9, 0.3), glow: win(t, hf, hf + 1.5, 0.3), fade: ramp(t, hf - 1.5, 0.8), refDist: 10 });
    // the book: its title is the key; the book itself is the value
    bk.set({ x: BX + 1.6, y: 1.55 + 0.25 * ramp(t, 0.4, 1, E.outBack), z: 0.5, s: 0.9, fade: 1 - ramp(t, bucket - 0.4, 0.5), titleOp: 1 - ramp(t, bucket - 0.4, 0.5), refDist: 8, labelDy: 1.0 });
    const pins = [
      [0, [BX + 1.6, 3.0, 0.5], win(t, key, bucket - 0.4, 0.3)],
      [1, [BX + 2.9, 1.5, 0.5], win(t, val, bucket - 0.4, 0.3)],
      [2, [MX, 2.95, MZ], win(t, hf, bucket + 1.5, 0.3)],
    ];
    pins.push([3, [BX + 3.6, bc.bucketY(0)[1] + 0.9, 0.5], win(t, bucket + 0.4, rem - 0.4, 0.3)]);
    pins.push([4, [BX + 7.9, bc.bucketY(2)[1] + 0.25, 0.4], win(t, coll + 0.2, chain + 4, 0.3)]);
    pins.push([5, [BX + 3.0, bc.bucketY(2)[1] - 0.95, 0.6], win(t, chain, 1e9, 0.3)]);
    pins.forEach(([i, p, op]) => pin(W, L[i], p, op, { refDist: 10, ax: i === 4 ? 0 : -50 }));
    // the rule, docked at the top
    const r8 = t > rem;
    text(rule, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:18px;padding:12px 34px;font-family:'JetBrains Mono',monospace;font-size:56px;font-weight:600;color:${P.ink}">bucket = key % 5${r8 ? `<span style="color:${P.ink3}">  ·  </span>8 % 5 = <span style="color:${P.coral}">3</span>` : ""}</div>`);
    hud(rule, 960, 120, win(t, mod, 1e9, 0.4), { ax: -50, ay: 0 });
  }
  return { W, frame: frame_ };
}
