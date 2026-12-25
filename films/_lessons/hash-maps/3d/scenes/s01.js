// s01 "A million books" (cold open): morning over the new library, 10,000 shelves x 100 books = 1,000,000
// (code/examples.json). Tara at the aisle mouth; a looks counter races toward 1,000,000 as shelves light one by one.
// Arjun walks straight to shelf 6404 (The Monsoon Map) and brings it back. Title card on "hash map".
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, text, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { shelfField, book, pathAt, statCard } from "./library.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 30, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Hash maps");
  const field = shelfField(W, { seed: 5 });
  const bd = backdrop(W, { village: false, clouds: 6 });
  const tara = mkTara(W), arjun = mkArjun(W);
  const bk = book(W, D.book, { color: P.teal });
  const count = tag(W, "", { size: 40 });
  const books = tag(W, "", { size: 40 });
  const title = tag(W, `<div style="text-align:center;background:${theme === "dark" ? "rgba(18,17,16,.78)" : "rgba(250,250,249,.86)"};backdrop-filter:blur(8px);border-radius:28px;padding:30px 70px;box-shadow:0 24px 70px rgba(0,0,0,.25)"><div style="font-size:34px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${P.ink2}">find any one thing at once</div><div style="font-family:Fraunces,Georgia,serif;font-size:120px;font-weight:600;letter-spacing:-0.02em;color:${P.ink};text-shadow:0 2px 30px ${theme === "dark" ? "rgba(0,0,0,.7)" : "rgba(255,255,255,.8)"}">Hash Maps &amp; Sets</div></div>`, { size: 40 });

  const S = D.target, tx = field.X(S), tz = field.Z(S);
  const ax = field.aisleX(Math.floor(S / 100));
  const home = [ax, 2.4], path = [[ax + 0.7, 2.6], [ax, 1.2], [ax, tz + 1.3], [tx, tz + 1.3]];
  const walkA = c("arjun", 13), walkB = walkA + 2.6, back = c("how", 20) + 0.2;

  const cam = camRig([
    { t: 0, pos: [ax - 9, 7.5, 15], look: [ax + 6, 0.6, -14] },
    { t: 0.3, pos: [ax - 7, 6.8, 13.5], look: [ax + 5, 0.8, -12], d: 2.4, e: E.out },
    { t: c("tara", 4) - 0.6, pos: [ax + 1.2, 2.0, 7.8], look: [ax - 0.1, 0.6, 1.6], d: 2.45 },
    { t: c("shelf", 6) - 0.3, pos: [ax + 5, 2.4, 6.0], look: [ax + 9, 1.1, -0.5], d: 6.14 },
    // cuts, not flights: gliding low between the bookcases moved the near shelves 30-35 px a frame (their spines strobed)
    { cut: true, t: walkA - 0.4, pos: [ax - 3.5, 4.2, 6.5], look: [ax + 2.5, 0.8, -8] },
    { cut: true, t: walkB - 0.8, pos: [tx - 1.0, 6.5, tz + 6.0], look: [tx, 0.8, tz + 0.6] },
    { cut: true, t: back - 0.25, pos: [ax + 0.5, 1.75, 7.6], look: [ax + 0.2, 0.75, 2.2]},
    { t: c("title", 30) - 0.6, pos: [ax + 3, 12, 22], look: [ax + 8, 0, -18], d: 4.5 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.25 * (1 - ramp(t, 4, 10)), aperture: t > back - 0.5 && t < c("title", 30) ? 0.0016 : 0.0005, bloom: 0.42 });
    bd.set(t, { cloudFade: 0.8 });
    // the slow way: a teal glow hops shelf to shelf along the front row while the counter races
    const sA = c("shelf", 6), sB = c("arjun", 12) - 0.1;
    const hop = t > sA && t < sB ? Math.floor((t - sA) * 6) : -1;
    field.set({ dim: 0.55 * win(t, sA, sB, 0.3), hi: hop >= 0 ? (60 + (hop % 30)) * 100 : -1 });
    const k = clamp((t - sA) / Math.max(0.5, sB - sA - 0.8));
    const looks = t < sA ? 0 : Math.min(D.books, Math.round(D.books * Math.pow(k, 3.2)));
    const done = t >= sB - 0.8;
    text(count, statCard(P, "looks", done ? `up to ${D.books.toLocaleString("en-US")}` : looks.toLocaleString("en-US"), { color: done ? P.error : P.ink, edge: done ? P.error : P.rule, size: 72 }));
    hud(count, 1850, 300, win(t, sA, walkA + 1.2, 0.35), { ax: -100, ay: -50 });
    text(books, statCard(P, "books", D.books.toLocaleString("en-US"), { size: 84 }));
    hud(books, 960, 150, win(t, c("million", 2), sA - 0.2, 0.4), { ax: -50, ay: 0, scale: lerp(0.9, 1, ramp(t, c("million", 2), 0.6, E.outBack)) });

    // Tara at the aisle mouth; Arjun walks straight to shelf 6404 and back
    tara.set({ x: home[0] - 0.55, z: home[1], face: 1, fade: ramp(t, 0.1, 0.5), refDist: 7, nameOp: win(t, c("tara", 3) - 0.2, walkA + 2) + win(t, back, c("title", 30) - 0.5) });
    let ar;
    if (t < back) ar = pathAt(path, ramp(t, walkA, walkB - walkA, E.inOutSine));
    else ar = pathAt([...path].reverse().map((p, i) => (i === path.length - 1 ? [home[0] + 0.55, home[1]] : p)), ramp(t, walkB + 0.9, back - walkB - 0.9, E.inOutSine));
    const moving = (t > walkA && t < walkB) || (t > walkB + 0.9 && t < back);
    arjun.set({ x: ar[0], z: ar[1], face: 1, hop: moving ? Math.abs(Math.sin(t * 9)) * 0.07 : 0, fade: ramp(t, 0.2, 0.5), refDist: 7, nameOp: win(t, c("arjun", 12) - 0.2, c("how", 20) + 3) });
    // the book slides out of shelf 6404 and travels with Arjun
    const pull = ramp(t, walkB, 0.8, E.outBack), carry = t >= walkB + 0.9;
    const bx = carry ? ar[0] + 0.32 : tx, bz = carry ? ar[1] + 0.2 : tz + 0.3 + pull * 0.4, by = carry ? 0.55 : 1.3 + pull * 0.35;
    bk.set({ x: bx, y: by, z: bz, ry: carry ? 0.3 : 0, s: carry ? 0.32 : 0.6, fade: win(t, walkB - 0.1, c("title", 30) - 0.5, 0.3), titleOp: win(t, walkB + 0.2, c("title", 30) - 0.6, 0.3), refDist: 8, labelDy: 1.0 });
    hud(title, 960, 470, win(t, c("title", 1e9), 1e9, 0.6), { ax: -50, ay: -50, scale: lerp(0.95, 1, ramp(t, c("title", 1e9), 2, E.out)) });
  }
  return { W, frame: frame_ };
}
